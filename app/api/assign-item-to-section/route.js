export async function PATCH(req) {
  try {
    const { searchParams } = new URL(req.url);
    const name = searchParams.get("name");
    const api_token = searchParams.get("api_token");
    const apiBaseUrl = searchParams.get("apiBaseUrl");
    const Itemid = searchParams.get("Itemid");
    const systemName = searchParams.get("systemName");
    const VERSION = process.env.NEXT_PUBLIC_VERSION;
    const AGENT = process.env.NEXT_PUBLIC_AGENT;
    const body = await req.json();
    const response = await fetch(
      `${apiBaseUrl}/${VERSION}/${AGENT}/items/${Itemid}/section?api_token=${api_token}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "System-Name": systemName,
        },

        body: JSON.stringify(body),
      }
    );
    const data = await response.json();

    return new Response(JSON.stringify(data), {
      status: response.status,
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: {
        "Content-Type": "application/json",
      },
    });
  }
}
