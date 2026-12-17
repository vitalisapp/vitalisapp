require("./config/env");
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const helmet = require("helmet").default;
const compression = require("compression");
const { rateLimit } = require("express-rate-limit");
const { corsOptions, isAllowed } = require("./config/cors");
const errorHandler = require("./middleware/errorHandler");
const { notFoundHandler } = errorHandler;
const requestContext = require("./middleware/requestContext");
const { rateLimitHandler } = require("./middleware/rateLimits");
const requestLogger = require("./middleware/requestLogger");
const mountRoutes = require("./routes");
const { UPLOAD_ROOT } = require("./utils/upload");

let appVersion = "1.0.0";
try {
  appVersion = require("../package.json").version || "1.0.0";
} catch {
  appVersion = process.env.npm_package_version || "1.0.0";
}

function createApp(io) {
  const app = express();

  app.set("trust proxy", 1);
  // First: every later middleware, log line and error response shares one request id.
  app.use(requestContext);
  // gzip JSON/HTML responses. Server-Sent Events are skipped: a compressed
  // stream is buffered, which would delay live notifications.
  app.use(
    compression({
      filter: (req, res) => {
        if (String(req.headers.accept || "").includes("text/event-stream")) return false;
        if (String(res.getHeader("Content-Type") || "").includes("text/event-stream")) return false;
        return compression.filter(req, res);
      },
    }),
  );
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "same-origin" },
      // API serves JSON: CSP guards HTML error pages / email link landings.
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "https://accounts.google.com"],
          styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
          fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
          imgSrc: ["'self'", "data:", "blob:", "https://tiles.openfreemap.org"],
          connectSrc: ["'self'", "https://accounts.google.com", "https://cdn.jsdelivr.net"],
          frameSrc: ["https://accounts.google.com"],
          objectSrc: ["'none'"],
          baseUri: ["'self'"],
        },
      },
      hsts: process.env.NODE_ENV === "production" ? undefined : false,
    }),
  );
  app.use(cors(corsOptions));
  app.use(cookieParser());

  // SameSite=None doesn't block cross-site writes: reject cross-origin
  // mutations whose Origin isn't allowlisted.
  app.use((req, res, next) => {
    try {
      const m = req.method;
      if (m !== 'POST' && m !== 'PUT' && m !== 'PATCH' && m !== 'DELETE') return next();
      const origin = req.headers.origin;
      if (!origin) return next();
      if (isAllowed(origin)) return next();
      return res.status(403).json({ success: false, error: 'Forbidden origin', code: 'CSRF_BLOCKED', requestId: req.id });
    } catch {
      return next();
    }
  });

  const json10mb = express.json({ limit: "10mb" });
  const json2mb = express.json({ limit: "2mb" });
  app.use("/api/food-logs/analyze-pic", json10mb);
  app.use("/api/analyze-pose", json10mb);
  // Progress photos: image_data is a data URL; the 2mb global cap truncated
  // uploads that the progress service itself accepts (~4MB) with a cryptic 413.
  app.use("/api/progress/photos", json10mb);

  // Stored uploads (multer + sharp): /uploads/<category>/<file>.jpg is
  // referenced from food_logs.image_url. CORP must be cross-origin because a
  // separately-hosted frontend embeds these URLs in <img> tags.
  app.use(
    "/uploads",
    (req, res, next) => {
      res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
      next();
    },
    express.static(UPLOAD_ROOT, {
      fallthrough: true,
      maxAge: "30d",
    }),
  );
  app.use((req, res, next) => {
    const p = req.path || "";
    if (
      p.startsWith("/api/food-logs/analyze-pic") ||
      p.startsWith("/api/analyze-pose") ||
      p.startsWith("/api/progress/photos")
    )
      return next();
    return json2mb(req, res, next);
  });

  const GLOBAL_RATE_LIMIT = parseInt(process.env.GLOBAL_RATE_LIMIT, 10) || 1000;
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: GLOBAL_RATE_LIMIT,
      standardHeaders: "draft-7",
      legacyHeaders: false,
      handler: rateLimitHandler("Too many requests, please slow down."),
      skip: (req) =>
        req.path === "/api/auth/me" ||
        req.path === "/api/health" ||
        req.path === "/api/readyz" ||
        req.path === "/api/version" ||
        req.path === "/health",
    }),
  );

  if (io) app.set("io", io);

  app.use(requestLogger);
  app.get("/api/health", (req, res) =>
    res.json({ ok: true, time: new Date().toISOString() }),
  );
  app.get("/api/readyz", async (req, res) => {
    try {
      const db = require("./config/db");
      await Promise.race([
        db.query("SELECT 1"),
        new Promise((_, rej) =>
          setTimeout(() => rej(new Error("db timeout")), 2000),
        ),
      ]);
      res.json({ ok: true, db: "up", time: new Date().toISOString() });
    } catch (e) {
      res
        .status(503)
        .json({ ok: false, db: "down", time: new Date().toISOString() });
    }
  });
  app.get("/health", (req, res) => res.json({ ok: true }));
  app.get("/api/version", (req, res) => {
    res.json({
      ok: true,
      name: "vitalis-backend",
      version: appVersion,
      time: new Date().toISOString(),
    });
  });

  // All API routes
  mountRoutes(app);

  // 404 for unknown /api
  app.use("/api", notFoundHandler);

  app.use(errorHandler);

  return app;
}

createApp.createApp = createApp;
module.exports = createApp;
