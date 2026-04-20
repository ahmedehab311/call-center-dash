import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import Cookies from "js-cookie"

const systemName = Cookies.get("system_name") || ""


// export const fetchAllSections = async (token, apiBaseUrl, name) => {
//   try {
//     const cleanApiBaseUrl = apiBaseUrl.replace(/\/[^/]+(?=\/api)/, "");
//     const response = await fetch(
//       `/api/sections?apiBaseUrl=${cleanApiBaseUrl}&token=${token}&name=${name}&systemName=${systemName}`, {
//       cache: "no-store",
//       headers: {
//         "Cache-Control": "no-store, no-cache, must-revalidate",
//         Pragma: "no-cache",
//         Expires: "0",
//       },
//     }
//     )
//     const data = await response.json();
//     // console.log("sections", sections);

//     const message = data?.message;
//     if (
//       typeof message === "string" &&
//       message.toLowerCase().includes("invalid token")
//     ) {
//       throw new Error("Invalid token");
//     }

//     const payload = data.response?.data;
//     if (payload && typeof payload === "object" && payload.data !== undefined) {
//       return payload.data;
//     }

//     return payload;
//   } catch (error) {
//     console.error("Error fetching section:", error);
//     throw error;
//   }
// };
// export const fetchAllSections = async (
//   token,
//   apiBaseUrl,
//   name,
//   restaurantId,
//   areaId,
//   systemName
// ) => {
//   try {
//     const cleanApiBaseUrl = apiBaseUrl.replace(/\/[^/]+(?=\/api)/, "");

//     let url = `/api/sections?apiBaseUrl=${cleanApiBaseUrl}&token=${token}&name=${name}&systemName=${systemName}`;

//     if (restaurantId) {
//       url += `&restaurantId=${restaurantId}`;
//     }

//     if (areaId) {
//       url += `&areaId=${areaId}`;
//     }

//     const response = await fetch(url, {
//       cache: "no-store",
//       headers: {
//         "Cache-Control": "no-store, no-cache, must-revalidate",
//         Pragma: "no-cache",
//         Expires: "0",
//       },
//     });

//     const data = await response.json();

//     const message = data?.message;
//     if (
//       typeof message === "string" &&
//       message.toLowerCase().includes("invalid token")
//     ) {
//       throw new Error("Invalid token");
//     }

//     // const payload = data.response?.data;
//     // if (payload && typeof payload === "object" && payload.data !== undefined) {
//     //   return payload.data;
//     // }
// const payload = data.response?.data;
// return payload;
//   } catch (error) {
//     console.error("Error fetching section:", error);
//     throw error;
//   }
// };
export const fetchAllSections = async (
  token,
  apiBaseUrl,
  name,
  restaurantId,
  areaId,
  systemName,
  page,
  pageSize
) => {
  try {
    const cleanApiBaseUrl = apiBaseUrl.replace(/\/[^/]+(?=\/api)/, "");

    let url = `/api/sections?apiBaseUrl=${encodeURIComponent(cleanApiBaseUrl)}&token=${encodeURIComponent(token)}&name=${encodeURIComponent(name)}&systemName=${encodeURIComponent(systemName)}`;

    if (restaurantId) {
      url += `&restaurantId=${encodeURIComponent(restaurantId)}`;
    }

    if (areaId) {
      url += `&areaId=${encodeURIComponent(areaId)}`;
    }

    if (page !== undefined && page !== null) {
      url += `&page=${page}`;
    }

    if (pageSize !== undefined && pageSize !== null) {
      url += `&page_size=${pageSize}`;
    }

    const response = await fetch(url, {
      cache: "no-store",
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
        Pragma: "no-cache",
        Expires: "0",
      },
    });

    const data = await response.json();

    const message = data?.message;
    if (
      typeof message === "string" &&
      message.toLowerCase().includes("invalid token")
    ) {
      throw new Error("Invalid token");
    }

    return data.response?.data;
  } catch (error) {
    console.error("Error fetching section:", error);
    throw error;
  }
};
export const useSections = (
  token,
  apiBaseUrl,
  name,
  restaurantId,
  areaId,
  options = {}
) => {
  const { page, pageSize } = options;

  return useQuery({
    queryKey: [
      "SectionList",
      name,
      apiBaseUrl,
      token,
      restaurantId,
      areaId,
      page,
      pageSize,
    ],
    queryFn: () =>
      fetchAllSections(
        token,
        apiBaseUrl,
        name,
        restaurantId,
        areaId,
        systemName,
        page,
        pageSize
      ),
    enabled: !!token && !!name && !!apiBaseUrl,
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
    placeholderData: (previousData) => previousData,
    refetchOnMount: true,
    refetchOnWindowFocus: false,
    retry: false,
    refetchOnReconnect: true,
  });
};


export const fetchSectionsById = async (token, apiBaseUrl, name, idName, id, page, pageSize) => {
  const systemName = Cookies.get("system_name");
  try {
    const cleanApiBaseUrl = apiBaseUrl.replace(/\/[^/]+(?=\/api)/, "");
    const res = await fetch(
      `/api/sections-By-Id?apiBaseUrl=${cleanApiBaseUrl}&token=${token}&name=${name}&idName=${idName}&id=${id}&systemName=${systemName}&page=${page}&page_size=${pageSize}`, {
      cache: "no-store",
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
        Pragma: "no-cache",
        Expires: "0",
      },
    }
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

// export const useSectionsById = (token, apiBaseUrl, name, idName, id) =>
//   useQuery({
//     queryKey: ["SectionListById", name, idName, id],
//     queryFn: () => fetchSectionsById(token, apiBaseUrl, name, idName, id),
//     enabled: !!token && !!name && !!id,
//     cacheTime: 0,
//     staleTime: 0,
//     refetchOnMount: true,
//     refetchOnWindowFocus: false,
//     retry: false,
//     refetchOnReconnect: true,
//   });

export const useSectionsById = (
  token,
  apiBaseUrl,
  name,
  idName,
  id,
  options = {}
) => {
  const { page, pageSize } = options;

  return useQuery({
    queryKey: [
      "SectionListById",
      token,
      apiBaseUrl,
      name,
      idName,
      id,
      page,
      pageSize,
    ],
    queryFn: () =>
      fetchSectionsById(
        token,
        apiBaseUrl,
        name,
        idName,
        id,
        page,
        pageSize
      ),
    enabled: !!token && !!apiBaseUrl && !!name && !!id,
    gcTime: 0,
    staleTime: 0,
    refetchOnMount: true,
    refetchOnWindowFocus: false,
    retry: false,
    refetchOnReconnect: true,
  });
};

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


// export const fetchOneSectionById = async (token, apiBaseUrl, name, id) => {
//   // const systemName = Cookies.get("system_name");
//   try {
//     const cleanApiBaseUrl = apiBaseUrl.replace(/\/[^/]+(?=\/api)/, "");
//     const res = await fetch(
//       `/api/one-Section-By-Id?apiBaseUrl=${cleanApiBaseUrl}&token=${token}&name=${name}&id=${id}&systemName=${systemName}`, {
//       cache: "no-store",
//       headers: {
//         "Cache-Control": "no-store, no-cache, must-revalidate",
//         Pragma: "no-cache",
//         Expires: "0",
//       },
//     }
//     );

//     const data = await res.json();

//     if (typeof data?.message === "string" && data.message.toLowerCase().includes("invalid token")) {
//       throw new Error("Invalid token");
//     }

//     return data.response?.data;
//   } catch (error) {
//     console.error("Error fetching one section by id:", error);
//     throw error;
//   }
// };
export const fetchOneSectionById = async (token, apiBaseUrl, name, id) => {
  try {
    const cleanApiBaseUrl = apiBaseUrl.replace(/\/[^/]+(?=\/api)/, "");

    const res = await fetch(
      `/api/one-Section-By-Id?apiBaseUrl=${cleanApiBaseUrl}&token=${token}&name=${name}&id=${id}&systemName=${systemName}`, {
      cache: "no-store",
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
        Pragma: "no-cache",
        Expires: "0",
      },
    }
    );
    const data = await res.json();

    const msg =
      (typeof data?.message === "string" && data.message) ||
      (typeof data?.messages === "string" && data.messages) ||
      (Array.isArray(data) ? "" : "");

    if (typeof msg === "string" && msg.toLowerCase().includes("invalid token")) {
      throw new Error("Invalid token");
    }

    if (Array.isArray(data)) return data;

    if (data?.response?.data !== undefined) return data.response.data;

    if (data?.data !== undefined) return data.data;

    return null;
  } catch (error) {
    console.error("Error fetching one section by id:", error);
    throw error;
  }
};

// export const useOneSectionById = (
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
    refetchOnReconnect: true,
  });


export const createResource = async (token, apiBaseUrl, resource, body) => {
  try {
    const cleanApiBaseUrl = apiBaseUrl.replace(/\/[^/]+(?=\/api)/, "");
    const res = await axios.post(
      `/api/create/${resource}?api_token=${token}&apiBaseUrl=${cleanApiBaseUrl}&systemName=${systemName}`,
      body
    );

    return res;
  } catch (error) {
    console.error("Error fetching Cards:", error);
    throw error;
  }
};
export const updateResource = async (token, apiBaseUrl, resource, id, body) => {
  try {
    const cleanApiBaseUrl = apiBaseUrl.replace(/\/[^/]+(?=\/api)/, "");
    const res = await axios.put(
      `/api/update/${resource}/${id}?api_token=${token}&apiBaseUrl=${cleanApiBaseUrl}&systemName=${systemName}`,
      body
    );

    return res;
  } catch (error) {
    console.error("Error fetching Cards:", error);
    throw error;
  }
};

export const updateResourceWithoutId = async (token, apiBaseUrl, resource, body) => {
  try {
    const cleanApiBaseUrl = apiBaseUrl.replace(/\/[^/]+(?=\/api)/, "");
    const res = await axios.put(
      `/api/update-without-id/${resource}?api_token=${token}&apiBaseUrl=${cleanApiBaseUrl}&systemName=${systemName}`,
      body
    );

    return res;
  } catch (error) {
    console.error("Error fetching Cards:", error);
    throw error;
  }
};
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

