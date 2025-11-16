  import { useTheme } from "next-themes";

  const ComplaintIcon = () => {
    const { theme } = useTheme();
    const iconColor = theme === "dark" ? "#fff" : "#243853";

    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        height="18"
        width="18"
        viewBox="0 0 384 512"
      >
        <path
          fill={iconColor}
          d="M256 0H64C28.7 0 0 28.7 0 64V448c0 35.3 
          28.7 64 64 64H320c35.3 0 64-28.7 64-64V128L256 0zM240 
          32l96 96H256c-8.8 0-16-7.2-16-16V32zM192 400c-13.3 
          0-24-10.7-24-24s10.7-24 24-24s24 
          10.7 24 24s-10.7 24-24 24zm24-112c0 
          13.3-10.7 24-24 24s-24-10.7-24-24V184c0-13.3 
          10.7-24 24-24s24 10.7 24 24V288z"
        />
      </svg>
    );
  };

  export default ComplaintIcon;
