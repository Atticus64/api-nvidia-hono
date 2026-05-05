import { assertEquals, assertNotEquals } from "@std/assert";
import { health } from "../src/routes/health.ts";

Deno.test("GET /health returns ok status", async () => {
  const res = await health.request("/");
  assertEquals(res.status, 200);

  const body = await res.json();
  assertEquals(body.status, "ok");
  assertNotEquals(body.timestamp, undefined);
  assertNotEquals(body.uptime, undefined);
});

Deno.test("GET /health/ready returns ready status", async () => {
  const res = await health.request("/ready");
  assertEquals(res.status, 200);

  const body = await res.json();
  assertEquals(body.status, "ready");
  assertNotEquals(body.timestamp, undefined);
});
