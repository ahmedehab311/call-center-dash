// app/api/proxy/route.js
export const dynamic = "force-dynamic";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);

    const apiBaseUrl = searchParams.get("apiBaseUrl");
    const token = searchParams.get("token");
    const name = searchParams.get("name");
    const systemName = searchParams.get("systemName") || "";

    const VERSION = process.env.NEXT_PUBLIC_VERSION;
    const AGENT = process.env.NEXT_PUBLIC_AGENT;

    if (!apiBaseUrl || !token || !name) {
      return new Response(JSON.stringify({ error: "Missing params" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const url = `${apiBaseUrl}/${VERSION}/${AGENT}/${name}?api_token=${token}`;

    const response = await fetch(url, {
      method: "GET",
      headers: systemName ? { "System-Name": systemName } : {},
      cache: "no-store",
    });

    const data = await response.json();

    return new Response(JSON.stringify(data), {
      status: response.status,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Proxy error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}