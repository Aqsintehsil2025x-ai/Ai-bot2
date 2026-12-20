# Xyrin Empire Website

React + TypeScript + Vite public landing page and dashboard UI preview.

## Development
- `npm install`
- `npm run dev`
- `npm run build`

## Deployment
Render Static Site:
- Root directory: `xyrin-web`
- Build command: `npm install && npm run build`
- Publish directory: `dist`

## Security status
The dashboard is intentionally a locked UI preview until a real server-verified authentication backend is configured. It does not implement fake client-side authentication and does not display private data. Never put API keys or service tokens in Vite client environment variables or browser code. The public health-check button only calls the documented Rust core `/healthz` endpoint.

DeepInfra and DigitalOcean are shown as not configured until their API credentials and actual use-cases are configured server-side. Shell execution remains disabled.
