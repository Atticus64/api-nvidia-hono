import { loadConfig } from "../config.ts";
import type { ChatMessage, ChatResponse } from "../schemas/ai.ts";

export class NvidiaClient {
  private apiKey: string;
  private baseUrl: string;

  constructor() {
    this.apiKey = "";
    this.baseUrl = "";
  }

  private async init(): Promise<void> {
    if (!this.apiKey) {
      const config = await loadConfig();
      this.apiKey = config.nvidiaApiKey;
      this.baseUrl = config.nvidiaBaseUrl;
    }
  }

  async chatCompletion(
    model: string,
    messages: ChatMessage[],
    options?: {
      temperature?: number;
      top_p?: number;
      max_tokens?: number;
      stream?: boolean;
    },
  ): Promise<ChatResponse> {
    await this.init();

    const body: Record<string, unknown> = {
      model,
      messages,
      ...(options && {
        temperature: options.temperature,
        top_p: options.top_p,
        max_tokens: options.max_tokens,
        stream: options.stream,
      }),
    };

    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(
        `NVIDIA API error (${response.status}): ${errorBody}`,
      );
    }

    return (await response.json()) as ChatResponse;
  }

  async chatCompletionStream(
    model: string,
    messages: ChatMessage[],
    options?: {
      temperature?: number;
      top_p?: number;
      max_tokens?: number;
    },
  ): Promise<ReadableStream<string>> {
    await this.init();

    const body: Record<string, unknown> = {
      model,
      messages,
      stream: true,
      ...(options && {
        temperature: options.temperature,
        top_p: options.top_p,
        max_tokens: options.max_tokens,
      }),
    };

    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(
        `NVIDIA API error (${response.status}): ${errorBody}`,
      );
    }

    if (!response.body) {
      throw new Error("No response body from NVIDIA API");
    }

    return response.body.pipeThrough(new TextDecoderStream()).pipeThrough(
      new TransformStream<string, string>({
        transform(chunk, controller) {
          const lines = chunk.split("\n");
          for (const line of lines) {
            if (line.startsWith("data: ") && line !== "data: [DONE]") {
              controller.enqueue(line.slice(6));
            }
          }
        },
      }),
    );
  }

  async listModels(): Promise<{ object: string; data: { id: string }[] }> {
    await this.init();

    const response = await fetch(`${this.baseUrl}/models`, {
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
      },
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(
        `NVIDIA API error (${response.status}): ${errorBody}`,
      );
    }

    return await response.json();
  }
}

export const nvidiaClient = new NvidiaClient();
