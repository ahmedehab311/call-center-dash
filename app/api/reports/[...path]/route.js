export const dynamic = "force-dynamic";

const API_BASE = "http://myres.me:8000/api/v1";

export async function GET(req, { params }) {
  try {
    const path = (params?.path || []).join("/");
    const incomingUrl = new URL(req.url);
    const qs = incomingUrl.searchParams.toString();

    const targetUrl = `${API_BASE}/${path}${qs ? `?${qs}` : ""}`;

    console.log("[PROXY][GET]", targetUrl);

    const res = await fetch(targetUrl, {
      method: "GET",
      cache: "no-store",
      headers: { Accept: "application/json" },
    });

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
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}