export const dynamic = "force-dynamic";
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const apiBaseUrl = searchParams.get("apiBaseUrl");
    const token = searchParams.get("token");
    const name = searchParams.get("name");
    const idName = searchParams.get("idName");
    const id = searchParams.get("id");
    const systemName = searchParams.get("systemName")
    const AGENT = process.env.NEXT_PUBLIC_AGENT;
    const VERSION = process.env.NEXT_PUBLIC_VERSION;
    const url = `${apiBaseUrl}/${VERSION}/${AGENT}/${name}?${idName}=${id}&api_token=${token}`;

    // console.log("➡️ Fetching:", url);
    console.log("➡️ Fetching:", url);
    console.log("➡️ idName:", idName);
    console.log("➡️ name:", name);

    const response = await fetch(url, {
      method: "GET",
      headers: {
        "System-Name": systemName,
      }, cache: "no-store"
    });

    const data = await response.json();

    return new Response(JSON.stringify(data), {
      status: response.status,
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (error) {
    console.error("Proxy error (sectionsById):", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
