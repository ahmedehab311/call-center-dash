export async function PUT(req, { params }) {
    try {
        const { searchParams } = new URL(req.url);
        const api_token = searchParams.get("api_token");
        const apiBaseUrl = searchParams.get("apiBaseUrl");
        const systemName = searchParams.get("systemName");
        const resource = params.resource;
        const id = params.id;
        const VERSION = process.env.NEXT_PUBLIC_VERSION;
        const AGENT = process.env.NEXT_PUBLIC_AGENT;
        const body = await req.json();

        const payload = {
            ...body
        }
        if (!resource || !id) {
            return new Response(
                JSON.stringify({ error: "Invalid resource or id" }),
                { status: 400 }
            );
        }
        if (!api_token || !apiBaseUrl || !resource) {
            return new Response(
                JSON.stringify({ error: "Missing required params" }),
                { status: 400 }
            );
        }
        const url = `${apiBaseUrl}/${VERSION}/${AGENT}/${resource}/${id}?api_token=${api_token}`;
        console.log("url", url);

        const response = await fetch(url, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "System-Name": systemName,
            },
            body: JSON.stringify(payload),
        });

        const responseText = await response.text();
        console.log("response", response);

        let data;
        try {
            data = JSON.parse(responseText);
        } catch (parseError) {
            console.error("JSON parse error:", parseError);
            data = { rawResponse: responseText };
        }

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
