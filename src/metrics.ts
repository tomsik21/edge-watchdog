import client from "prom-client";

export const register = new client.Registry();
client.collectDefaultMetrics({ register });

export const healthChecks = new client.Counter({
  name: "watchdog_health_checks_total",
  help: "Total /health calls",
});
register.registerMetric(healthChecks);

export const diskFreeBytes = new client.Gauge({
  name: "watchdog_disk_free_bytes",
  help: "Free disk space (bytes) for current filesystem",
});
register.registerMetric(diskFreeBytes);

export const memFreeBytes = new client.Gauge({
  name: "watchdog_mem_free_bytes",
  help: "Free memory (bytes)",
});
register.registerMetric(memFreeBytes);

export const unhealthyGauge = new client.Gauge({
  name: "watchdog_unhealthy",
  help: "1 if watchdog considers the system unhealthy, else 0",
});
register.registerMetric(unhealthyGauge);

export const dockerRunning = new client.Gauge({
  name: "watchdog_docker_running",
  help: "1 if Docker daemon is reachable, else 0",
});
register.registerMetric(dockerRunning);

export const dockerContainersTotal = new client.Gauge({
  name: "watchdog_docker_containers_total",
  help: "Number of running Docker containers",
});
register.registerMetric(dockerContainersTotal);

export const dockerUnhealthyTotal = new client.Gauge({
  name: "watchdog_docker_unhealthy_total",
  help: "Number of running Docker containers in unhealthy state",
});
register.registerMetric(dockerUnhealthyTotal);

