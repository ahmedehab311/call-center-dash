export async function POST(req) {
    try {
        const { searchParams } = new URL(req.url);
        const apiBaseUrl = searchParams.get("apiBaseUrl");
        const systemName = searchParams.get("systemName");
        // const env = searchParams.get("env");

        const body = await req.json();


        const formData = new FormData();
        formData.append("email", body.email);
        formData.append("password", body.password);

        const VERSION = process.env.NEXT_PUBLIC_VERSION;
        const env = process.env.NEXT_PUBLIC_ENV;

        const url = `${apiBaseUrl}/${VERSION}/auth/login`;
        console.log("url:", url);
        console.log("VERSION:", VERSION);
        console.log("env:", env);
        console.log("systemName:", systemName);
        console.log("apiBaseUrl:", apiBaseUrl);
        console.log("formData:", formData);


        const response = await fetch(url, {
            method: "POST",
            headers: {
                "System-Name": systemName,
            },
            body: formData,
        });

        const data = await response.json();
        console.log("data:", data);

        return new Response(JSON.stringify(data), {
            status: response.status,
            headers: {
                "Content-Type": "application/json",
            },
        });
    } catch (err) {
        console.error("Login proxy error:", err);
        return new Response(JSON.stringify({ error: err.message }), {
            status: 500,
            headers: {
                "Content-Type": "application/json",
            },
        });
    }
}
