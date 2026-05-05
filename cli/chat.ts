import { Hono } from "hono";
import { nvidiaClient } from "../src/services/nvidia.ts";
import { loadConfig } from "../src/config.ts";
import type { ChatMessage } from "../src/schemas/ai.ts";

const config = await loadConfig();

console.log("╔══════════════════════════════════════════════════════════╗");
console.log("║        NVIDIA AI Chat - Deno CLI                        ║");
console.log("╚══════════════════════════════════════════════════════════╝");
console.log("");
console.log(`Model: ${config.defaultModel}`);
console.log("Commands:");
console.log("  /quit or /exit  - Exit the chat");
console.log("  /clear          - Clear conversation history");
console.log("  /model <name>   - Change the model");
console.log("");

const conversation: ChatMessage[] = [];
let currentModel = config.defaultModel;

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function writePrompt(): void {
  Deno.stdout.writeSync(encoder.encode("\nYou> "));
}

writePrompt();

const buffer = new Uint8Array(1024);

while (true) {
  const bytesRead = Deno.stdin.readSync(buffer) ?? 0;
  if (bytesRead === 0) break;

  let input = decoder.decode(buffer.slice(0, bytesRead)).trim();

  if (input.startsWith("/")) {
    const parts = input.split(" ");
    const command = parts[0].toLowerCase();

    switch (command) {
      case "/quit":
      case "/exit":
        console.log("\nGoodbye!");
        Deno.exit(0);
        break;
      case "/clear":
        conversation.length = 0;
        console.log("\nConversation cleared.");
        break;
      case "/model": {
        if (parts.length < 2) {
          console.log(`Current model: ${currentModel}`);
        } else {
          currentModel = parts.slice(1).join(" ");
          console.log(`Model changed to: ${currentModel}`);
        }
        break;
      }
      default:
        console.log(`Unknown command: ${command}`);
    }

    writePrompt();
    continue;
  }

  if (!input) {
    writePrompt();
    continue;
  }

  conversation.push({ role: "user", content: input });

  try {
    Deno.stdout.writeSync(encoder.encode("\nAssistant: "));

    const stream = await nvidiaClient.chatCompletionStream(
      currentModel,
      conversation,
    );

    let fullResponse = "";
    const reader = stream.getReader();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      try {
        const parsed = JSON.parse(value);
        const content = parsed.choices?.[0]?.delta?.content;
        if (content) {
          Deno.stdout.writeSync(encoder.encode(content));
          fullResponse += content;
        }
      } catch {
        // Ignore parsing errors for non-JSON chunks
      }
    }

    reader.releaseLock();
    console.log("");

    if (fullResponse) {
      conversation.push({ role: "assistant", content: fullResponse });
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.log(`\nError: ${message}`);
  }

  writePrompt();
}
