import { createContext, useContext, useState, useEffect } from "react";
import { BASE_URL, getSubdomain } from "@/api/BaseUrl";
const subdomainContext = createContext();
export const useSubdomin = () => useContext(subdomainContext);

export const SubdominProvider = ({ children }) => {
  const [subdomain, setSubdomin] = useState(null);
  const [apiBaseUrl, setApiBaseUrl] = useState("");


  useEffect(() => {
    const host = window.location.hostname;
    const subdomain = host?.split(".")[0];
    setSubdomin(subdomain);
  }, []);

  //  ======  test version

  // useEffect(() => {
  //   // get domin
  //   setSubdomin("nst-new");
  // }, []);

  // useEffect(() => {
  //   if (subdomain) {
  //     let cleanedBaseUrl = "http://staging.myres.me";
  //     setApiBaseUrl(`${cleanedBaseUrl}/api`);
  //   }
  // }, [subdomain]);

  //   ======   live version

  // useEffect(() => {
  //   // get domin
  //   const detectedSubdomain = getSubdomain();
  //   setSubdomin(detectedSubdomain);
  // }, []);


  // useEffect(() => {
  //   if (subdomain) {
  //     const baseUrl = BASE_URL();
  //     let cleanedBaseUrl = baseUrl?.replace(/\/api\/?$/, "");
  //     setApiBaseUrl(`${cleanedBaseUrl}/${subdomain}/api`);
  //   }
  // }, [subdomain]);


useEffect(() => {
  const env = process.env.NEXT_PUBLIC_ENV || "live";
  const host = window.location.hostname;
  const detectedSubdomain = getSubdomain();

  // console.log("ENVIRONMENT:", env);
  // console.log("Host:", host);

  switch (env) {
    case "live": {
    
      const subdomain = detectedSubdomain || host?.split(".")[0];
      setSubdomin(subdomain);

      if (subdomain) {
        const baseUrl = BASE_URL();
        let cleanedBaseUrl = baseUrl?.replace(/\/api\/?$/, "");
        setApiBaseUrl(`${cleanedBaseUrl}/${subdomain}/api`);
      }
      break;
    }

    case "test": {
      const subdomain = "nst-new";
      setSubdomin(subdomain);
      const cleanedBaseUrl = "http://staging.myres.me";
      setApiBaseUrl(`${cleanedBaseUrl}/api`);
      break;
    }

    default: {
      console.warn(`⚠️ Unknown ENVIRONMENT: ${env}, using live config`);
      const subdomain = detectedSubdomain || host?.split(".")[0];
      setSubdomin(subdomain);
      const baseUrl = BASE_URL();
      let cleanedBaseUrl = baseUrl?.replace(/\/api\/?$/, "");
      setApiBaseUrl(`${cleanedBaseUrl}/${subdomain}/api`);
      break;
    }
  }
}, []); 


  return (
    <subdomainContext.Provider value={{ subdomain, apiBaseUrl }}>
      {children}
    </subdomainContext.Provider>
  );
};
