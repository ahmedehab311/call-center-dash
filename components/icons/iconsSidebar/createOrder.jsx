import OrderIcon from "./order-placed-purchased-icon.svg?react"; 
import { useTheme } from "next-themes";

const CreateOrder = () => {
  const { theme } = useTheme();
  const iconColor = theme === "dark" ? "#fff" : "#243853";

  return <OrderIcon fill={iconColor} width={21} height={21} />;
};

export default CreateOrder;

