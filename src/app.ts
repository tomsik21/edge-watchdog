import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import os from "os";
import { config } from "./config";
import { logger } from "./logger";
import { register, healthChecks } from "./metrics";
import { getDiskFreeBytes, getSystemSnapshot } from "./system";
import { diskFreeBytes, memFreeBytes, unhealthyGauge } from "./metrics";
import { buildReport } from "./report";
import { startWatchdog, getAlerts } from "./watchdog";





export function createApp() {
  const app = express();
  app.use(express.json());
  app.use(cors());
  startWatchdog();


  app.use(
    pinoHttp({
      logger,
      customLogLevel: function (_req, res, err) {
        if (err || res.statusCode >= 500) return "error";
        if (res.statusCode >= 400) return "warn";
        return "info";
      },
    })
  );

      app.get("/api/health", (_req: Request, res: Response) => {
    healthChecks.inc();

    const sys = getSystemSnapshot();
    const diskFree = getDiskFreeBytes();

    if (diskFree !== null) diskFreeBytes.set(diskFree);
    memFreeBytes.set(sys.memory.freeBytes);

    const load1PerCore = sys.cpu.cores > 0 ? sys.cpu.load1 / sys.cpu.cores : sys.cpu.load1;

    const reasons: string[] = [];
    if (diskFree !== null && diskFree < config.minDiskFreeBytes) reasons.push("low_disk");
    if (sys.memory.freeBytes < config.minMemFreeBytes) reasons.push("low_memory");
    if (load1PerCore > config.maxLoad1PerCore) reasons.push("high_load");

    const unhealthy = reasons.length > 0;
    unhealthyGauge.set(unhealthy ? 1 : 0);

    res.status(unhealthy ? 503 : 200).json({
      status: unhealthy ? "degraded" : "ok",
      service: config.serviceName,
      env: config.environment,
      reasons,
      system: {
        ...sys,
        disk: { freeBytes: diskFree },
        load1PerCore,
      },
      timestamp: new Date().toISOString(),
    });
  });

    app.get("/api/report", (_req: Request, res: Response) => {
    const report = buildReport();
    res.status(report.status === "ok" ? 200 : 503).json(report);
  });

  app.get("/api/metrics", async (_req: Request, res: Response) => {
    res.setHeader("Content-Type", register.contentType);
    res.status(200).send(await register.metrics());
  });

  app.get("/api/alerts", (_req: Request, res: Response) => {
  res.json({
    alerts: getAlerts()
  });
});


  app.get("/", (_req: Request, res: Response) => {
  res.status(200).json({
    service: config.serviceName,
    endpoints: [
      "/api/health",
      "/api/report",
      "/api/metrics"
    ],
  });
});


  // minimal error handler
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    logger.error({ err }, "Unhandled error");
    res.status(500).json({ status: "error" });
  });

  return app;
}
