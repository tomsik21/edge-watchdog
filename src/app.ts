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
import { getDockerStatus } from "./docker";
import { buildTriage } from "./triage";
import { getTimeline } from "./timeline";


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

      app.get("/api/health", async (_req: Request, res: Response) => {
  healthChecks.inc();

  const report = await buildReport();

  unhealthyGauge.set(report.status === "ok" ? 0 : 1);

  res.status(report.status === "ok" ? 200 : 503).json({
    status: report.status,
    service: config.serviceName,
    env: config.environment,
    reasons: report.failing,
    system: report.system,
    timestamp: report.timestamp,
  });
});


    app.get("/api/report", async (_req: Request, res: Response) => {
  const report = await buildReport();
  res.status(report.status === "ok" ? 200 : 503).json(report);
});

    app.get("/api/timeline", (_req, res) => {
    res.json({
      events: getTimeline(),
    });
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

  app.get("/api/docker", (_req: Request, res: Response) => {
  const d = getDockerStatus();
  res.json({
    dockerRunning: d.dockerRunning,
    containersTotal: d.containers.length,
    unhealthyCount: d.unhealthyCount,
    containers: d.containers,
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

  app.get("/api/ai/triage", async (_req: Request, res: Response) => {
  const triage = await buildTriage();
  res.status(triage.status === "ok" ? 200 : 503).json(triage);
});

  // minimal error handler
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    logger.error({ err }, "Unhandled error");
    res.status(500).json({ status: "error" });
  });

  return app;
}
