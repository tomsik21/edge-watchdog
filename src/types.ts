export type WatchdogStatus = "ok" | "degraded";

export type Alert = {
  id: string;
  type: "system" | "docker" | "gpu";
  severity: "warning" | "critical";
  message: string;
  at: string;
};
