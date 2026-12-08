const { disconnectDB } = require("./config/db");
const seed = require("./config/seed");

if (require.main === module) {
  const reset = process.argv.includes("--reset");

  seed({ reset })
    .then(() => disconnectDB())
    .catch(async (error) => {
      console.error("Seed failed:", error.message);
      await disconnectDB();
      process.exit(1);
    });
}

module.exports = seed;
