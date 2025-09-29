import { useTheme } from "next-themes";

const MenuIcon = () => {
  const { theme } = useTheme();
  const iconColor = theme === "dark" ? "#fff" : "#243853";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      height="18"
      width="18"
      viewBox="0 0 448 512"
    >
      <path
        fill={iconColor}
        d="M0 64C0 28.7 28.7 0 64 0H384c35.3 
        0 64 28.7 64 64V448c0 35.3-28.7 64-64 
        64H64c-35.3 0-64-28.7-64-64V64zm96 
        72c-13.3 0-24 10.7-24 24s10.7 24 
        24 24h256c13.3 0 24-10.7 24-24s-10.7-24-24-24H96zm0 
        96c-13.3 0-24 10.7-24 24s10.7 24 
        24 24h256c13.3 0 24-10.7 
        24-24s-10.7-24-24-24H96zm0 
        96c-13.3 0-24 10.7-24 24s10.7 
        24 24 24h160c13.3 0 24-10.7 
        24-24s-10.7-24-24-24H96z"
      />
    </svg>
  );
};

export default MenuIcon;
