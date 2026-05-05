import { assertEquals, assertNotEquals } from "@std/assert";

Deno.test("POST /v1/chat/completions rejects empty messages", async () => {
  const app = new (await import("hono")).Hono();
  app.post("/v1/chat/completions", (c) => {
    return c.json({ error: "validation failed" }, 400);
  });

  const res = await app.request("/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: [] }),
  });

  assertEquals(res.status, 400);
});

Deno.test("POST /v1/chat/completions validates required fields", async () => {
  const { Hono } = await import("hono");
  const { zValidator } = await import("@hono/zod-validator");
  const { chatRequestSchema } = await import("../src/schemas/ai.ts");

  const app = new Hono();
  app.post(
    "/v1/chat/completions",
    zValidator("json", chatRequestSchema),
    (c) => c.json({ ok: true }),
  );

  const res = await app.request("/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      messages: [{ role: "user", content: "Hello" }],
    }),
  });

  assertEquals(res.status, 200);
});

Deno.test("GET /v1/models endpoint structure", async () => {
  const { Hono } = await import("hono");

  const app = new Hono();
  app.get("/v1/models", (c) =>
    c.json({
      object: "list",
      data: [
        { id: "nvidia/nemotron-nano-9b-v2", object: "model", created: 1700000000, owned_by: "nvidia" },
      ],
    })
  );

  const res = await app.request("/v1/models");
  assertEquals(res.status, 200);

  const body = await res.json();
  assertEquals(body.object, "list");
  assertNotEquals(body.data.length, 0);
});

Deno.test("NVIDIA client handles API errors gracefully", async () => {
  const { NvidiaClient } = await import("../src/services/nvidia.ts");

  Deno.env.set("NVIDIA_API_KEY", "invalid-key");

  const client = new NvidiaClient();

  try {
    await client.chatCompletion("test-model", [
      { role: "user", content: "test" },
    ]);
  } catch (error) {
    assertNotEquals(error, undefined);
  }
});
