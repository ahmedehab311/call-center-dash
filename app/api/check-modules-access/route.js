export const dynamic = "force-dynamic";

export async function GET(req) {
    try {
        const { searchParams } = new URL(req.url);

        const apiBaseUrl = searchParams.get("apiBaseUrl");
        const systemName = searchParams.get("systemName")

        const VERSION = process.env.NEXT_PUBLIC_VERSION;
        const AGENT = process.env.NEXT_PUBLIC_LOGIN;

        const url = `${apiBaseUrl}/${VERSION}/${AGENT}/check-modules-access`;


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
        console.error("Proxy error:", error);
        return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
        });
    }
}
