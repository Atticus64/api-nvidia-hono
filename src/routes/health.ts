import { Hono } from "hono";

const health = new Hono();

health.get("/", (c) => {
  return c.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

health.get("/ready", (c) => {
  return c.json({
    status: "ready",
    timestamp: new Date().toISOString(),
  });
});

export { health };
