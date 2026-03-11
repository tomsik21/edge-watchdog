import { buildReport } from "./report";
import { unhealthyGauge, dockerRunning, dockerContainersTotal, dockerUnhealthyTotal } from "./metrics";
import { sendSlackAlert } from "./notifiers/slack";
import type { Alert, WatchdogStatus } from "./types";
import { recordSnapshot } from "./timeline";

let currentStatus: WatchdogStatus = "ok";
let alerts: Alert[] = [];
let lastDockerState: "unknown" | "ok" | "down" | "unhealthy" = "unknown";

export function startWatchdog(intervalMs = 10000) {
  setInterval(async () => {
    const report = await buildReport();
    if (report.status !== currentStatus) {
  recordSnapshot(report.status, report.failing);
}

    // Update docker metrics from report
    dockerRunning.set(report.docker.dockerRunning ? 1 : 0);
    dockerContainersTotal.set(report.docker.containers.length);
    dockerUnhealthyTotal.set(report.docker.unhealthyCount);

    // Determine docker state
    const dockerState: "ok" | "down" | "unhealthy" =
      !report.docker.dockerRunning
        ? "down"
        : report.docker.unhealthyCount > 0
          ? "unhealthy"
          : "ok";

    // Alert only on docker state changes
    if (dockerState !== lastDockerState) {
      if (dockerState === "down") {
        const alert: Alert = {
          id: String(Date.now()),
          type: "docker",
          severity: "critical",
          message: "Docker is down (daemon not reachable)",
          at: new Date().toISOString(),
        };
        alerts.push(alert);
        void sendSlackAlert(alert);
      } else if (dockerState === "unhealthy") {
        const alert: Alert = {
          id: String(Date.now()),
          type: "docker",
          severity: "critical",
          message: `Docker has ${report.docker.unhealthyCount} unhealthy container(s)`,
          at: new Date().toISOString(),
        };
        alerts.push(alert);
        void sendSlackAlert(alert);
      } else if (lastDockerState === "down" || lastDockerState === "unhealthy") {
        const alert: Alert = {
          id: String(Date.now()),
          type: "docker",
          severity: "warning",
          message: "Docker recovered: all containers healthy",
          at: new Date().toISOString(),
        };
        alerts.push(alert);
        void sendSlackAlert(alert);
      }

      lastDockerState = dockerState;
    }

    // System degraded alert (only on transition ok -> degraded)
    if (
  report.status === "degraded" &&
  currentStatus === "ok" &&
  !(report.failing.length === 1 && report.failing[0] === "docker_down")
) {
  const alert: Alert = {
    id: String(Date.now()),
    type: "system",
    severity: "warning",
    message: `System degraded: ${report.failing.join(", ")}`,
    at: new Date().toISOString(),
  };
  alerts.push(alert);
  void sendSlackAlert(alert);
}

    currentStatus = report.status;
    unhealthyGauge.set(report.status === "ok" ? 0 : 1);
  }, intervalMs);
}

export function getAlerts() {
  return alerts.slice(-20);
}

export function getStatus() {
  return currentStatus;
}