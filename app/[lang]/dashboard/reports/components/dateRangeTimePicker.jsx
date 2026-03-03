import React, { useMemo } from "react";
import dayjs from "dayjs";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { renderTimeViewClock } from "@mui/x-date-pickers/timeViewRenderers";
import TextField from "@mui/material/TextField";

// props:
// value: { dateFrom: string|"" , dateTo: string|"" }
// onChange: (next) => void
export default function DateRangeTimePicker({ theme = "dark", value, onChange }) {
  const muiTheme = useMemo(
    () =>
      createTheme({
        palette: { mode: theme === "dark" ? "dark" : "light" },
      }),
    [theme]
  );

  const fromValue = value?.dateFrom ? dayjs(value.dateFrom) : null;
  const toValue = value?.dateTo ? dayjs(value.dateTo) : null;

  const commonTextFieldSx = (theme) => ({
    "& .MuiPickersSectionList-root": { fontSize: "15px" },
    "& .MuiOutlinedInput-input": { color: theme.palette.text.primary },
    "& .MuiInputBase-input::placeholder": {
      color: theme.palette.text.secondary,
      opacity: 0.7,
    },
    "& .MuiOutlinedInput-notchedOutline": { borderColor: theme.palette.divider },
    ...(theme.palette.mode === "dark" && {
      "& .MuiOutlinedInput-input": { color: "#ffffff" },
      "& .MuiInputBase-input::placeholder": { color: "rgba(255,255,255,0.7)" },
      "& .MuiOutlinedInput-notchedOutline": {
        borderColor: "rgba(255,255,255,0.5)",
      },
      "&:hover .MuiOutlinedInput-notchedOutline": {
        borderColor: "rgba(255,255,255,0.8)",
      },
      "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#ff9800" },
    }),
    ...(theme.palette.mode === "light" && {
      "& .MuiOutlinedInput-input": { color: "#000000" },
      "& .MuiInputBase-input::placeholder": { color: "rgba(0,0,0,0.7)" },
      "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(0,0,0,0.23)" },
    }),
  });

  const handleFromChange = (val) => {
    const nextFrom = val ? val.format("YYYY-MM-DD HH:mm:ss") : "";
    // optional: لو from بعد to امسح to
    let nextTo = value?.dateTo || "";
    if (nextFrom && nextTo && dayjs(nextFrom).isAfter(dayjs(nextTo))) {
      nextTo = "";
    }
    onChange?.({ dateFrom: nextFrom, dateTo: nextTo });
  };

  const handleToChange = (val) => {
    const nextTo = val ? val.format("YYYY-MM-DD HH:mm:ss") : "";
    onChange?.({ dateFrom: value?.dateFrom || "", dateTo: nextTo });
  };

  return (
    <ThemeProvider theme={muiTheme}>
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <DateTimePicker
            label="From"
            value={fromValue}
            onChange={handleFromChange}
            viewRenderers={{
              hours: renderTimeViewClock,
              minutes: renderTimeViewClock,
              seconds: renderTimeViewClock,
            }}
            slotProps={{
              textField: {
                variant: "outlined",
                size: "small",
                placeholder: "Start date",
                sx: commonTextFieldSx,
              },
              popper: {
                container: document.body,
                style: { zIndex: 9999, pointerEvents: "auto" },
              },
            }}
          />

          <DateTimePicker
            label="To"
            value={toValue}
            minDateTime={fromValue || undefined} // ✅ يمنع اختيار To قبل From
            onChange={handleToChange}
            viewRenderers={{
              hours: renderTimeViewClock,
              minutes: renderTimeViewClock,
              seconds: renderTimeViewClock,
            }}
            slotProps={{
              textField: {
                variant: "outlined",
                size: "small",
                placeholder: "End date",
                sx: commonTextFieldSx,
              },
              popper: {
                container: document.body,
                style: { zIndex: 9999, pointerEvents: "auto" },
              },
            }}
          />
        </div>
      </LocalizationProvider>
    </ThemeProvider>
  );
}