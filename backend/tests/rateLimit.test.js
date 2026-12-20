const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const express = require("express");

process.env.API_RATE_LIMIT_MAX = "20";
process.env.API_WRITE_RATE_LIMIT_MAX = "2";

const { apiRateLimiter, writeRateLimiter } = require("../src/middleware/rateLimitMiddleware");

let server;
let baseUrl;

test.before(async () => {
    const app = express();
    app.use("/api", apiRateLimiter);
    app.use("/api", writeRateLimiter);
    app.get("/api/read", (req, res) => res.status(200).end());
    app.post("/api/write", (req, res) => res.status(204).end());

    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
    if (server) {
        await new Promise((resolve) => server.close(resolve));
    }
});

test("Write rate limiter skips safe methods and limits repeated writes", async () => {
    for (let i = 0; i < 3; i++) {
        const read = await fetch(`${baseUrl}/api/read`);
        assert.equal(read.status, 200);
    }

    for (let i = 0; i < 2; i++) {
        const write = await fetch(`${baseUrl}/api/write`, { method: "POST" });
        assert.equal(write.status, 204);
    }

    const limited = await fetch(`${baseUrl}/api/write`, { method: "POST" });
    assert.equal(limited.status, 429);
});
