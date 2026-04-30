export const dynamic = "force-dynamic";

// const API_BASE = "http://myres.me:8010/api/v1";

const ENV = process.env.NEXT_PUBLIC_ENV;
const PORT = ENV === "test" ? "8010" : "8000";
const API_BASE = `http://myres.me:${PORT}/api/v1`;
async function forwardGet(targetUrl, authHeader, systemName) {
  return fetch(targetUrl, {
    method: "GET",
    cache: "no-store",
    headers: {
      Accept: "application/json",
      ...(authHeader ? { Authorization: authHeader } : {}),
      ...(systemName ? { "system-name": systemName } : {}),
    },
  });
}


export async function GET(req, { params }) {
  try {
    const path = (params?.path || []).join("/");
    const incomingUrl = new URL(req.url);
    const qs = incomingUrl.searchParams.toString();

    const targetUrl = `${API_BASE}/${path}${qs ? `?${qs}` : ""}`;

    const incomingAuthHeader = req.headers.get("authorization");
    const incomingSystemName = req.headers.get("system-name");

    const res = await forwardGet(
      targetUrl,
      incomingAuthHeader,
      incomingSystemName
    );

    const contentType = res.headers.get("content-type") || "";
    const bodyText = await res.text();

    return new Response(bodyText, {
      status: res.status,
      headers: {
        "Content-Type": contentType.includes("application/json")
          ? "application/json"
          : "text/plain",
      },
    });
  } catch (error) {
    console.error("[PROXY][ERR]", error);

    return new Response(
      JSON.stringify({
        success: false,
        error: {
          message: error.message || "Internal proxy error",
        },
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}