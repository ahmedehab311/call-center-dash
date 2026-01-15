// import { cn } from "@/lib/utils";

// export function CustomDatePickers({ filters, handleFilterChange, theme, color }) {
//     const muiTheme = createTheme({
//         palette: {
//             mode: theme === "dark" ? "dark" : "light",
//             primary: { main: color }
//         },
//     });
//     const pickerStyles = (theme) => ({
//         '& .MuiPickersSectionList-root': {
//             fontSize: '15px',
//         },
//         '& .MuiOutlinedInput-input': {
//             color: theme.palette.text.primary,
//             fontSize: "10px",
//         },
//         '& .MuiInputBase-input::placeholder': {
//             fontSize: "4px",
//             color: theme.palette.text.secondary,
//             opacity: 0.7,
//         },
//         '& .MuiOutlinedInput-notchedOutline': {
//             borderColor: theme.palette.divider,
//         },
//         ...(theme.palette.mode === 'dark' && {
//             '& .MuiOutlinedInput-input': {
//                 color: '#ffffff',
//                 fontSize: "10px",
//             },
//             '& .MuiInputBase-input::placeholder': {
//                 color: 'rgba(255, 255, 255, 0.7)',
//                 fontSize: "4px",
//             },
//             '& .MuiOutlinedInput-notchedOutline': {
//                 borderColor: 'rgba(255, 255, 255, 0.5)',
//             },
//             '&:hover .MuiOutlinedInput-notchedOutline': {
//                 borderColor: 'rgba(255, 255, 255, 0.8)',
//             },
//             '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
//                 borderColor: '#ff9800',
//             },
//         }),
//         ...(theme.palette.mode === 'light' && {
//             '& .MuiOutlinedInput-input': {
//                 color: '#000000',
//                 fontSize: "10px",
//             },
//             '& .MuiInputBase-input::placeholder': {
//                 color: 'rgba(0, 0, 0, 0.7)',
//                 fontSize: "4px",
//             },
//             '& .MuiOutlinedInput-notchedOutline': {
//                 borderColor: 'rgba(0, 0, 0, 0.23)',
//             },
//             className: cn(

//                 "text-[#000] dark:text-[#fff] placeholder:text-[#000] dark:placeholder:text-[#fff]  px-0"
//             )
//         }),
//     });
//     return (
//         <ThemeProvider theme={muiTheme}>
//             <LocalizationProvider dateAdapter={AdapterDayjs}>
//                 <div className="flex items-center gap-2">
//                     <DateTimePicker
//                         label="From"
//                         value={filters.customStartDate}
//                         onChange={(val) => handleFilterChange("customStartDate", val)}
//                         slotProps={{ textField: { size: "small", sx: pickerStyles } }}
//                     />
//                     <span className="text-muted-foreground font-bold">to</span>
//                     <DateTimePicker
//                         label="To"
//                         value={filters.customEndDate}
//                         onChange={(val) => handleFilterChange("customEndDate", val)}
//                         slotProps={{ textField: { size: "small", sx: pickerStyles } }}
//                     />
//                 </div>
//             </LocalizationProvider>
//         </ThemeProvider>
//     );
// }
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { LocalizationProvider, DateTimePicker } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { renderTimeViewClock } from '@mui/x-date-pickers/timeViewRenderers';
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
export function CustomDatePickers({ filters, handleFilterChange, theme, color, onApply }) {

    const muiTheme = createTheme({
        palette: {
            mode: theme === "dark" ? "dark" : "light",
            primary: { main: color }
        },
    });

    const getSx = (theme) => ({
        '& .MuiPickersSectionList-root': {
            fontSize: '15px',
        },
        '& .MuiOutlinedInput-input': {
            color: theme.palette.text.primary,
            fontSize: "10px",
        },
        '& .MuiInputBase-input::placeholder': {
            fontSize: "4px",
            color: theme.palette.text.secondary,
            opacity: 0.7,
        },
        '& .MuiOutlinedInput-notchedOutline': {
            borderColor: theme.palette.divider,
        },
        ...(theme.palette.mode === 'dark' && {
            '& .MuiOutlinedInput-input': {
                color: '#ffffff',
                fontSize: "10px",
            },
            '& .MuiInputBase-input::placeholder': {
                color: 'rgba(255, 255, 255, 0.7)',
                fontSize: "4px",
            },
            '& .MuiOutlinedInput-notchedOutline': {
                borderColor: 'rgba(255, 255, 255, 0.5)',
            },
            '&:hover .MuiOutlinedInput-notchedOutline': {
                borderColor: 'rgba(255, 255, 255, 0.8)',
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                borderColor: '#ff9800',
            },
        }),
        ...(theme.palette.mode === 'light' && {
            '& .MuiOutlinedInput-input': {
                color: '#000000',
                fontSize: "10px",
            },
            '& .MuiInputBase-input::placeholder': {
                color: 'rgba(0, 0, 0, 0.7)',
                fontSize: "4px",
            },
            '& .MuiOutlinedInput-notchedOutline': {
                borderColor: 'rgba(0, 0, 0, 0.23)',
            },
            className: cn(

                "text-[#000] dark:text-[#fff] placeholder:text-[#000] dark:placeholder:text-[#fff]  px-0"
            )
        }),
    });

    return (
        <ThemeProvider theme={muiTheme}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
                <div className="flex flex-wrap items-center gap-3 p-3 bg-muted/10 rounded-lg border border-dashed border-muted-foreground/20 animate-in slide-in-from-top-1">

                    <div className="flex items-center gap-2">
                        <DateTimePicker
                            label="FROM"
                            value={filters.customStartDate || null}
                            onChange={(val) => handleFilterChange("customStartDate", val)}
                            viewRenderers={{
                                hours: renderTimeViewClock,
                                minutes: renderTimeViewClock,
                                seconds: renderTimeViewClock,
                            }}
                            slotProps={{
                                textField: { size: "small", sx: getSx },
                                popper: { sx: { zIndex: 9999 } }
                            }}
                        />
                        <span className="text-muted-foreground font-bold">→</span>
                        <DateTimePicker
                            label="To"
                            value={filters.customEndDate || null}
                            onChange={(val) => handleFilterChange("customEndDate", val)}
                            viewRenderers={{
                                hours: renderTimeViewClock,
                                minutes: renderTimeViewClock,
                            }}
                            slotProps={{
                                textField: { size: "small", sx: getSx },
                                popper: { sx: { zIndex: 9999 } }
                            }}
                        />
                    </div>

                    {/* زرار الـ Apply الذي طلبته */}
                    <Button
                        onClick={onApply}
                        style={{ backgroundColor: color }}
                    // className="px-4 py-2  rounded-md text-xs font-bold hover:brightness-110 transition-all ml-auto shadow-sm active:scale-95"
                    >
                        Apply Filter
                    </Button>
                </div>
            </LocalizationProvider>
        </ThemeProvider>
    );
}