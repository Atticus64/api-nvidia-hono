import { Hono } from "hono";
import { logger } from "hono/logger";
import { cors } from "hono/cors";
import { loadConfig } from "./config.ts";
import { errorHandler, notFoundHandler } from "./middleware/error.ts";
import { health } from "./routes/health.ts";
import { ai } from "./routes/ai.ts";
import { web } from "./routes/web.ts";

const config = await loadConfig();

const app = new Hono();

app.use("*", logger());
app.use(
  "*",
  cors({
    origin: "*",
    methods: ["GET", "POST", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use("*", errorHandler);

app.get("/", (c) =>
  c.json({
    name: "API Models - NVIDIA AI",
    version: "0.1.0",
    endpoints: {
      health: "/health",
      ready: "/health/ready",
      chat: "POST /v1/chat/completions",
      stream: "POST /v1/chat/completions/stream",
      models: "GET /v1/models",
    },
  })
);

app.route("/health", health);
app.route("/v1", ai);
app.route("/web", web);

app.notFound(notFoundHandler);

console.log(`Starting server on http://localhost:${config.port}`);
console.log(`Using default model: ${config.defaultModel}`);

Deno.serve({ port: config.port }, app.fetch);

export default app;
