# API Models - NVIDIA AI Documentation

## Overview

API Models is a Deno-based REST API that acts as a proxy to the **NVIDIA NIM API**, providing a clean interface for interacting with 100+ AI models including Llama, Mistral, Gemma, and Nemotron.

```mermaid
graph TB
    Client[Client Application] -->|HTTP Request| API[API Models Server<br/>Deno + Hono]
    API -->|NVIDIA API Key| NVIDIA[NVIDIA NIM API<br/>integrate.api.nvidia.com]
    NVIDIA -->|AI Response| API
    API -->|JSON Response| Client

    style Client fill:#e1f5ff
    style API fill:#fff4e1
    style NVIDIA fill:#f0ffe1
```

## Table of Contents

1. [Getting Started](#getting-started)
2. [Configuration](#configuration)
3. [API Endpoints](#api-endpoints)
4. [Web Interface](#web-interface)
5. [CLI Tool](#cli-tool)
6. [Error Handling](#error-handling)
7. [Architecture](#architecture)

---

## Getting Started

### Prerequisites

- [Deno 2.x](https://deno.land/)
- NVIDIA API Key (get one at [build.nvidia.com](https://build.nvidia.com))

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd api_models
```

2. Create your environment file:
```bash
cp .env.example .env
```

3. Add your NVIDIA API key to `.env`:
```
NVIDIA_API_KEY=nvapi-your-key-here
```

4. Start the development server:
```bash
deno task dev
```

The server will start at `http://localhost:3000`

---

## Configuration

Create a `.env` file based on `.env.example`:

```bash
NVIDIA_API_KEY=nvapi-your-api-key-here
PORT=3000
DEFAULT_MODEL=meta/llama-3.1-8b-instruct
NVIDIA_BASE_URL=https://integrate.api.nvidia.com/v1
```

| Variable | Description | Default |
|----------|-------------|---------|
| `NVIDIA_API_KEY` | Your NVIDIA API key | Required |
| `PORT` | Server port | `3000` |
| `DEFAULT_MODEL` | Default model for requests | `meta/llama-3.1-8b-instruct` |
| `NVIDIA_BASE_URL` | NVIDIA API base URL | `https://integrate.api.nvidia.com/v1` |

---

## API Endpoints

### Endpoint Overview

```mermaid
graph LR
    A[Client] --> B[GET /]
    A --> C[GET /health]
    A --> D[GET /health/ready]
    A --> E[POST /v1/chat/completions]
    A --> F[POST /v1/chat/completions/stream]
    A --> G[GET /v1/models]
    A --> H[GET /web/chat]

    style B fill:#e1f5ff
    style C fill:#e1f5ff
    style D fill:#e1f5ff
    style E fill:#d4edda
    style F fill:#d4edda
    style G fill:#fff3cd
    style H fill:#f8d7da
```

### GET /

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

### GET /health

Health check endpoint.

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2026-05-04T12:00:00.000Z",
  "uptime": 123.45
}
```

---

### GET /health/ready

Readiness probe for orchestration platforms (Kubernetes, Docker Swarm, etc.).

**Response:**
```json
{
  "status": "ready"
}
```

---

### POST /v1/chat/completions

Non-streaming chat completion. Sends a conversation to the AI model and returns the complete response.

**Request Body:**
```json
{
  "messages": [
    {
      "role": "system",
      "content": "You are a helpful assistant."
    },
    {
      "role": "user",
      "content": "What is Deno?"
    }
  ],
  "model": "meta/llama-3.1-8b-instruct",
  "temperature": 0.7,
  "top_p": 0.9,
  "max_tokens": 1024
}
```

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `messages` | array | Yes | Array of message objects |
| `model` | string | No | Model ID (defaults to `DEFAULT_MODEL`) |
| `temperature` | number | No | Sampling temperature (0-2) |
| `top_p` | number | No | Nucleus sampling (0-1) |
| `max_tokens` | integer | No | Maximum tokens in response |

**Message Object:**

| Field | Type | Description |
|-------|------|-------------|
| `role` | string | `system`, `user`, or `assistant` |
| `content` | string | The message content |

**Response:**
```json
{
  "id": "chatcmpl-123",
  "object": "chat.completion",
  "created": 1694261877,
  "model": "meta/llama-3.1-8b-instruct",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "Deno is a secure runtime for JavaScript and TypeScript..."
      },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 20,
    "completion_tokens": 150,
    "total_tokens": 170
  }
}
```

**Example using curl:**
```bash
curl -X POST http://localhost:3000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [
      {"role": "user", "content": "Tell me a joke"}
    ]
  }'
```

---

### POST /v1/chat/completions/stream

Streaming chat completion using Server-Sent Events (SSE).

**Request Body:** Same as non-streaming endpoint.

**Response:** SSE stream with `text/event-stream` content type.

```
data: {"id":"chatcmpl-123","choices":[{"delta":{"content":"Deno"}}]}

data: {"id":"chatcmpl-123","choices":[{"delta":{"content":" is"}}]}

data: [DONE]
```

**Example using curl:**
```bash
curl -X POST http://localhost:3000/v1/chat/completions/stream \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [
      {"role": "user", "content": "Write a story"}
    ]
  }'
```

---

### GET /v1/models

Lists all available models from NVIDIA API Catalog.

**Response:**
```json
{
  "models": [
    {
      "id": "meta/llama-3.1-8b-instruct",
      "name": "Llama 3.1 8B Instruct",
      "description": "Meta's Llama 3.1 8B instruction-tuned model"
    },
    {
      "id": "mistralai/mistral-large-2",
      "name": "Mistral Large 2",
      "description": "Mistral AI's Large 2 model"
    }
  ],
  "count": 100
}
```

---

## Web Interface

### GET /web/chat

A web-based chat interface that renders AI responses as markdown.

```mermaid
sequenceDiagram
    User->>Browser: Open /web/chat
    Browser->>Server: GET /web/chat
    Server->>Browser: HTML page (with marked.js)
    Browser->>User: Chat UI
    User->>Browser: Type message & send
    Browser->>Server: POST /v1/chat/completions
    Server->>NVIDIA: Forward request
    NVIDIA->>Server: AI Response
    Server->>Browser: JSON response
    Browser->>Browser: Render markdown (marked.js)
    Browser->>User: Formatted response
```

**Features:**
- Markdown rendering for AI responses (code blocks, lists, tables, etc.)
- Conversation history maintained in browser memory
- Uses `marked.js` from CDN for client-side markdown parsing
- Responsive design

**Access:** Open `http://localhost:3000/web/chat` in your browser

---

## CLI Tool

Interactive terminal-based chat tool.

**Start the CLI:**
```bash
deno task cli:chat
```

**Available Commands:**

| Command | Description |
|---------|-------------|
| `/quit` or `/exit` | Exit the chat |
| `/clear` | Clear conversation history |
| `/model <name>` | Switch to a different model |

**Example session:**
```
> /model meta/llama-3.1-8b-instruct
Model set to: meta/llama-3.1-8b-instruct
> Hello! What can you do?
[AI response streams here...]
> /clear
Conversation cleared.
> /quit
Goodbye!
```

---

## Error Handling

The API returns standardized error responses:

```json
{
  "error": true,
  "status": 400,
  "message": "Invalid request: messages array is required"
}
```

**Common Error Codes:**

| Status Code | Description |
|-------------|-------------|
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Invalid API key |
| 404 | Not Found - Endpoint doesn't exist |
| 429 | Too Many Requests - Rate limit exceeded |
| 500 | Internal Server Error - NVIDIA API error |
| 503 | Service Unavailable - NVIDIA API unavailable |

**Error Flow:**

```mermaid
flowchart TD
    A[Request Received] --> B{Validate Input}
    B -->|Invalid| C[400 Bad Request]
    B -->|Valid| D[Forward to NVIDIA API]
    D --> E{API Response}
    E -->|Success| F[Return Response]
    E -->|401| G[401 Unauthorized]
    E -->|429| H[429 Too Many Requests]
    E -->|5xx| I[500/503 Server Error]
    C --> J[JSON Error Response]
    G --> J
    H --> J
    I --> J
    F --> K[JSON Success Response]

    style C fill:#ffcccc
    style G fill:#ffcccc
    style H fill:#ffcccc
    style I fill:#ffcccc
    style J fill:#ffcccc
    style F fill:#ccffcc
    style K fill:#ccffcc
```

---

## Architecture

### System Architecture

```mermaid
graph TB
    subgraph Client Side
        WebUI[Web Chat Interface<br/>/web/chat]
        CLI[CLI Tool<br/>cli/chat.ts]
        APIClient[API Client<br/>curl/Postman/etc]
    end

    subgraph Server Side
        Hono[Hono Web Framework<br/>src/main.ts]
        Middleware[Middleware<br/>Logger, CORS, Error Handler]
        Routes[Route Handlers]
        NvidiaService[NvidiaClient<br/>src/services/nvidia.ts]
    end

    subgraph External
        NVIDIA_API[NVIDIA NIM API<br/>integrate.api.nvidia.com/v1]
    end

    WebUI -->|HTTP| Hono
    CLI -->|HTTP| Hono
    APIClient -->|HTTP| Hono

    Hono --> Middleware
    Middleware --> Routes

    subgraph Routes
        HealthRoute[Health Routes<br/>/health]
        AIRoute[AI Routes<br/>/v1/chat, /v1/models]
        WebRoute[Web Route<br/>/web/chat]
    end

    AIRoute --> NvidiaService
    NvidiaService -->|HTTPS + API Key| NVIDIA_API

    style NVIDIA_API fill:#f0ffe1,stroke:#333
    style Hono fill:#fff4e1,stroke:#333
    style NvidiaService fill:#e1f5ff,stroke:#333
```

### Request Flow

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server (Hono)
    participant M as Middleware
    participant R as Route Handler
    participant N as NvidiaClient
    participant API as NVIDIA API

    C->>S: POST /v1/chat/completions
    S->>M: Logger, CORS, Error Handler
    M->>R: Forward Request
    R->>R: Validate with Zod Schema
    alt Invalid Request
        R->>S: 400 Error
        S->>C: Error JSON
    else Valid Request
        R->>N: chatCompletion(messages, options)
        N->>API: POST /v1/chat/completions
        API->>N: AI Response
        N->>R: Return Response
        R->>S: JSON Response
        S->>C: AI Response
    end
```

### Project Structure

```
api_models/
├── src/
│   ├── main.ts              # Entry point - Hono app setup
│   ├── config.ts            # Environment variable loader
│   ├── routes/
│   │   ├── health.ts        # Health & readiness endpoints
│   │   ├── ai.ts            # AI chat & models endpoints
│   │   └── web.ts           # Web chat interface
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
│   └── ai_test.ts           # AI endpoint tests
├── docs/
│   └── README.md            # Documentation
├── deno.json                # Project config, tasks, imports
├── deno.lock                # Dependency lock file
├── .env.example             # Environment variable template
└── README.md                # Project README
```

---

## Available Models

The API provides access to 100+ models from NVIDIA's catalog:

### NVIDIA Models
- `nvidia/nemotron-nano-9b-v2`
- `nvidia/nemotron-3-super-120b`

### Meta Models
- `meta/llama-3.1-8b-instruct`
- `meta/llama-3.3-70b-instruct`
- `meta/llama-3.2-1b-instruct`

### Mistral Models
- `mistralai/mistral-large-2`
- `mistralai/mixtral-8x22b-instruct`
- `mistralai/codestral-22b-instruct`

### Google Models
- `google/gemma-3-27b`
- `google/codegemma-7b`

### And many more...
Use `GET /v1/models` to get the complete list of available models.

---

## Development

### Available Tasks

```bash
deno task dev      # Start development server with file watching
deno task start    # Start production server
deno task test     # Run test suite
deno task cli:chat # Launch interactive CLI chat
```

### Running Tests

```bash
deno task test
```

### Type Checking

```bash
deno check src/main.ts
```

---

## License

[Add your license information here]
