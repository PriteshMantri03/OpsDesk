const PLACEHOLDER_SECRET_PATTERN =
    /^(?:change(?:me|this)?|default|example|placeholder|secret|test(?:[-_ ]?only)?|your(?:[-_ ]|$))/i;

const isValidOrigin = (value) => {
    try {
        const parsed = new URL(value);
        return (
            ["http:", "https:"].includes(parsed.protocol) &&
            parsed.origin === value.replace(/\/$/, "") &&
            !parsed.username &&
            !parsed.password
        );
    } catch {
        return false;
    }
};

const validateEnvironment = (env = process.env) => {
    const jwtSecret = env.JWT_SECRET;
    const normalizedSecret = typeof jwtSecret === "string" ? jwtSecret.trim() : "";
    if (
        normalizedSecret.length < 32 ||
        new Set(normalizedSecret).size < 8 ||
        PLACEHOLDER_SECRET_PATTERN.test(normalizedSecret)
    ) {
        throw new Error("Invalid environment configuration: JWT_SECRET must be a strong, non-placeholder value of at least 32 characters");
    }

    const mongoUri = env.MONGO_URI;
    if (
        typeof mongoUri !== "string" ||
        !/^mongodb(?:\+srv)?:\/\/[^/?#]+(?:[/?#]|$)/i.test(mongoUri.trim())
    ) {
        throw new Error("Invalid environment configuration: MONGO_URI must be a MongoDB connection URI");
    }

    if (env.NODE_ENV === "production") {
        if (!env.CLIENT_ORIGIN || !isValidOrigin(env.CLIENT_ORIGIN)) {
            throw new Error("Invalid environment configuration: production CLIENT_ORIGIN must be an HTTPS origin without a path");
        }
        if (!env.CLIENT_ORIGIN.startsWith("https://")) {
            throw new Error("Invalid environment configuration: production CLIENT_ORIGIN must use HTTPS");
        }
    } else if (env.CLIENT_ORIGIN && !isValidOrigin(env.CLIENT_ORIGIN)) {
        throw new Error("Invalid environment configuration: CLIENT_ORIGIN must be an HTTP(S) origin without a path");
    }
};

module.exports = validateEnvironment;
