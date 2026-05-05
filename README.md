# API Models - NVIDIA AI

A Deno + Hono REST API that proxies requests to the **NVIDIA NIM API**, providing a clean interface for interacting with state-of-the-art AI models. Includes a built-in CLI for interactive chat sessions and a comprehensive test suite.

[![Deno](https://img.shields.io/badge/Deno-2.x-black?logo=deno)](https://deno.com/)
[![Hono](https://img.shields.io/badge/Hono-4.x-ff4d4d?logo=hono)](https://hono.dev/)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

---

## Features

- **Fast & lightweight** — Built with [Hono](https://hono.dev/), the ultrafast web framework
- **NVIDIA NIM integration** — Access 100+ AI models (Llama, Mistral, Gemma, Nemotron, and more)
- **Streaming support** — Server-sent events (SSE) for real-time token streaming
- **Input validation** — Type-safe request validation with [Zod](https://zod.dev/)
- **CLI chat** — Interactive terminal-based chat with conversation history
- **Tested** — Full test suite using Deno's native test runner
- **Zero dependencies install** — No `node_modules`, Deno handles everything

## Prerequisites

- [Deno 2.x](https://docs.deno.com/runtime/manual/getting_started/installation/)

## Quick Start

### 1. Clone the repository

```bash
git clone https://github.com/your-username/api-models.git
cd api-models
```

### 2. Set up environment variables

```bash
cp .env.example .env
```

Edit `.env` and add your NVIDIA API key:

```env
NVIDIA_API_KEY=nvapi-your-api-key-here
PORT=3000
DEFAULT_MODEL=nvidia/nemotron-nano-9b-v2
```

> **Get your API key:** Sign up for free at [NVIDIA API Catalog](https://build.nvidia.com/) and generate a key.

### 3. Run the development server

```bash
deno task dev
```

The server starts at `http://localhost:3000`.

---

## Available Commands

| Command | Description |
|---------|-------------|
| `deno task dev` | Start dev server with file watching |
| `deno task start` | Start production server |
| `deno task test` | Run the test suite |
| `deno task cli:chat` | Launch interactive CLI chat |

---

## API Reference

### Base URL

```
http://localhost:3000
```

### Endpoints

#### `GET /`

Returns API metadata and available endpoints.

**Response:**

```json
{
  "name": "API Models - NVIDIA AI",
  "version": "0.1.0",
  "endpoints": {
    "health": "/health",
    "ready": "/health/ready",
    "chat": "POST /v1/chat/completions",
    "stream": "POST /v1/chat/completions/stream",
    "models": "GET /v1/models"
  }
}
```

---

#### `GET /health`

Health check endpoint.

**Response:**

```json
{
  "status": "ok",
  "timestamp": "2026-05-04T18:00:00.000Z",
  "uptime": 123.45
}
```

---

#### `GET /health/ready`

Readiness probe for orchestration (Kubernetes, etc.).

**Response:**

```json
{
  "status": "ready",
  "timestamp": "2026-05-04T18:00:00.000Z"
}
```

---

#### `GET /v1/models`

Lists all available models from the NVIDIA API Catalog.

**Response:**

```json
{
  "object": "list",
  "data": [
    {
      "id": "nvidia/nemotron-nano-9b-v2",
      "object": "model",
      "created": 735790403,
      "owned_by": "nvidia"
    }
  ]
}
```

---

#### `POST /v1/chat/completions`

Send a chat completion request to an NVIDIA AI model.

**Request body:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `model` | string | No | Model ID (defaults to `DEFAULT_MODEL` env var) |
| `messages` | array | **Yes** | Array of `{ role, content }` objects |
| `temperature` | number | No | Sampling temperature (0–2) |
| `top_p` | number | No | Nucleus sampling (0–1) |
| `max_tokens` | integer | No | Maximum tokens in response |

**Message roles:** `"system"`, `"user"`, `"assistant"`

**Example request:**

```bash
curl -X POST http://localhost:3000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "meta/llama-3.1-8b-instruct",
    "messages": [
      { "role": "system", "content": "You are a helpful assistant." },
      { "role": "user", "content": "What is Deno?" }
    ],
    "temperature": 0.7,
    "max_tokens": 256
  }'
```

**Response:**

```json
{
  "id": "cmpl-abc123",
  "object": "chat.completion",
  "created": 1700000000,
  "model": "meta/llama-3.1-8b-instruct",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "Deno is a modern JavaScript runtime..."
      },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 25,
    "completion_tokens": 48,
    "total_tokens": 73
  }
}
```

---

#### `POST /v1/chat/completions/stream`

Same as above but returns a **Server-Sent Events (SSE)** stream for real-time token output.

**Example:**

```bash
curl -X POST http://localhost:3000/v1/chat/completions/stream \
  -H "Content-Type: application/json" \
  -N \
  -d '{
    "messages": [{ "role": "user", "content": "Write a haiku about code" }],
    "max_tokens": 64
  }'
```

---

## CLI Chat

Launch the interactive terminal chat:

```bash
deno task cli:chat
```

**Available commands:**

| Command | Description |
|---------|-------------|
| `/quit` or `/exit` | Exit the chat |
| `/clear` | Clear conversation history |
| `/model <name>` | Switch to a different model |

**Example session:**

```
╔══════════════════════════════════════════════════════════╗
║        NVIDIA AI Chat - Deno CLI                        ║
╚══════════════════════════════════════════════════════════╝

Model: nvidia/nemotron-nano-9b-v2
Commands:
  /quit or /exit  - Exit the chat
  /clear          - Clear conversation history
  /model <name>   - Change the model

You> What is Deno?

Assistant: Deno is a secure runtime for JavaScript and TypeScript...
```

---

## Project Structure

```
api_models/
├── src/
│   ├── main.ts              # Entry point — Hono app setup
│   ├── config.ts            # Environment variable loader
│   ├── routes/
│   │   ├── health.ts        # Health & readiness endpoints
│   │   └── ai.ts            # AI chat & models endpoints
│   ├── services/
│   │   └── nvidia.ts        # NVIDIA NIM API client
│   ├── schemas/
│   │   └── ai.ts            # Zod validation schemas
│   └── middleware/
│       └── error.ts         # Global error & not-found handlers
├── cli/
│   └── chat.ts              # Interactive CLI chat tool
├── tests/
│   ├── health_test.ts       # Health endpoint tests
│   └── ai_test.ts           # AI endpoint & validation tests
├── deno.json                # Project config, tasks, imports
├── .env.example             # Environment variable template
└── .gitignore
```

---

## Testing

Run the full test suite:

```bash
deno task test
```

Run a specific test file:

```bash
deno test --allow-net --allow-read --allow-env tests/health_test.ts
```

Tests use Deno's built-in test runner with assertions from `@std/assert`.

---

## Contributing

Contributions are welcome! Here's how you can help:

### Development Workflow

1. **Fork** the repository
2. **Create** a feature branch:

   ```bash
   git checkout -b feat/your-feature-name
   ```

3. **Make** your changes
4. **Run** tests and linting:

   ```bash
   deno task test
   deno fmt
   deno lint
   ```

5. **Commit** with a descriptive message:

   ```bash
   git commit -m "feat: add embedding endpoint support"
   ```

6. **Push** and open a **Pull Request**

### Guidelines

- Follow the existing code style (enforced by `deno fmt` and `deno lint`)
- Write tests for new features or bug fixes
- Use conventional commit messages (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`)
- Keep PRs focused — one logical change per PR
- Update documentation when adding or changing behavior

### Adding a New Endpoint

1. Define a Zod schema in `src/schemas/`
2. Create or update a router in `src/routes/`
3. Register the router in `src/main.ts`
4. Add tests in `tests/`
5. Update this README with the new endpoint docs

---

## Available Models

The API supports 100+ models from NVIDIA's catalog. Some popular options:

| Provider | Models |
|----------|--------|
| **NVIDIA** | `nemotron-nano-9b-v2`, `nemotron-3-super-120b-a12b`, `llama-3.1-nemotron-ultra-253b-v1` |
| **Meta** | `llama-3.1-8b-instruct`, `llama-3.1-70b-instruct`, `llama-3.3-70b-instruct` |
| **Mistral** | `mistral-large-2-instruct`, `mixtral-8x22b-instruct-v0.1`, `codestral-22b-instruct-v0.1` |
| **Google** | `gemma-3-27b-it`, `gemma-3n-e4b-it`, `codegemma-7b` |
| **Qwen** | `qwen3.5-122b-a10b`, `qwen3-coder-480b-a35b-instruct` |
| **OpenAI** | `gpt-oss-20b`, `gpt-oss-120b` |
| **DeepSeek** | `deepseek-v4-flash`, `deepseek-v4-pro` |

View the full list: `GET /v1/models`

---

## Environment Variables

| Variable | Default | Required | Description |
|----------|---------|----------|-------------|
| `NVIDIA_API_KEY` | — | **Yes** | Your NVIDIA API key (starts with `nvapi-`) |
| `PORT` | `3000` | No | HTTP server port |
| `DEFAULT_MODEL` | `nvidia/nemotron-nano-9b-v2` | No | Default model for chat requests |

---

## License

[MIT](LICENSE)

---

## Resources

- [NVIDIA API Catalog](https://build.nvidia.com/)
- [NVIDIA NIM Documentation](https://docs.nvidia.com/nim/)
- [Hono Documentation](https://hono.dev/)
- [Deno Documentation](https://docs.deno.com/)
- [Zod Documentation](https://zod.dev/)
