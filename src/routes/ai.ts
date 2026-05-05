import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { chatRequestSchema } from "../schemas/ai.ts";
import { nvidiaClient } from "../services/nvidia.ts";
import { loadConfig } from "../config.ts";

const ai = new Hono();

ai.post("/chat/completions", zValidator("json", chatRequestSchema), async (c) => {
  const { model, messages, temperature, top_p, max_tokens } = c.req.valid("json");
  const config = await loadConfig();

  try {
    const response = await nvidiaClient.chatCompletion(
      model ?? config.defaultModel,
      messages,
      {
        temperature,
        top_p,
        max_tokens,
      },
    );

    return c.json(response);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return c.json({ error: message }, 502);
  }
});

ai.post("/chat/completions/stream", zValidator("json", chatRequestSchema), async (c) => {
  const { model, messages, temperature, top_p, max_tokens } = c.req.valid("json");
  const config = await loadConfig();

  try {
    const stream = await nvidiaClient.chatCompletionStream(
      model ?? config.defaultModel,
      messages,
      {
        temperature,
        top_p,
        max_tokens,
      },
    );

    return c.newResponse(stream, 200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return c.json({ error: message }, 502);
  }
});

ai.get("/models", async (c) => {
  try {
    const models = await nvidiaClient.listModels();
    return c.json(models);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return c.json({ error: message }, 502);
  }
});

export { ai };
