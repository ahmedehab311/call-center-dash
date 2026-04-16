// export const dynamic = "force-dynamic";
// export async function GET(req) {
//     try {
//         const { searchParams } = new URL(req.url);
//         const apiBaseUrl = searchParams.get("apiBaseUrl");
//         const token = searchParams.get("token");
//         const name = searchParams.get("name");
//         const systemName = searchParams.get("systemName")

//         const VERSION = process.env.NEXT_PUBLIC_VERSION;
//         const AGENT = process.env.NEXT_PUBLIC_AGENT;
//         const url = `${apiBaseUrl}/${VERSION}/${AGENT}/${name}?api_token=${token}`;
//         console.log("systemName", systemName);
//         console.log("VERSION", VERSION);
//         console.log("AGENT", AGENT);
//         console.log("token", token);
//         console.log("name", name);
//         console.log("apiBaseUrl", apiBaseUrl);

//         const response = await fetch(url, {
//             method: "GET",
//             headers: {
//                 "System-Name": systemName,
//             }, cache: "no-store"
//         });

//         const data = await response.json();

//         return new Response(JSON.stringify(data), {
//             status: response.status,
//             headers: {
//                 "Content-Type": "application/json",
//             },
//         });
//     } catch (error) {
//         console.error("Proxy error:", error);
//         return new Response(JSON.stringify({ error: error.message }), {
//             status: 500,
//             headers: { "Content-Type": "application/json" },
//         });
//     }
// }
export const dynamic = "force-dynamic";

// export async function GET(req) {
//   try {
//     const { searchParams } = new URL(req.url);
//     const apiBaseUrl = searchParams.get("apiBaseUrl");
//     const token = searchParams.get("token");
//     const name = searchParams.get("name");
//     const systemName = searchParams.get("systemName");
//     const restaurantId = searchParams.get("restaurantId");
//     const areaId = searchParams.get("areaId");

//     const VERSION = process.env.NEXT_PUBLIC_VERSION;
//     const AGENT = process.env.NEXT_PUBLIC_AGENT;

//     let url = `${apiBaseUrl}/${VERSION}/${AGENT}/${name}?api_token=${token}`;

//     if (restaurantId) {
//       url += `&restaurantId=${restaurantId}`;
//     }

//     if (areaId) {
//       url += `&areaId=${areaId}`;
//     }
// url += name.includes("?")
//   ? `&api_token=${token}`
//   : `?api_token=${token}`;

//     const response = await fetch(url, {
//       method: "GET",
//       headers: {
//         "System-Name": systemName,
//       },
//       cache: "no-store",
//     });

//     const data = await response.json();

//     return new Response(JSON.stringify(data), {
//       status: response.status,
//       headers: {
//         "Content-Type": "application/json",
//       },
//     });
//   } catch (error) {
//     console.error("Proxy error:", error);
//     return new Response(JSON.stringify({ error: error.message }), {
//       status: 500,
//       headers: { "Content-Type": "application/json" },
//     });
//   }
// }
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);

    const apiBaseUrl = searchParams.get("apiBaseUrl");
    const token = searchParams.get("token");
    const name = searchParams.get("name");
    const systemName = searchParams.get("systemName");
    const restaurantId = searchParams.get("restaurantId");
    const areaId = searchParams.get("areaId");
    const page = searchParams.get("page");
    const pageSize = searchParams.get("page_size");

    const VERSION = process.env.NEXT_PUBLIC_VERSION;
    const AGENT = process.env.NEXT_PUBLIC_AGENT;

    const url = new URL(`${apiBaseUrl}/${VERSION}/${AGENT}/${name}`);

    url.searchParams.set("api_token", token);

    if (restaurantId) {
      url.searchParams.set("restaurantId", restaurantId);
    }

    if (areaId) {
      url.searchParams.set("areaId", areaId);
    }

    if (page) {
      url.searchParams.set("page", page);
    }

    if (pageSize) {
      url.searchParams.set("page_size", pageSize);
    }

    const response = await fetch(url.toString(), {
      method: "GET",
      headers: {
        "System-Name": systemName,
      },
      cache: "no-store",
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