const API_BASE = "http://myres.me:8000/api/v1";

let cachedToken = null;
let expiresAt = 0;
let tokenPromise = null;

async function requestNewToken() {
  console.log("[TOKEN] requesting new token...");

  const res = await fetch(`${API_BASE}/auth/token`, {
    method: "POST",
    cache: "no-store",
    headers: {
      Accept: "application/json",
    },
  });

  const text = await res.text();
  console.log("[TOKEN] raw response status:", res.status);
  console.log("[TOKEN] raw response body:", text);

  if (!res.ok) {
    throw new Error(`Token request failed: ${res.status} - ${text}`);
  }

  const data = JSON.parse(text);

  cachedToken = data?.access_token || null;

  const expiresIn = Number(data?.expires_in || 1800);
  expiresAt = Date.now() + Math.max(0, (expiresIn - 60)) * 1000;

//   console.log("[TOKEN] token saved?", !!cachedToken);
//   console.log("[TOKEN] expiresIn:", expiresIn);
//   console.log("[TOKEN] expiresAt:", expiresAt);

  return cachedToken;
}

export async function getValidServerToken() {
  const valid = cachedToken && Date.now() < expiresAt;

//   console.log("[TOKEN] has cached token?", !!cachedToken);
//   console.log("[TOKEN] token valid?", !!valid);

  if (valid) {
    return cachedToken;
  }

  if (!tokenPromise) {
    tokenPromise = requestNewToken().finally(() => {
      tokenPromise = null;
    });
  }

  return tokenPromise;
}

export function clearServerToken() {
  console.log("[TOKEN] clearing cached token");
  cachedToken = null;
  expiresAt = 0;
}

export function getServerAuthorizationHeader(token) {
  return `Bearer ${token}`;
}