# Xyrin Agent — Rust Core

A small authenticated HTTP core for the Xyrin Agent Discord gateway.

## Current milestone

- Rust + Axum HTTP API.
- `GET /healthz` health status.
- `POST /v1/dispatch` protected by a bearer token.
- `ping`, `agent`, `help`, and Gemini-backed `ask` commands.
- Request-size and prompt-size limits, bounded AI concurrency, and graceful shutdown.
- No arbitrary shell execution, host-file access, or autonomous deployment.

The existing Python Xyrin bot and XFA modules remain untouched. This Rust service lives in its own directory and branch.

## Local run

```bash
cd xyrin-agent-rust
export XYRIN_API_TOKEN='generate-a-long-random-token-locally'
export GEMINI_API_KEY='your-key'
export GEMINI_MODEL='gemini-2.5-flash'
cargo run
```

The API listens on `0.0.0.0:10000` by default (Render supplies `PORT`).

## API

Health check:

```http
GET /healthz
```

Dispatch:

```http
POST /v1/dispatch
Authorization: Bearer <XYRIN_API_TOKEN>
Content-Type: application/json

{"command":"ping","user_id":"discord-user-id"}
```

AI request:

```json
{"command":"ask","prompt":"Explain how Rust async works","user_id":"discord-user-id"}
```

## Render

The repository-root `render.yaml` defines a Frankfurt web service on the Free plan for initial validation. Free services can spin down when idle, so this is a test deployment rather than a guaranteed always-on production endpoint. A paid always-on plan requires an explicit billing decision.

Set these values in Render's Environment page; never commit them:

- `XYRIN_API_TOKEN` — shared secret between Cloudflare Worker and this API.
- `GEMINI_API_KEY` — Google AI API key.
- `GEMINI_MODEL` — optional model override.

Cloudflare Worker should forward only verified Discord interactions to `POST /v1/dispatch`, using the shared bearer secret. Do not put either secret in Discord command text or source control.
