const env = require("./src/config/env");
const http = require("http");
const { Server } = require("socket.io");
const { corsOptions } = require("./src/config/cors");
const createApp = require("./src/app");

const PORT = env.port || process.env.PORT || 3000;

const app = createApp();
const server = http.createServer(app);
// Socket.IO cors semantics differ slightly from Express: wrap the shared
// origin fn so missing origin (same-origin/SSE/curl) is allowed and rejections
// are logged in dev. Verified parity for localhost:5173 -> 3000 local dev.
const socketOrigin = (origin, cb) => {
  if (!origin) return cb(null, true);
  corsOptions.origin(origin, (err, ok) => {
    if (err) return cb(err, false);
    if (!ok && process.env.NODE_ENV !== "production") {
      console.warn("[socket] CORS blocked origin:", origin);
    }
    return cb(null, Boolean(ok));
  });
};
const io = new Server(server, {
  cors: {
    origin: socketOrigin,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    credentials: true,
  },
});
app.set("io", io);

// Socket.IO handler — src/sockets
try {
  require("./src/sockets/socketHandler")(io);
} catch (e) {
  console.warn("[socket] handler not loaded:", e.message);
}

server.on("error", (err) => {
  if (/** @type {NodeJS.ErrnoException} */ (err).code === "EADDRINUSE") {
    console.error(`❌ Port ${PORT} already in use.`);
    console.error(`   netstat -ano | findstr :${PORT}`);
    console.error(`   taskkill /PID <pid> /F`);
    console.error(`   Or change PORT in backend/.env`);
    process.exit(1);
  }
  throw err;
});

server.listen(PORT, () => {
  console.log(`✅ Vitalis Backend Engine Running on Port ${PORT}`);
  console.log(`   NODE_ENV: ${process.env.NODE_ENV || "development"}`);
  console.log(
    `   Routes: http://localhost:${PORT}/api/_routes  | Health: /api/health`,
  );
  // Section 5 — smart reminders (in-app + weekly email).
  try {
    require("./src/jobs/reminderScheduler").start();
  } catch (e) {
    console.warn("[reminders] scheduler not started:", e.message);
  }
  // Retention for notifications + push device bookkeeping (batched, every 6h).
  try {
    require("./src/jobs/notificationMaintenance").start();
  } catch (e) {
    console.warn("[notifications] cleanup not started:", e.message);
  }
});

// Fatal safety net. Dev keeps running so the bug is visible; prod exits (the host restarts it)
// because state after an uncaught throw is undefined. Details go to the redacted logger.
const logger = require("./src/utils/logger");
process.on("unhandledRejection", (reason) => {
  logger.fatal("unhandledRejection — fix the promise; dev continues, prod exits", { err: reason });
  if (process.env.NODE_ENV === "production") process.exit(1);
});
process.on("uncaughtException", (err) => {
  logger.fatal("uncaughtException — fix the throw; dev continues, prod exits", { err });
  if (process.env.NODE_ENV === "production") process.exit(1);
});

module.exports = { app, server, io };
