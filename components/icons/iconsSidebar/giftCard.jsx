import { useTheme } from "next-themes";

const GiftCardIcon = () => {
  const { theme } = useTheme();
  const iconColor = theme === "dark" ? "#fff" : "#243853";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      height="18"
      width="18"
      viewBox="0 0 576 512"
    >
      <path
        fill={iconColor}
        d="M528 64H448c0-35.3-28.7-64-64-64-23.6 
        0-44.1 12.9-55.1 32H247.1C236.1 12.9 
        215.6 0 192 0 156.7 0 128 28.7 
        128 64H48C21.5 64 0 85.5 0 112v64H576V112c0-26.5-21.5-48-48-48zM0 
        448c0 26.5 21.5 48 48 
        48H528c26.5 0 48-21.5 
        48-48V224H0V448z"
      />
    </svg>
  );
};

export default GiftCardIcon
