import { config } from "./config";
import { getDiskFreeBytes, getSystemSnapshot } from "./system";
import type { WatchdogStatus } from "./types";
import { getDockerStatus } from "./docker";
import { checkUrl } from "./httpChecks";



export async function buildReport() {
  const sys = getSystemSnapshot();
  const diskFree = getDiskFreeBytes();
  const docker = getDockerStatus();
  const httpResults = await Promise.all(
  config.httpChecks.map(url => checkUrl(url)));
  

  const load1PerCore = sys.cpu.cores > 0 ? sys.cpu.load1 / sys.cpu.cores : sys.cpu.load1;

  const checks = [
  {
    name: "disk_free_bytes",
    ok: diskFree === null ? true : diskFree >= config.minDiskFreeBytes,
    value: diskFree,
    threshold: config.minDiskFreeBytes,
    note: diskFree === null ? "disk check unavailable" : undefined,
  },
  {
    name: "mem_free_bytes",
    ok: sys.memory.freeBytes >= config.minMemFreeBytes,
    value: sys.memory.freeBytes,
    threshold: config.minMemFreeBytes,
  },
  {
    name: "load1_per_core",
    ok: load1PerCore <= config.maxLoad1PerCore,
    value: load1PerCore,
    threshold: config.maxLoad1PerCore,
  },
];

let failing = checks.filter((c) => !c.ok).map((c) => c.name);

if (!docker.dockerRunning) failing.push("docker_down");
if (docker.unhealthyCount > 0) failing.push("docker_unhealthy");

const failedHttpChecks = httpResults
  .filter((r) => !r.ok)
  .map((r) => `http_down:${r.url}`);

failing = [...failing, ...failedHttpChecks];

const status: WatchdogStatus = failing.length ? "degraded" : "ok";

  return {
    status,
    failing,
    checks,
    docker,
    http: httpResults,
    system: {
      ...sys,
      disk: { freeBytes: diskFree },
      load1PerCore,
    },
    thresholds: {
      minDiskFreeBytes: config.minDiskFreeBytes,
      minMemFreeBytes: config.minMemFreeBytes,
      maxLoad1PerCore: config.maxLoad1PerCore,
    },
    timestamp: new Date().toISOString(),
  };
}
