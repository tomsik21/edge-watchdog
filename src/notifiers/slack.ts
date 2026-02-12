import type { Alert } from "../types";


export async function sendSlackAlert(alert: Alert) {
  const url = process.env.SLACK_WEBHOOK_URL;
  if (!url) return;

  const text =
    `*Edge Watchdog Alert*\n` +
    `• Type: ${alert.type}\n` +
    `• Severity: ${alert.severity}\n` +
    `• Message: ${alert.message}\n` +
    `• Time: ${alert.at}`;

  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
  } catch {
    // Important: watchdog must never crash because Slack is down
  }
}
