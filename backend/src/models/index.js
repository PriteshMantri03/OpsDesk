// Ensures every model is registered with Mongoose exactly once,
// regardless of which controller/file needs it first.
// This prevents "MissingSchemaError" when a model is only referenced
// via populate() but never directly required anywhere in the app.

require("./User");
require("./Team");
require("./Incident");
require("./Comment");

module.exports = {
    User: require("./User"),
    Team: require("./Team"),
    Incident: require("./Incident"),
    Comment: require("./Comment"),
};