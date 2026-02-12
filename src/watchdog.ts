import { config } from "./config";
import { buildReport } from "./report";
import { unhealthyGauge } from "./metrics";
import { sendSlackAlert } from "./notifiers/slack";
import type { Alert, WatchdogStatus } from "./types";


let currentStatus: WatchdogStatus = "ok";
let alerts: Alert[] = [];

export function startWatchdog(intervalMs = 10000) {
  setInterval(() => {
    const report = buildReport();

    if (report.status === "degraded" && currentStatus === "ok") {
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
  return alerts.slice(-20); // last 20
}

export function getStatus() {
  return currentStatus;
}
