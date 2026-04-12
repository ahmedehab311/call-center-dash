export const BASE_URL = process.env.NEXT_PUBLIC_API_BASE;
export const getSubdomain = () => {
  if (typeof window === "undefined") return "";
  const host = window.location.hostname;
  const parts = host.split(".");

  if (host === "localhost") return "carlos-delivery";
  return parts.length > 2 ? parts[0] : "";
};

// carlos-delivery
// happyjoes-test
// jwmarriott        ['giftCards']
// demo              ['callcenter','giftCards']
// valencia          ['callcenter','giftCards'] 