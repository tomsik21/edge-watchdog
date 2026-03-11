# Edge Watchdog

Edge Watchdog is an AI-assisted infrastructure monitoring service designed to detect system degradation and assist with incident diagnostics.

The service monitors host resources, Docker container health, and external HTTP dependencies, exposing observability signals through REST APIs and Prometheus metrics. It also includes an incident triage agent that analyzes telemetry signals and generates structured diagnostics and remediation guidance.

This project demonstrates reliability engineering patterns commonly used in production monitoring systems.

---

## Features

- System health monitoring (CPU, memory, disk)
- Docker daemon and container health monitoring
- External HTTP dependency checks
- Prometheus metrics endpoint
- REST-based health and diagnostic APIs
- Automated alert generation
- AI-assisted incident triage for root cause analysis

---

## Architecture

Edge Watchdog collects telemetry from multiple sources and evaluates system health against configurable thresholds.

Telemetry sources include:

- Host system resources
- Docker daemon and container status
- External HTTP services

The service exposes monitoring signals through:

- REST APIs
- Prometheus metrics
- alert events
- AI-generated incident diagnostics

---

## API Endpoints

| Endpoint | Description |
|--------|--------|
| `/api/health` | High-level service health status |
| `/api/report` | Full system diagnostics report |
| `/api/docker` | Docker daemon and container health |
| `/api/alerts` | Recent alert history |
| `/api/metrics` | Prometheus metrics |
| `/api/ai/triage` | AI-generated incident diagnostics |
| `/api/timeline` | Recent system state timeline |

---

## AI Incident Triage

Edge Watchdog includes an incident triage agent that analyzes monitoring signals and produces structured diagnostics.

The agent evaluates:

- resource thresholds
- container health
- dependency availability

It generates:

- incident summaries
- likely root causes
- recommended remediation actions

Example response:
```json
{
  "status": "degraded",
  "severity": "high",
  "summary": "System degraded due to docker_down.",
  "likelyCauses": [
    "Docker daemon is not reachable"
  ],
  "recommendedActions": [
    "Verify Docker daemon is running",
    "Run docker ps to confirm connectivity"
  ]
}
```
## Running Locally
1. Install dependencies

```bash
npm install
```

2. Start the service

```bash
npm run dev
```

3. The service runs at

```
http://localhost:8080
```

## Configuration
Environment variables control thresholds and dependency checks.
| Variable               | Description                     | Default |
| ---------------------- | ------------------------------- | ------- |
| `PORT`                 | Server port                     | `8080`  |
| `MIN_DISK_FREE_BYTES`  | Minimum disk space threshold    | 2GB     |
| `MIN_MEM_FREE_BYTES`   | Minimum free memory threshold   | 10MB    |
| `MAX_LOAD1_PER_CORE`   | CPU load threshold per core     | 1.5     |
| `WATCHDOG_HTTP_CHECKS` | Comma-separated dependency URLs | none    |
| `SLACK_WEBHOOK_URL`    | Optional alert webhook          | none    |

Example:

```bash
WATCHDOG_HTTP_CHECKS=https://google.com,http://localhost:9999 npm run dev
```

## Technology Stack
- Node.js
- TypeScript
- Docker
- Prometheus
- REST APIs

## Purpose
Edge Watchdog was built as a reliability engineering project to demonstrate:
- monitoring and observability patterns
- container health diagnostics
- automated alerting
- AI-assisted incident analysis


