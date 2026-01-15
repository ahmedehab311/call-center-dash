import Select from "react-select";
import { cn, selectStyles } from "@/lib/utils";
import { dateRangeOptions } from "./dataFile";
import { CustomDatePickers } from "./CustomDatePickers";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
function SelectRange({ handleFilterChange, filters, theme, color }) {

    return (
        <>
            <div className="w-[300]">
                <Select
                    isClearable
                    value={filters.dateRange}
                    onChange={(val) => handleFilterChange("dateRange", val)}
                    placeholder="Date Range"
                    options={dateRangeOptions}
                    styles={selectStyles(theme, color)}
                />
            </div>

   {filters.dateRange?.value === "custom" && (
                <Popover defaultOpen={true}>
                    <PopoverTrigger asChild>
                        <div className="w-0 h-0 opacity-0" />
                    </PopoverTrigger>

                    <PopoverContent
                        side="right"           // يظهر على اليمين
                        align="start"          // يبدأ محاذاته مع أعلى السيلكت
                        sideOffset={20}        // يبعد عن السيلكت 20px لجهة اليمين
                        alignOffset={30}       // يزيله للأسفل 10px (هذا ما طلبته)
                        onInteractOutside={(e) => e.preventDefault()} // اختيار التاريخ لا يغلق الديالوج
                        className={cn(
                            "w-auto p-0 border-none shadow-2xl z-[9999]",
                            // أنيميشن مخصص: دخول من اليمين مع شفافية
                            "data-[side=right]:animate-in data-[side=right]:slide-in-from-left-4 data-[side=right]:fade-in duration-500"
                        )}
                    >
                        <CustomDatePickers
                            filters={filters}
                            handleFilterChange={handleFilterChange}
                            theme={theme}
                            color={color}
                            onApply={() => console.log("Done")}
                        />
                    </PopoverContent>
                </Popover>
            )}
            {/* {filters.dateRange?.value === "custom" && (
                <div className="flex flex-wrap items-center gap-3 p-2 border rounded-md bg-muted/10 animate-in slide-in-from-left-2 duration-300">
                    <CustomDatePickers
                        filters={filters}
                        handleFilterChange={handleFilterChange}
                        theme={theme}
                        color={color}
                        onApply={() => {

                            console.log("Applying range filter...");
                        }} />
                </div>
            )} */}
        </>
    )
}

export default SelectRange

{/* {filters.dateRange?.value === "custom" && (
                <div className="flex flex-wrap items-center gap-3 p-2 border rounded-md bg-muted/10 animate-in slide-in-from-left-2 duration-300">
                    <CustomDatePickers
                        filters={filters}
                        handleFilterChange={handleFilterChange}
                        theme={theme}
                        color={color}
                        onApply={() => {

                            console.log("Applying range filter...");
                        }} />
                </div>
            )} */}
{/* {filters.dateRange?.value === "custom" && (
                <Popover defaultOpen={true}>
                    <PopoverTrigger asChild>
                        <div className="w-0 h-0 opacity-0" />
                    </PopoverTrigger>

                    <PopoverContent
                        side="right"           // يظهر على اليمين
                        align="start"          // يبدأ محاذاته مع أعلى السيلكت
                        sideOffset={20}        // يبعد عن السيلكت 20px لجهة اليمين
                        alignOffset={30}       // يزيله للأسفل 10px (هذا ما طلبته)
                        onInteractOutside={(e) => e.preventDefault()} // اختيار التاريخ لا يغلق الديالوج
                        className={cn(
                            "w-auto p-0 border-none shadow-2xl z-[9999]",
                            // أنيميشن مخصص: دخول من اليمين مع شفافية
                            "data-[side=right]:animate-in data-[side=right]:slide-in-from-left-4 data-[side=right]:fade-in duration-500"
                        )}
                    >
                        <CustomDatePickers
                            filters={filters}
                            handleFilterChange={handleFilterChange}
                            theme={theme}
                            color={color}
                            onApply={() => console.log("Done")}
                        />
                    </PopoverContent>
                </Popover>
            )} */}