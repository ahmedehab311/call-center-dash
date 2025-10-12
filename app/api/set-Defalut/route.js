export async function PATCH(req) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const api_token = searchParams.get("api_token");
    const apiBaseUrl = searchParams.get("apiBaseUrl");
    const name = searchParams.get("name");
    const systemName = searchParams.get("systemName")
    const response = await fetch(
      `${apiBaseUrl}/v1.1.0/admin/${name}/${id}/default?api_token=${api_token}`,
      {
        method: "PATCH",
        headers: {
          "System-Name": systemName,
        },
      }
    );

    const data = await response.json();
    return new Response(JSON.stringify(data), {
      status: response.status,
      headers: {
        "Content-Type": "application/json", "Authorization": `Bearer ${api_token}`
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
