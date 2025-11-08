import DashboardPageView from "./DashboardPageView";
import { TranslationProvider } from "@/provider/TranslationProvider";
const Dashboard = async ({ params: { lang } }) => {
  // useEffect(() => {
  //   Cookies.remove("token");
  //   Cookies.remove("user");
  //   localStorage.removeItem("user");
  //   localStorage.removeItem("language");
  // }, [])
  return (
    <TranslationProvider locale={lang}>
      <DashboardPageView />
    </TranslationProvider>
  );
};

export default Dashboard;
