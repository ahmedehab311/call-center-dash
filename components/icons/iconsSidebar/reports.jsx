import { useTheme } from "next-themes";

const ReportsIcon = () => {
  const { theme } = useTheme();
  const iconColor = theme === "dark" ? "#fff" : "#243853";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      height="18"
      width="18"
      viewBox="0 0 512 512"
    >
      {/* Axis */}
      <path
        fill={iconColor}
        d="M96 448c-17.7 0-32-14.3-32-32V96c0-17.7 14.3-32 32-32s32 14.3 32 32v288h304c17.7 0 32 14.3 32 32s-14.3 32-32 32H96z"
      />
      {/* Bars */}
      <path
        fill={iconColor}
        d="M176 384V272c0-17.7 14.3-32 32-32s32 14.3 32 32v112c0 17.7-14.3 32-32 32s-32-14.3-32-32z"
      />
      <path
        fill={iconColor}
        d="M272 384V176c0-17.7 14.3-32 32-32s32 14.3 32 32v208c0 17.7-14.3 32-32 32s-32-14.3-32-32z"
      />
      <path
        fill={iconColor}
        d="M368 384V224c0-17.7 14.3-32 32-32s32 14.3 32 32v160c0 17.7-14.3 32-32 32s-32-14.3-32-32z"
      />
    </svg>
  );
};

export default ReportsIcon;