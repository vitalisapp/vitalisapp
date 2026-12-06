// Per-test-file teardown. Jest isolates module registries per file, so the
// connection pools created inside this registry must be closed here (a global
// teardown sees different instances and cannot close them).
afterAll(async () => {
  try {
    const db = require("../../src/config/db");
    if (typeof db.end === "function") await db.end();
  } catch (err) {
    console.warn(`[jest-after-env] pool close skipped: ${err.message}`);
  }
  try {
    // Repositories use the shared PrismaClient; disconnect so Jest can exit cleanly.
    await require("../../src/config/prisma").$disconnect();
  } catch (err) {
    console.warn(`[jest-after-env] prisma disconnect skipped: ${err.message}`);
  }
});
