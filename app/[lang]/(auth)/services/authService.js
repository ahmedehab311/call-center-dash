import { useEffect } from "react";
import axios from "axios";
import { BASE_URL } from "@/api/BaseUrl";
import Cookies from "js-cookie";
import { getApiInstance } from "@/api/axiosInstanceCallCenter";

// export const loginUser = async (credentials, apiBaseUrl, subdomain) => {
//   try {
//     const env = process.env.NEXT_PUBLIC_ENV;
//     const systemName = 'demo';
//     const VERSION = process.env.NEXT_PUBLIC_VERSION;
//     if (process.env.NODE_ENV === "development") {
//       console.log("apiBaseUrl from login ", apiBaseUrl)
//     }
//     const url = `${apiBaseUrl}/${VERSION}/auth/login`;

//     const body = new FormData();
//     body.append("email", credentials.email);
//     body.append("password", credentials.password);


//     // const headers = {
//     //   "System-Name": env === test ? "test" : subdomain

//     // };

//     // console.log("API headers:", headers);
//     for (let [key, value] of body.entries()) {
//       console.log(`${key}: ${value}`);
//     }

//     const response = await axios.post(url, body, {
//       headers: {
//         "System-Name": "demo",
//       },
//     });
//     if (process.env.NODE_ENV === "development") {
//       console.log("API Content:", response);
//     }

//     const { messages } = response;

//     if (response?.data?.data?.token) {
//       localStorage.removeItem("token")
//       localStorage.removeItem("hashValue")
//       localStorage.removeItem("user")
//       // Cookies.set("token", response?.data?.data?.token);

//       // localStorage.setItem("user", JSON.stringify(response?.data?.data?.user));
//       Cookies.set("token", response?.data?.data?.token, {
//         secure: false, //HTTP
//         sameSite: "Strict", // CSRF
//         expires: 365,
//       });
//       const user = response?.data?.data?.user
//       Cookies.set("user", JSON.stringify(user), {
//         secure: false, //HTTP
//         sameSite: "Strict", // CSRF
//         expires: 365,
//       });
//       return {
//         user: response?.data?.data?.user,
//         token: response?.data.data.token,
//         messages: messages || [],
//       };
//     } else {
//       return {
//         error: true,
//         messages: response.data.messages || "An unexpected error occurred",
//       };
//     }
//   } catch (error) {
//     // const errorMessages = error?.response?.data?.messages;
//     console.error("API Error:", error);
//   }
// };

// export const loginUser = async (credentials, apiBaseUrl, subdomain) => {
//   try {
//     const systemName = Cookies.get("system_name");
//     const VERSION = process.env.NEXT_PUBLIC_VERSION;
//     const cleanApiBaseUrl = apiBaseUrl.replace(/\/[^/]+(?=\/api)/, "");
//     const res = await fetch(
//       `/api/login?apiBaseUrl=${cleanApiBaseUrl}&systemName=${systemName}&VERSION=${VERSION}`,
//       {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           email: credentials.email,
//           password: credentials.password,
//         }),
//       }
//     );

//     const data = await res.json();

//     if (res.ok && data?.data?.token) {
//       Cookies.set("token", data.data.token, {
//         secure: false,
//         sameSite: "Strict",
//         // domain: ".myres.me",
//         expires: 365,
//       });
//       Cookies.set("user", JSON.stringify(data.data.user), {
//         secure: false,
//         sameSite: "Strict",
//         // domain: ".myres.me",
//         expires: 365,
//       });

//       return {
//         user: data.data.user,
//         token: data.data.token,
//         messages: data.messages || [],
//       };
//     } else {
//       return {
//         error: true,
//         messages: data.messages || ["Login failed"],
//       };
//     }
//   } catch (error) {
//     console.error("Error in loginUser:", error);
//     throw error;
//   }
// };
export const loginUser = async ({ email, password, apiBaseUrl, subdomain }) => {
  try {
    const systemName = Cookies.get("system_name");
    const VERSION = process.env.NEXT_PUBLIC_VERSION;
    const cleanApiBaseUrl = apiBaseUrl.replace(/\/[^/]+(?=\/api)/, "");

    const res = await fetch(
      `/api/login?apiBaseUrl=${cleanApiBaseUrl}&systemName=${systemName}&VERSION=${VERSION}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      }
    );

    const data = await res.json();

    if (res.ok && data?.data?.token) {
     
      Cookies.set("token", data?.data.token, { secure: false, sameSite: "Strict", expires: 365 });
      Cookies.set("token", data?.data.token, { secure: false, sameSite: "Strict", expires: 365 });
      localStorage.setItem("user", JSON.stringify(data?.data.user));

      return { success: true, user: data.data.user, token: data.data.token, messages: data.messages || [] };
    } else {
      return { success: false, messages: data.messages || ["Login failed"] };
    }
  } catch (error) {
    console.error("Error in loginUser:", error);
    return { success: false, messages: ["Unexpected error occurred"] };
  }
};



// export const loginUser = async (credentials, apiBaseUrl, subdomain) => {

//   try {

//     const api = getApiInstance(null, apiBaseUrl);
//     const url = `/auth/login`;
//     // const body = {
//     //   email: credentials.email,
//     //   password: credentials.password,
//     //   // login_field: "email",
//     // };
//     const body = new FormData();
//     body.append("email", credentials.email);
//     body.append("password", credentials.password);

//     console.log("url login", url);
//     console.log("body:", body);
//     // const url = `${apiBaseUrl}/callcenter/login?email=${credentials.email}&password=${credentials.password}&login_field=email`;
//     // const response = await axios.post(url);
//     const response = await api.post(url, body);
//     if (process.env.NODE_ENV === "development") {
//       console.log("API Content:", response);
//       console.log("body:", body);
//     }

//     const { messages } = response;

//     if (response?.data?.data?.token) {
//       localStorage.removeItem("token")
//       localStorage.removeItem("hashValue")
//       localStorage.removeItem("user")
//       // Cookies.set("token", response?.data?.data?.token);

//       // localStorage.setItem("user", JSON.stringify(response?.data?.data?.user));
//       Cookies.set("token", response?.data?.data?.token, {
//         secure: false, //HTTP
//         sameSite: "Strict", // CSRF
//         expires: 365,
//       });
//       const user = response?.data?.data?.user
//       Cookies.set("user", JSON.stringify(user), {
//         secure: false, //HTTP
//         sameSite: "Strict", // CSRF
//         expires: 365,
//       });
//       return {
//         user: response?.data?.data?.user,
//         token: response?.data.data.token,
//         messages: messages || [],
//       };
//     } else {
//       return {
//         error: true,
//         messages: response.data.messages || "An unexpected error occurred",
//       };
//     }
//   } catch (error) {
//     // const errorMessages = error?.response?.data?.messages;
//     console.error("API Error:", error);
//   }
// };
