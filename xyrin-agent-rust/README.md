# Xyrin Agent — Rust Core

Authenticated Rust/Axum API core for Xyrin Agent. AI providers: Google Gemini and NVIDIA NIM.

## Features

- `GET /healthz` reports provider-key presence and active provider (never returns key values).
- `POST /v1/dispatch` is protected by a bearer token.
- Commands: `ping`, `agent`, `help`, `model`, and `ask`.
- `model` with prompt `gemini` or `nvidia` changes the active provider.
- `model` with prompt `status` (or empty prompt) reports the current selection.
- `ask` uses the selected provider.
- Request-size and prompt-size limits, bounded AI concurrency, and graceful shutdown.
- No shell execution, host-file access, file mutation, or autonomous deployment.

The provider selection is in-memory and global to this service instance; it resets to `AI_PROVIDER` after a restart or deploy. Provider selection is not per Discord user.

## Local run

```bash
cd xyrin-agent-rust
export XYRIN_API_TOKEN='generate-a-long-random-token-locally'
export GEMINI_API_KEY='your-gemini-key'
export NVIDIA_API_KEY='your-nvidia-nim-key'
export GEMINI_MODEL='gemini-2.5-flash'
export NVIDIA_MODEL='meta/llama-3.3-70b-instruct'
export AI_PROVIDER='gemini'
cargo run
```

The NVIDIA endpoint defaults to `https://integrate.api.nvidia.com/v1/chat/completions`. Override it with `NVIDIA_BASE_URL` only when using a compatible NVIDIA NIM endpoint.

## API

Health check:

```http
GET /healthz
```

Dispatch requests require:

```http
Authorization: Bearer <XYRIN_API_TOKEN>
Content-Type: application/json
```

Choose a provider:

```json
{"command":"model","prompt":"nvidia"}
```

Or choose Gemini:

```json
{"command":"model","prompt":"gemini"}
```

Check current selection:

```json
{"command":"model","prompt":"status"}
```

Ask the selected model:

```json
{"command":"ask","prompt":"Explain Rust async"}
```

## Render environment

Configure these in the Render service Environment page. Never commit API keys:

- `XYRIN_API_TOKEN` — shared service bearer token.
- `GEMINI_API_KEY` — Google AI Studio API key.
- `GEMINI_MODEL` — defaults to `gemini-2.5-flash`.
- `NVIDIA_API_KEY` — NVIDIA API Catalog / NIM key.
- `NVIDIA_MODEL` — defaults to `meta/llama-3.3-70b-instruct`.
- `NVIDIA_BASE_URL` — defaults to NVIDIA's OpenAI-compatible chat completions endpoint.
- `AI_PROVIDER` — initial provider after service restart; `gemini` by default.

The root `render.yaml` declares the variables and non-secret defaults. The Free service may spin down while idle. No paid plan is enabled by this configuration.
