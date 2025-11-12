export async function PATCH(req) {
  try {
    const { searchParams } = new URL(req.url);
    const api_token = searchParams.get("api_token");
    const apiBaseUrl = searchParams.get("apiBaseUrl");
    const systemName = searchParams.get("systemName");
    const complainId = searchParams.get("complainId");
    const VERSION = process.env.NEXT_PUBLIC_VERSION;
    const AGENT = process.env.NEXT_PUBLIC_AGENT;
    const body = await req.json();
    const { reply } = body;
    console.log("body", body);
    console.log("reply", reply);
    console.log("complainId", complainId);
    console.log(JSON.stringify({ reply }));

    const url = `${apiBaseUrl}/${VERSION}/${AGENT}/complaints/reply/${complainId}?api_token=${api_token}`;

    const response = await fetch(url, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "System-Name": systemName,
      },
      body: JSON.stringify({ reply }),
    });

    const responseText = await response.text();

    let data;
    try {
      data = JSON.parse(responseText);
    } catch (parseError) {
      console.error("JSON parse error:", parseError);
      data = { rawResponse: responseText };
    }

    console.log("Response status:", response.status);
    console.log("Response data:", data);

    return new Response(JSON.stringify(data), {
      status: response.status,
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (err) {
    console.error("Server error:", err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: {
        "Content-Type": "application/json",
      },
    });
  }
}