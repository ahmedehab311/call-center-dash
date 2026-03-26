// import React from "react";
// import { useOneSectionById } from "@/app/[lang]/dashboard/sections/apisSection";
// export default function AgentNameByUserId({ token, apiBaseUrl, userId }) {
//   const {
//     data: agentName,
//     isLoading,
//     error,
//   } = useOneSectionById(token, apiBaseUrl, "agent-name", userId);

//   if (!userId) return <span>-</span>;
//   if (isLoading) return <span>Loading...</span>;
//   if (error) return <span>{userId}</span>;

//   const name =
//     agentName?.name || ""

//   return <span>{name}</span>;
// }
import React from "react";
import { useOneSectionById } from "@/app/[lang]/dashboard/sections/apisSection";

export default function AgentNameByUserId({
  token,
  apiBaseUrl,
  userId,
  onLoadingChange,
  onLoaded,
  onError,
}) {
  const {
    data: agentName,
    isLoading,
    error,
  } = useOneSectionById(token, apiBaseUrl, "agent-name", userId);

  React.useEffect(() => {
    onLoadingChange?.(!!isLoading);
  }, [isLoading, onLoadingChange]);

  React.useEffect(() => {
    if (error) {
      onError?.(error);
    }
  }, [error, onError]);

  React.useEffect(() => {
    const name =
      agentName?.name ||
      "";

    if (name) {
      onLoaded?.(name);
    }
  }, [agentName, onLoaded]);

  return null;
}