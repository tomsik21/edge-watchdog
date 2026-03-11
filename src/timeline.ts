type Snapshot = {
  timestamp: string;
  status: string;
  failing: string[];
};

const timeline: Snapshot[] = [];

export function recordSnapshot(status: string, failing: string[]) {
  timeline.push({
    timestamp: new Date().toISOString(),
    status,
    failing,
  });

  // keep only last 50 events
  if (timeline.length > 50) {
    timeline.shift();
  }
}

export function getTimeline() {
  return timeline;
}