import { useQuery } from "@tanstack/react-query";
import { fetchBranchesWithoutRestaurant } from "@/app/[lang]/dashboard/[orderType]/apICallCenter/ApisCallCenter";
import { useSubdomin } from "@/provider/SubdomainContext";
import { useAuth } from "@/provider/TokenContext";
// import { fetchAllBranches } from "../restaurantManagement";


// export function useBranchesFetch(
//   token,
//   apiBaseUrl,
//   restaurantId,
//   areaId,
//   systemName
// ) {
//   const query = useQuery({
//     queryKey: [
//       "BranchesList",
//       restaurantId,
//       areaId,
//       apiBaseUrl,
//       token,
//       systemName,
//     ],
//     queryFn: () =>
//       fetchAllBranches(token, apiBaseUrl, restaurantId, areaId, systemName),
//     enabled: !!token && !!apiBaseUrl && !!restaurantId,
//     cacheTime: 0,
//     staleTime: 0,
//     refetchOnMount: true,
//     refetchOnWindowFocus: false,
//     retry: false,
//     refetchOnReconnect: true,
//   });

//   const rawAreas = Array.isArray(query.data) ? query.data : [];

//   const branchesMap = new Map();

//   rawAreas.forEach((area) => {
//     const branches = Array.isArray(area?.branches) ? area.branches : [];

//     branches.forEach((branch) => {
//       if (!branch?.id) return;

//       if (!branchesMap.has(branch.id)) {
//         branchesMap.set(branch.id, branch);
//       }
//     });
//   });

//   const branches = Array.from(branchesMap.values());

//   const branchOptions = branches.map((b) => ({
//     value: b.id,
//     label: b.name_en || b.name_ar || b.name || `Branch #${b.id}`,
//   }));

//   return {
//     branches,
//     branchOptions,
//     ...query,
//   };
// }
// export const fetchAllBranches = async (token, apiBaseUrl, name) => {
//   try {
//     const cleanApiBaseUrl = apiBaseUrl.replace(/\/[^/]+(?=\/api)/, "");
//     const response = await fetch(
//       `/api/branches?apiBaseUrl=${cleanApiBaseUrl}&token=${token}&name=${name}&systemName=${systemName}`, {
//       cache: "no-store",
//       headers: {
//         "Cache-Control": "no-store, no-cache, must-revalidate",
//         Pragma: "no-cache",
//         Expires: "0",
//       },
//     }
//     )
//     const data = await response.json();
//     console.log("branches", branches);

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

// export const fetchAllBranches = async (
//   token,
//   apiBaseUrl,
//   restaurantId,
//   areaId,
//   systemName
// ) => {
//   try {
//     const cleanApiBaseUrl = apiBaseUrl.replace(/\/[^/]+(?=\/api)/, "");

//     const params = new URLSearchParams({
//       apiBaseUrl: cleanApiBaseUrl,
//       token,
//       systemName: systemName || "",
//     });

//     if (restaurantId) {
//       params.append("restaurantId", restaurantId);
//     }

//     if (areaId) {
//       params.append("areaId", areaId);
//     }

//     const response = await fetch(`/api/branches?apiBaseUrl=${cleanApiBaseUrl}&token=${token}&name=${name}&areaId=${areaId}&restaurantId=${restaurantId}&systemName=${systemName}`, {
//       cache: "no-store",
//       headers: {
//         "Cache-Control": "no-store, no-cache, must-revalidate",
//         Pragma: "no-cache",
//         Expires: "0",
//       },
//     });

//     const data = await response.json();
//     console.log("branches response", data);

//     const message = data?.message;
//     if (
//       typeof message === "string" &&
//       message.toLowerCase().includes("invalid token")
//     ) {
//       throw new Error("Invalid token");
//     }

//     const payload = data?.response?.data;

//     if (payload && typeof payload === "object" && payload.data !== undefined) {
//       return payload.data;
//     }

//     return Array.isArray(payload) ? payload : [];
//   } catch (error) {
//     console.error("Error fetching branches:", error);
//     throw error;
//   }
// };
// // export const useBranches = (token, apiBaseUrl, name) =>
// //   useQuery({
// //     queryKey: ["BranchList", name, apiBaseUrl, token],
// //     queryFn: () => fetchAllBranches(token, apiBaseUrl, name),
// //     enabled: !!token && !!name && !!apiBaseUrl,
// //     cacheTime: 0,
// //     staleTime: 0,
// //     refetchOnMount: true,
// //     refetchOnWindowFocus: false,
// //     retry: false,
// //     refetchOnReconnect: true,
// //   });

// export function useBranches(
//   token,
//   apiBaseUrl,
//   restaurantId,
//   areaId,
//   systemName
// ) {
//   const query = useQuery({
//     queryKey: [
//       "BranchList",
//       restaurantId,
//       areaId,
//       apiBaseUrl,
//       token,
//       systemName,
//     ],
//     queryFn: () =>
//       fetchAllBranches(token, apiBaseUrl, restaurantId, areaId, systemName),
//     enabled: !!token && !!apiBaseUrl && !!restaurantId,
//     cacheTime: 0,
//     staleTime: 0,
//     refetchOnMount: true,
//     refetchOnWindowFocus: false,
//     retry: false,
//     refetchOnReconnect: true,
//   });

//   const rawAreas = Array.isArray(query.data) ? query.data : [];

//   const branchesMap = new Map();

//   rawAreas.forEach((area) => {
//     const areaBranches = Array.isArray(area?.branches) ? area.branches : [];

//     areaBranches.forEach((branch) => {
//       if (!branch?.id) return;
//       if (!branchesMap.has(branch.id)) {
//         branchesMap.set(branch.id, branch);
//       }
//     });
//   });

//   const branches = Array.from(branchesMap.values());

//   const branchOptions = branches.map((branch) => ({
//     value: branch.id,
//     label: branch.name_en || branch.name_ar || branch.name || `Branch #${branch.id}`,
//   }));

//   return {
//     branches,
//     branchOptions,
//     ...query,
//   };
// }
export const fetchAllSections = async (
  token,
  apiBaseUrl,
  name,
  restaurantId,
  areaId,
  systemName
) => {
  try {
    const cleanApiBaseUrl = apiBaseUrl.replace(/\/[^/]+(?=\/api)/, "");
    const response = await fetch(
      `/api/branches?apiBaseUrl=${cleanApiBaseUrl}&token=${token}&name=${name}&restaurantId=${restaurantId}&areaId=${areaId}&systemName=${systemName}`,
      {
        cache: "no-store",
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
          Pragma: "no-cache",
          Expires: "0",
        },
      }
    );
    const data = await response.json();

    const message = data?.message;
    if (
      typeof message === "string" &&
      message.toLowerCase().includes("invalid token")
    ) {
      throw new Error("Invalid token");
    }

    const payload = data.response?.data;
    if (payload && typeof payload === "object" && payload.data !== undefined) {
      return payload.data;
    }

    return payload;
  } catch (error) {
    console.error("Error fetching section:", error);
    throw error;
  }
};

export const useBranches = (
  token,
  apiBaseUrl,
  name,
  restaurantId,
  areaId,
  systemName
) =>
  useQuery({
    queryKey: [
      "SectionList",
      name,
      apiBaseUrl,
      token,
      restaurantId,
      areaId,
      systemName,
    ],
    queryFn: () =>
      fetchAllSections(
        token,
        apiBaseUrl,
        name,
        restaurantId,
        areaId,
        systemName
      ),
    enabled:
      !!token &&
      !!name &&
      !!apiBaseUrl &&
      !!restaurantId &&
      !!areaId &&
      !!systemName,
    cacheTime: 0,
    staleTime: 0,
    refetchOnMount: true,
    refetchOnWindowFocus: false,
    retry: false,
    refetchOnReconnect: true,
  });