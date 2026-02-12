import os from "os";
import { execSync } from "child_process";

export function getSystemSnapshot() {
  const load = os.loadavg();
  return {
    host: {
      hostname: os.hostname(),
      platform: process.platform,
      arch: process.arch,
    },
    cpu: {
      load1: load[0],
      load5: load[1],
      load15: load[2],
      cores: os.cpus().length,
    },
    memory: {
      freeBytes: os.freemem(),
      totalBytes: os.totalmem(),
    },
    uptimeSec: process.uptime(),
  };
}

export function getDiskFreeBytes(): number | null {
  try {
    const out = execSync("df -k .", { encoding: "utf8" });
    const lines = out.trim().split("\n");
    if (lines.length < 2) return null;

    const parts = lines[1].trim().split(/\s+/);
    // On macOS/Linux df -k output usually: Filesystem 1024-blocks Used Available Capacity iused ifree %iused Mounted on
    const availableKb = Number(parts[3]);
    if (!Number.isFinite(availableKb)) return null;
    return availableKb * 1024;
  } catch {
    return null;
  }
}
