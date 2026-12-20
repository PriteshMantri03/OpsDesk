const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const mongoose = require("mongoose");

// Set test-only env vars before loading app/routes
process.env.JWT_SECRET = "test-only-jwt-secret-key";
process.env.JWT_EXPIRES_IN = "1h";
process.env.AUTH_RATE_LIMIT_MAX = "8";

const app = require("../src/app");
const User = require("../src/models/User");
const Incident = require("../src/models/Incident");
const Comment = require("../src/models/Comment");
const generateToken = require("../src/utils/generateToken");
const validateEnvironment = require("../src/config/validateEnvironment");

const makeQuery = (doc) => ({
    select: async () => doc,
    then: (resolve, reject) => Promise.resolve(doc).then(resolve, reject),
});

let server;
let baseUrl;

test.before(async () => {
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
});

test.after(async () => {
    if (server) {
        await new Promise((resolve) => server.close(resolve));
    }
});

const request = async (path, { method = "GET", headers = {}, body } = {}) => {
    const res = await fetch(`${baseUrl}${path}`, {
        method,
        headers: {
            "Content-Type": "application/json",
            ...headers,
        },
        body: typeof body === "string" ? body : body !== undefined ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    let json = null;
    try {
        json = JSON.parse(text);
    } catch {
        json = { raw: text };
    }
    return { status: res.status, headers: res.headers, body: json };
};

test("Security headers (Helmet) and malformed JSON handling", async () => {
    const health = await request("/");
    assert.equal(health.status, 200);
    assert.equal(health.headers.get("x-content-type-options"), "nosniff");

    const malformed = await request("/api/auth/login", {
        method: "POST",
        body: "{bad-json",
    });
    assert.equal(malformed.status, 400);
    assert.equal(malformed.body.success, false);
    assert.equal(malformed.body.message, "Invalid JSON payload");
});

test("Registration normalizes email, enforces password length, and rejects duplicates", async () => {
    const origFindOne = User.findOne;
    const origCreate = User.create;

    try {
        // Short password rejected
        const shortPass = await request("/api/auth/register", {
            method: "POST",
            body: {
                firstName: "Jane",
                lastName: "Doe",
                email: "jane@example.com",
                password: "short",
            },
        });
        assert.equal(shortPass.status, 400);
        assert.match(shortPass.body.message, /8 characters/);

        // Valid registration normalizes email and defaults role to engineer
        let capturedQuery = null;
        let capturedCreate = null;
        User.findOne = async (q) => {
            capturedQuery = q;
            return null;
        };
        User.create = async (data) => {
            capturedCreate = data;
            return {
                _id: new mongoose.Types.ObjectId(),
                firstName: data.firstName,
                lastName: data.lastName,
                email: data.email,
                role: "engineer",
            };
        };

        const valid = await request("/api/auth/register", {
            method: "POST",
            body: {
                firstName: " Jane ",
                lastName: " Doe ",
                email: "  JANE@Example.COM ",
                password: "Password123!",
            },
        });
        assert.equal(valid.status, 201);
        assert.equal(capturedQuery.email, "jane@example.com");
        assert.equal(capturedCreate.email, "jane@example.com");
        assert.equal(valid.body.user.role, "engineer");
        assert.ok(valid.body.token);

        // Duplicate registration rejected with 409
        User.findOne = async () => ({ _id: new mongoose.Types.ObjectId() });
        const dup = await request("/api/auth/register", {
            method: "POST",
            body: {
                firstName: "Jane",
                lastName: "Doe",
                email: "jane@example.com",
                password: "Password123!",
            },
        });
        assert.equal(dup.status, 409);
    } finally {
        User.findOne = origFindOne;
        User.create = origCreate;
    }
});

test("Login rejects invalid password, rejects inactive users, and succeeds for active users", async () => {
    const origFindOne = User.findOne;
    const userId = new mongoose.Types.ObjectId();

    try {
        // Invalid password -> 401
        User.findOne = async () => ({
            _id: userId,
            email: "user@example.com",
            role: "engineer",
            isActive: true,
            comparePassword: async () => false,
            save: async () => {},
        });

        const wrongPass = await request("/api/auth/login", {
            method: "POST",
            body: { email: "USER@example.com", password: "wrong-password" },
        });
        assert.equal(wrongPass.status, 401);

        // Inactive user -> 403
        User.findOne = async () => ({
            _id: userId,
            email: "user@example.com",
            role: "engineer",
            isActive: false,
            comparePassword: async () => true,
            save: async () => {},
        });

        const inactive = await request("/api/auth/login", {
            method: "POST",
            body: { email: "user@example.com", password: "Password123!" },
        });
        assert.equal(inactive.status, 403);
        assert.match(inactive.body.message, /deactivated/i);

        // Valid active user -> 200
        User.findOne = async () => ({
            _id: userId,
            firstName: "Active",
            lastName: "User",
            email: "user@example.com",
            role: "engineer",
            isActive: true,
            comparePassword: async () => true,
            save: async () => {},
        });

        const ok = await request("/api/auth/login", {
            method: "POST",
            body: { email: "  USER@example.com ", password: "Password123!" },
        });
        assert.equal(ok.status, 200);
        assert.ok(ok.body.token);
    } finally {
        User.findOne = origFindOne;
    }
});

test("RBAC enforces viewer restrictions and permits authorized incident/comment operations", async () => {
    const origFindById = User.findById;
    const origIncidentCreate = Incident.create;
    const origIncidentFindById = Incident.findById;
    const origCommentCreate = Comment.create;

    const viewerId = new mongoose.Types.ObjectId();
    const engineerId = new mongoose.Types.ObjectId();
    const managerId = new mongoose.Types.ObjectId();
    const incidentId = new mongoose.Types.ObjectId();

    const usersById = {
        [viewerId.toString()]: { _id: viewerId, role: "viewer", isActive: true },
        [engineerId.toString()]: { _id: engineerId, role: "engineer", isActive: true },
        [managerId.toString()]: { _id: managerId, role: "manager", isActive: true },
    };

    User.findById = (id) => makeQuery(usersById[id.toString()] || null);

    const mockIncident = {
        _id: incidentId,
        title: "Original title",
        description: "Original description",
        status: "open",
        priority: "medium",
        save: async () => {},
    };
    Incident.findById = async (id) => (id === incidentId.toString() ? mockIncident : null);
    Incident.create = async (data) => ({ _id: incidentId, ...data });
    Comment.create = async (data) => ({
        _id: new mongoose.Types.ObjectId(),
        ...data,
        populate: async () => ({ _id: new mongoose.Types.ObjectId(), ...data }),
    });

    try {
        const viewerToken = generateToken(viewerId, "viewer");
        const engineerToken = generateToken(engineerId, "engineer");
        const managerToken = generateToken(managerId, "manager");

        // Viewer cannot edit, create, or update status
        const viewerEdit = await request(`/api/incidents/${incidentId}`, {
            method: "PATCH",
            headers: { Authorization: `Bearer ${viewerToken}` },
            body: { title: "Blocked edit" },
        });
        assert.equal(viewerEdit.status, 403);

        const viewerCreate = await request("/api/incidents", {
            method: "POST",
            headers: { Authorization: `Bearer ${viewerToken}` },
            body: { title: "Blocked", description: "Blocked" },
        });
        assert.equal(viewerCreate.status, 403);

        const viewerStatus = await request(`/api/incidents/${incidentId}/status`, {
            method: "PATCH",
            headers: { Authorization: `Bearer ${viewerToken}` },
            body: { status: "in_progress" },
        });
        assert.equal(viewerStatus.status, 403);

        // Engineer can create, edit, update status, and comment
        const engCreate = await request("/api/incidents", {
            method: "POST",
            headers: { Authorization: `Bearer ${engineerToken}` },
            body: { title: "DB Latency", description: "High p99 latency" },
        });
        assert.equal(engCreate.status, 201);

        const engEdit = await request(`/api/incidents/${incidentId}`, {
            method: "PATCH",
            headers: { Authorization: `Bearer ${engineerToken}` },
            body: { title: "Updated title" },
        });
        assert.equal(engEdit.status, 200);

        const engStatus = await request(`/api/incidents/${incidentId}/status`, {
            method: "PATCH",
            headers: { Authorization: `Bearer ${engineerToken}` },
            body: { status: "in_progress" },
        });
        assert.equal(engStatus.status, 200);

        const engComment = await request(`/api/incidents/${incidentId}/comments`, {
            method: "POST",
            headers: { Authorization: `Bearer ${engineerToken}` },
            body: { content: "Investigating now" },
        });
        assert.equal(engComment.status, 201);

        // Engineer cannot assign, Manager can assign
        const engAssign = await request(`/api/incidents/${incidentId}/assign`, {
            method: "PATCH",
            headers: { Authorization: `Bearer ${engineerToken}` },
            body: { assigneeId: engineerId.toString() },
        });
        assert.equal(engAssign.status, 403);

        const mgrAssign = await request(`/api/incidents/${incidentId}/assign`, {
            method: "PATCH",
            headers: { Authorization: `Bearer ${managerToken}` },
            body: { assigneeId: engineerId.toString() },
        });
        assert.equal(mgrAssign.status, 200);
    } finally {
        User.findById = origFindById;
        Incident.create = origIncidentCreate;
        Incident.findById = origIncidentFindById;
        Comment.create = origCommentCreate;
    }
});

test("Incident pagination rejects invalid values and caps page size at 100", async () => {
    const origFindById = User.findById;
    const origIncidentFind = Incident.find;
    const origIncidentCount = Incident.countDocuments;
    const viewerId = new mongoose.Types.ObjectId();
    User.findById = () => makeQuery({ _id: viewerId, role: "viewer", isActive: true });

    try {
        const token = generateToken(viewerId, "viewer");
        for (const query of ["page=0", "page=-1", "page=1.5", "page=abc", "limit=0", "limit=abc"]) {
            const invalid = await request(`/api/incidents?${query}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            assert.equal(invalid.status, 400, `Expected ${query} to be rejected`);
        }

        let capturedSkip;
        let capturedLimit;
        const chain = {
            populate() { return this; },
            sort() { return this; },
            skip(value) { capturedSkip = value; return this; },
            limit(value) { capturedLimit = value; return this; },
            then(resolve, reject) { return Promise.resolve([]).then(resolve, reject); },
        };
        Incident.find = () => chain;
        Incident.countDocuments = async () => 0;

        const capped = await request("/api/incidents?page=2&limit=250", {
            headers: { Authorization: `Bearer ${token}` },
        });
        assert.equal(capped.status, 200);
        assert.equal(capped.body.page, 2);
        assert.equal(capturedLimit, 100);
        assert.equal(capturedSkip, 100);
    } finally {
        User.findById = origFindById;
        Incident.find = origIncidentFind;
        Incident.countDocuments = origIncidentCount;
    }
});

test("User list selects only fields needed by role-specific frontend features", async () => {
    const origFindById = User.findById;
    const origFind = User.find;
    const viewerId = new mongoose.Types.ObjectId();
    const adminId = new mongoose.Types.ObjectId();
    const targetId = new mongoose.Types.ObjectId();
    const userFor = (id, role) => ({ _id: id, role, isActive: true });
    User.findById = (id) => {
        const user = id.toString() === adminId.toString()
            ? userFor(adminId, "admin")
            : userFor(viewerId, "viewer");
        return makeQuery(user);
    };

    try {
        let projection;
        User.find = () => ({
            select(value) { projection = value; return this; },
            sort() { return this; },
            then(resolve, reject) {
                return Promise.resolve([
                    { _id: viewerId, firstName: "View", lastName: "User" },
                ]).then(resolve, reject);
            },
        });

        const viewerResponse = await request("/api/users", {
            headers: { Authorization: `Bearer ${generateToken(viewerId, "viewer")}` },
        });
        assert.equal(viewerResponse.status, 200);
        assert.equal(projection, "_id firstName lastName");
        assert.deepEqual(Object.keys(viewerResponse.body.users[0]).sort(), [
            "_id",
            "firstName",
            "lastName",
        ]);

        const adminResponse = await request("/api/users", {
            headers: { Authorization: `Bearer ${generateToken(adminId, "admin")}` },
        });
        assert.equal(adminResponse.status, 200);
        assert.equal(projection, "_id firstName lastName email role isActive");

        let detailProjection;
        const detailUser = {
            _id: targetId,
            firstName: "Target",
            lastName: "User",
            email: "target@example.com",
            role: "engineer",
            team: { _id: new mongoose.Types.ObjectId(), name: "Platform" },
        };
        User.findById = (id) => {
            if (id.toString() !== targetId.toString()) {
                return makeQuery(userFor(viewerId, "viewer"));
            }
            return {
                select(value) { detailProjection = value; return this; },
                populate() { return this; },
                then(resolve, reject) {
                    const selectedUser = Object.fromEntries(
                        detailProjection.split(" ").map((field) => [field, detailUser[field]])
                    );
                    return Promise.resolve(selectedUser).then(resolve, reject);
                },
            };
        };

        const detailResponse = await request(`/api/users/${targetId}`, {
            headers: { Authorization: `Bearer ${generateToken(viewerId, "viewer")}` },
        });
        assert.equal(detailResponse.status, 200);
        assert.equal(detailProjection, "_id firstName lastName");
        assert.deepEqual(Object.keys(detailResponse.body.user).sort(), [
            "_id",
            "firstName",
            "lastName",
        ]);
    } finally {
        User.findById = origFindById;
        User.find = origFind;
    }
});

test("Environment validation rejects weak secrets and invalid production configuration", () => {
    const validConfig = {
        JWT_SECRET: "A9!bC2#dE5@fG8$hJ1%kL4^mN7&oP0*qR3(sT6)",
        MONGO_URI: "mongodb://localhost:27017/opsdesk",
        CLIENT_ORIGIN: "https://opsdesk.example",
        NODE_ENV: "production",
    };

    assert.doesNotThrow(() => validateEnvironment(validConfig));
    assert.throws(
        () => validateEnvironment({ ...validConfig, JWT_SECRET: "your_super_secret_key_here" }),
        /JWT_SECRET/
    );
    assert.throws(
        () => validateEnvironment({ ...validConfig, JWT_SECRET: "short" }),
        /JWT_SECRET/
    );
    assert.throws(
        () => validateEnvironment({ ...validConfig, JWT_SECRET: "a".repeat(40) }),
        /JWT_SECRET/
    );
    assert.throws(
        () => validateEnvironment({ ...validConfig, MONGO_URI: "" }),
        /MONGO_URI/
    );
    assert.throws(
        () => validateEnvironment({ ...validConfig, MONGO_URI: "mongodb://" }),
        /MONGO_URI/
    );
    assert.throws(
        () => validateEnvironment({ ...validConfig, CLIENT_ORIGIN: "http://opsdesk.example" }),
        /HTTPS/
    );
    assert.throws(
        () => validateEnvironment({ ...validConfig, CLIENT_ORIGIN: "https://opsdesk.example/app" }),
        /CLIENT_ORIGIN/
    );
});

test("Login rate limiting returns 429 when limit is exceeded", async () => {
    const origFindOne = User.findOne;
    User.findOne = async () => null;

    try {
        let hit429 = false;
        for (let i = 0; i < 10; i++) {
            const res = await request("/api/auth/login", {
                method: "POST",
                body: { email: "ratelimit@example.com", password: "Password123!" },
            });
            if (res.status === 429) {
                hit429 = true;
                assert.match(res.body.message, /too many/i);
                break;
            }
        }
        assert.equal(hit429, true, "Expected rate limiter to return HTTP 429");
    } finally {
        User.findOne = origFindOne;
    }
});
