import type { WatchdogStatus } from "./types";
import { buildReport } from "./report";
import { getTimeline } from "./timeline";

type TriageResult = {
  status: WatchdogStatus;
  severity: "low" | "medium" | "high";
  summary: string;
  timelineInsight: string;
  likelyCauses: string[];
  recommendedActions: string[];
  failingSignals: string[];
  timestamp: string;
};

function unique(items: string[]) {
  return [...new Set(items)];
}

export async function buildTriage(): Promise<TriageResult> {
  const report = await buildReport();
  const timeline = getTimeline();

  const likelyCauses: string[] = [];
  const recommendedActions: string[] = [];

  for (const signal of report.failing) {
    if (signal === "docker_down") {
      likelyCauses.push("Docker daemon is not running or not reachable.");
      recommendedActions.push("Verify Docker Desktop or Docker daemon is running.");
      recommendedActions.push("Run `docker ps` to confirm connectivity.");
      recommendedActions.push("Check Docker socket access and local Docker configuration.");
    }

    if (signal === "docker_unhealthy") {
      likelyCauses.push("One or more running containers are reporting unhealthy status.");
      recommendedActions.push("Run `docker ps` and inspect unhealthy containers.");
      recommendedActions.push("Check container health checks and recent deployment changes.");
      recommendedActions.push("Review container logs for startup or readiness issues.");
    }

    if (signal === "low_memory" || signal === "mem_free_bytes") {
      likelyCauses.push("Available system memory is below the configured threshold.");
      recommendedActions.push("Check for memory-heavy processes.");
      recommendedActions.push("Inspect recent workload increases or leaks.");
      recommendedActions.push("Consider restarting non-critical services or increasing available memory.");
    }

    if (signal === "low_disk" || signal === "disk_free_bytes") {
      likelyCauses.push("Available disk space is below the configured threshold.");
      recommendedActions.push("Run disk usage checks and clean temporary or large files.");
      recommendedActions.push("Review logs, caches, and container/image storage usage.");
      recommendedActions.push("Increase available disk space if this is expected growth.");
    }

    if (signal === "high_load" || signal === "load1_per_core") {
      likelyCauses.push("System load is above the configured threshold.");
      recommendedActions.push("Check CPU-intensive processes.");
      recommendedActions.push("Review recent jobs, containers, or background tasks.");
      recommendedActions.push("Correlate load increase with deployments or traffic spikes.");
    }

    if (signal.startsWith("http_down:")) {
      const url = signal.replace("http_down:", "");
      likelyCauses.push(`Dependency check failed for ${url}.`);
      recommendedActions.push(`Manually test ${url} and verify it is reachable.`);
      recommendedActions.push("Check network connectivity, DNS, TLS, and upstream service health.");
      recommendedActions.push("Review whether the endpoint is expected to return 2xx in this environment.");
    }
  }

  const severity: "low" | "medium" | "high" =
    report.failing.includes("docker_down") ||
    report.failing.includes("docker_unhealthy") ||
    report.failing.some((s) => s.startsWith("http_down:"))
      ? "high"
      : report.failing.length > 0
        ? "medium"
        : "low";

  const summary =
    report.status === "ok"
      ? "System is healthy. No failing watchdog signals were detected."
      : `System is degraded due to: ${report.failing.join(", ")}.`;

      let timelineInsight = "";

if (timeline.length >= 2) {
  const previous = timeline[timeline.length - 2];
  const current = timeline[timeline.length - 1];

if (!timelineInsight && report.failing.length > 0) {
  timelineInsight = "No recent state transition detected; current failure state is ongoing.";
}

  if (previous.status === "ok" && current.status === "degraded") {
    timelineInsight = `System transitioned from healthy to degraded due to ${current.failing.join(", ")}.`;
  } else if (
    previous.failing.join(",") !== current.failing.join(",") &&
    current.failing.length > 0
  ) {
    timelineInsight = `New failure signals detected: ${current.failing.join(", ")}.`;
  } else if (previous.status === "degraded" && current.status === "ok") {
    timelineInsight = "System recovered from a previously degraded state.";
  }
}

  return {
  status: report.status,
  severity,
  summary,
  timelineInsight,
  likelyCauses: unique(likelyCauses),
  recommendedActions: unique(recommendedActions),
  failingSignals: report.failing,
  timestamp: new Date().toISOString(),
  };
}