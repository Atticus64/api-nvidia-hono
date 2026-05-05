import { load } from "@std/dotenv";

export interface Config {
  nvidiaApiKey: string;
  port: number;
  defaultModel: string;
  nvidiaBaseUrl: string;
}

export async function loadConfig(): Promise<Config> {
  await load({ export: true });

  const nvidiaApiKey = Deno.env.get("NVIDIA_API_KEY");
  if (!nvidiaApiKey) {
    throw new Error("NVIDIA_API_KEY environment variable is required");
  }

  const port = parseInt(Deno.env.get("PORT") ?? "3000", 10);
  const defaultModel = Deno.env.get("DEFAULT_MODEL") ?? "nvidia/nemotron-nano-9b-v2";

  return {
    nvidiaApiKey,
    port,
    defaultModel,
    nvidiaBaseUrl: "https://integrate.api.nvidia.com/v1",
  };
}
