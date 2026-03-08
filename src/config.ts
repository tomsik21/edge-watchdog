export const config = {
  port: parseInt(process.env.PORT ?? "8080", 10),
  serviceName: process.env.SERVICE_NAME ?? "edge-watchdog",
  environment: process.env.NODE_ENV ?? "development",

  // thresholds
  httpChecks: (process.env.WATCHDOG_HTTP_CHECKS ?? "")
  .split(",")
  .map(s => s.trim())
  .filter(Boolean),
  minDiskFreeBytes: parseInt(process.env.MIN_DISK_FREE_BYTES ?? String(2 * 1024 * 1024 * 1024), 10), // default 2GB
  minMemFreeBytes: parseInt(process.env.MIN_MEM_FREE_BYTES ?? String(10 * 1024 * 1024), 10), // 10MB
  maxLoad1PerCore: parseFloat(process.env.MAX_LOAD1_PER_CORE ?? "1.5"),
  
};
