import "server-only";

export function paddleApiBase() {
  return process.env.PADDLE_ENVIRONMENT === "sandbox" ? "https://sandbox-api.paddle.com" : "https://api.paddle.com";
}

export function paddleConfigured() {
  return Boolean(
    process.env.PADDLE_API_KEY &&
      process.env.PADDLE_MONTHLY_PRICE_ID &&
      process.env.PADDLE_YEARLY_PRICE_ID,
  );
}

export async function paddleRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const apiKey = process.env.PADDLE_API_KEY;
  if (!apiKey) throw new Error("Paddle is not configured.");
  const response = await fetch(`${paddleApiBase()}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "Paddle-Version": "1",
      ...(init.headers ?? {}),
    },
    cache: "no-store",
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Paddle ${response.status}: ${text}`);
  }
  return (await response.json()) as T;
}

export async function createPaddlePortalUrl(customerId: string) {
  const data = await paddleRequest<{ data?: { urls?: { general?: { overview?: string } } } }>(
    `/customers/${encodeURIComponent(customerId)}/portal-sessions`,
    { method: "POST", body: JSON.stringify({}) },
  );
  return data.data?.urls?.general?.overview ?? null;
}
