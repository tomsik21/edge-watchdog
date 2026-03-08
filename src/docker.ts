import { execSync } from "child_process";

export type DockerContainer = {
  id: string;
  name: string;
  image: string;
  status: string;
};

export type DockerStatus = {
  dockerRunning: boolean;
  containers: DockerContainer[];
  unhealthyCount: number;
};

export function getDockerStatus(): DockerStatus {
  try {
    // `docker ps --format` is the cleanest way to parse output.
    const output = execSync(
  `docker ps --format "{{.ID}}|{{.Image}}|{{.Names}}|{{.Status}}" 2>/dev/null`,
  { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }
).trim();

    const containers: DockerContainer[] = output
      ? output.split("\n").map((line) => {
          const [id, image, name, status] = line.split("|");
          return { id, image, name, status };
        })
      : [];

    const unhealthyCount = containers.filter((c) =>
      c.status.toLowerCase().includes("unhealthy")
    ).length;

    return {
      dockerRunning: true,
      containers,
      unhealthyCount,
    };
  } catch {
    // Docker not installed OR daemon not running OR no permissions
    return {
      dockerRunning: false,
      containers: [],
      unhealthyCount: 0,
    };
  }
}
