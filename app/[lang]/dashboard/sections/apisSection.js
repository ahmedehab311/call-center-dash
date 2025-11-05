import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import Cookies from "js-cookie"

const systemName = Cookies.get("system_name") || ""


// console.log("systemName client", systemName);

// export const fetchAllSections = async (token, apiBaseUrl, name) => {
//   try {
//     let url = `${apiBaseUrl}/v1.1.0/admin/${name}?api_token=${token}`
//     const response = await axios.get(url, {
//       headers: {
//         "System-Name": systemName,
//       },
//     });
//     const message = response?.data?.message;
//     if (
//       typeof message === "string" &&
//       message.toLowerCase().includes("invalid token")
//     ) {
//       throw new Error("Invalid token");
//     }
//     return response.data.response.data;
//   } catch (error) {
//     console.error("Error fetching menu:", error);
//     throw error;
//   }
// };
export const fetchAllSections = async (token, apiBaseUrl, name) => {
  try {
    const cleanApiBaseUrl = apiBaseUrl.replace(/\/[^/]+(?=\/api)/, "");
    const response = await fetch(
      `/api/sections?apiBaseUrl=${cleanApiBaseUrl}&token=${token}&name=${name}&systemName=${systemName}`
    );

    const data = await response.json();
    // console.log("sections", sections);

    const message = data?.message;
    if (
      typeof message === "string" &&
      message.toLowerCase().includes("invalid token")
    ) {
      throw new Error("Invalid token");
    }

    return data.response?.data;
  } catch (error) {
    console.error("Error fetching menu:", error);
    throw error;
  }
};


export const useSections = (token, apiBaseUrl, name) =>
  useQuery({
    queryKey: ["SectionList", name, apiBaseUrl],
    queryFn: () => fetchAllSections(token, apiBaseUrl, name),
    enabled: !!token && !!name,
    cacheTime: 0,
    staleTime: 0,
    refetchOnMount: true,
    refetchOnWindowFocus: false,
    retry: false,
  });
// export const fetchSectionsById = async (token, apiBaseUrl, name, idName, id) => {
//   try {
//     // const baseType = apiBaseUrl === "http://staging.myres.me/api" ? "admin" : "call-center";
//     let url = `${apiBaseUrl}/v1.1.0/admin/${name}?${idName}=${id}&api_token=${token}`

//     // console.log("url id", url);

//     const response = await axios.get(url);
//     const message = response?.data?.message;
//     if (
//       typeof message === "string" &&
//       message.toLowerCase().includes("invalid token")
//     ) {
//       throw new Error("Invalid token");
//     }
//     // console.log("response id", response?.data?.response.data);
//     return response.data.response.data;
//   } catch (error) {
//     console.error("Error fetching menu:", error);
//     throw error;
//   }
// };


export const fetchSectionsById = async (token, apiBaseUrl, name, idName, id) => {
  const systemName = Cookies.get("system_name");
  try {
    const cleanApiBaseUrl = apiBaseUrl.replace(/\/[^/]+(?=\/api)/, "");
    const res = await fetch(
      `/api/sections-By-Id?apiBaseUrl=${cleanApiBaseUrl}&token=${token}&name=${name}&idName=${idName}&id=${id}&systemName=${systemName}`
    );

    const data = await res.json();

    if (typeof data?.message === "string" && data.message.toLowerCase().includes("invalid token")) {
      throw new Error("Invalid token");
    }

    return data.response?.data;
  } catch (error) {
    console.error("Error fetching section by id:", error);
    throw error;
  }
};

export const useSectionsById = (token, apiBaseUrl, name, idName, id) =>
  useQuery({
    queryKey: ["SectionListById", name, id, idName, id],
    queryFn: () => fetchSectionsById(token, apiBaseUrl, name, idName, id),
    enabled: !!token && !!name,
    cacheTime: 0,
    staleTime: 0,
    refetchOnMount: true,
    refetchOnWindowFocus: false,
    retry: false,
  });



// export const fetchOneSectionById = async (token, apiBaseUrl, name, id) => {
//   try {
//     // const baseType = apiBaseUrl === "http://staging.myres.me/api" ? "admin" : "call-center";
//     let url = `${apiBaseUrl}/v1.1.0/admin/${name}/${id}?api_token=${token}`

//     // console.log("url one section id", url);

//     const response = await axios.get(url);
//     const message = response?.data?.message;
//     if (
//       typeof message === "string" &&
//       message.toLowerCase().includes("invalid token")
//     ) {
//       throw new Error("Invalid token");
//     }
//     // console.log("response  one id", response?.data?.response.data);
//     return response.data.response.data;
//   } catch (error) {
//     console.error("Error fetching menu:", error);
//     throw error;
//   }
// };


export const fetchOneSectionById = async (token, apiBaseUrl, name, id) => {
  // const systemName = Cookies.get("system_name");
  try {
    const cleanApiBaseUrl = apiBaseUrl.replace(/\/[^/]+(?=\/api)/, "");
    const res = await fetch(
      `/api/one-Section-By-Id?apiBaseUrl=${cleanApiBaseUrl}&token=${token}&name=${name}&id=${id}&systemName=${systemName}`
    );

    const data = await res.json();

    if (typeof data?.message === "string" && data.message.toLowerCase().includes("invalid token")) {
      throw new Error("Invalid token");
    }

    return data.response?.data;
  } catch (error) {
    console.error("Error fetching one section by id:", error);
    throw error;
  }
};

export const useOneSectionById = (token, apiBaseUrl, name, id) =>
  useQuery({
    queryKey: ["OneSectionList", name, id],
    queryFn: () => fetchOneSectionById(token, apiBaseUrl, name, id),
    enabled: !!token && !!name && !!id,
    cacheTime: 0,
    staleTime: 0,
    refetchOnMount: true,
    refetchOnWindowFocus: false,
    retry: false,
  });

export const AssignItemToSection = async (token, apiBaseUrl, Itemid, body) => {
  try {
    const cleanApiBaseUrl = apiBaseUrl.replace(/\/[^/]+(?=\/api)/, "");
    const res = await axios.patch(
      `/api/assign-item-to-section?api_token=${token}&apiBaseUrl=${cleanApiBaseUrl}&Itemid=${Itemid}&systemName=${systemName}`,
      body
    );

    return res.data;
  } catch (error) {
    console.error("Error fetching menu:", error);
    throw error;
  }
};
export const saveArrangement = async (token, apiBaseUrl, name, body) => {
  try {
    const cleanApiBaseUrl = apiBaseUrl.replace(/\/[^/]+(?=\/api)/, "");
    const response = await axios.patch(
      `/api/save-arrangement?name=${name}&api_token=${token}&apiBaseUrl=${cleanApiBaseUrl}&systemName=${systemName}`,
      body
    );

    return response.data;
  } catch (error) {
    console.error("Error fetching menu:", error);
    throw error;
  }
};
export const changeItemStatus = async (apiBaseUrl, token, id, name) => {
  try {
    const cleanApiBaseUrl = apiBaseUrl.replace(/\/[^/]+(?=\/api)/, "");
    const res = await fetch(
      `/api/status-item?name=${name}&id=${id}&api_token=${token}&apiBaseUrl=${cleanApiBaseUrl}&systemName=${systemName}`,
      {
        method: "PATCH",
      }
    );

    const data = await res.json();

    if (!res.ok || !data.success) {
      throw new Error(data.message || "Error deleting item");
    }

    return data;
  } catch (error) {
    console.error("Error fetching menu:", error);
    throw error;
  }
};

export const restoreItem = async (token, apiBaseUrl, id, name) => {
  try {
    const cleanApiBaseUrl = apiBaseUrl.replace(/\/[^/]+(?=\/api)/, "");
    const res = await fetch(
      `/api/restore-item?name=${name}&id=${id}&api_token=${token}&apiBaseUrl=${cleanApiBaseUrl}&systemName=${systemName}`,
      {
        method: "PATCH",
      }
    );

    const data = await res.json();

    if (!res.ok || !data.success) {
      throw new Error(data.message || "Error restore item");
    }

    return data;
  } catch (error) {
    console.error("Error fetching menu:", error);
    throw error;
  }
};
export const deleteItem = async (apiBaseUrl, token, id, name) => {
  try {
    const cleanApiBaseUrl = apiBaseUrl.replace(/\/[^/]+(?=\/api)/, "");
    const res = await fetch(
      `/api/delete-item?name=${name}&id=${id}&api_token=${token}&apiBaseUrl=${cleanApiBaseUrl}&systemName=${systemName}`,
      {
        method: "DELETE",
      }
    );

    const data = await res.json();

    if (!res.ok || !data.success) {
      throw new Error(data.message || "Error deleting item");
    }

    return data;
  } catch (err) {
    console.error("Error deleting item:", err);
    throw err;
  }
};

