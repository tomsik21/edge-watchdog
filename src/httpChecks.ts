export type HttpCheckResult = {
  url: string;
  ok: boolean;
  status?: number;
  latencyMs?: number;
  error?: string;
};

export async function checkUrl(url: string): Promise<HttpCheckResult> {
  const start = Date.now();

  try {
    const res = await fetch(url);

    return {
      url,
      ok: res.ok,
      status: res.status,
      latencyMs: Date.now() - start,
    };
  } catch (err: any) {
    return {
      url,
      ok: false,
      error: err.message,
      latencyMs: Date.now() - start,
    };
  }
}