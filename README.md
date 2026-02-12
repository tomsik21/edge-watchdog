# Edge Watchdog

Edge-ready watchdog service for monitoring system health, resource thresholds, and alerting — with Prometheus metrics and optional Slack notifications.

## Features
- `/api/health` — threshold-based health endpoint (200 OK / 503 degraded)
- `/api/report` — detailed diagnostic report (checks + thresholds + system snapshot)
- `/api/alerts` — recent alerts (stored in memory)
- `/api/metrics` — Prometheus metrics
- Background watchdog loop (runs every 10s)
- Optional Slack webhook notifier (`SLACK_WEBHOOK_URL`)

## Quickstart

### Run locally
npm install
npm run dev

## Endpoints
- http://localhost:8080/api/health
- http://localhost:8080/api/report
- http://localhost:8080/api/alerts
- http://localhost:8080/api/metrics

## Demo: trigger a degraded state
Start the service with an intentionally high memory threshold:
MIN_MEM_FREE_BYTES=999999999999 npm run dev

Then check alerts:
curl http://localhost:8080/api/alerts
## Configuration (env vars)
PORT (default: 8080)
MIN_DISK_FREE_BYTES (default: 2GB)
MIN_MEM_FREE_BYTES (default: 10MB)
MAX_LOAD1_PER_CORE (default: 1.5)
SLACK_WEBHOOK_URL (optional)

Roadmap
Docker container monitoring
GPU monitoring (NVIDIA / Apple Silicon best-effort)
Webhook notifier + Slack formatting polish
