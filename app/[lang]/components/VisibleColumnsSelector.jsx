import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuCheckboxItem,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Columns3, ChevronDown } from "lucide-react";

export default function VisibleColumnsSelector({
    visibleColumns,
    setVisibleColumns,
    excluded = ["id"], 
    isLoading
}) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild >
                <Button variant="outline" size="sm" disabled={isLoading}>
                    <Columns3 className="mr-2 h-4 w-4" />
                    <ChevronDown className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end">
                {Object.keys(visibleColumns)
                    .filter((colKey) => !excluded.includes(colKey))
                    .map((colKey) => (
                        <DropdownMenuCheckboxItem
                            key={colKey}
                            className="capitalize"
                            checked={visibleColumns[colKey]}
                            onSelect={(e) => e.preventDefault()}
                            onCheckedChange={(value) =>
                                setVisibleColumns((prev) => ({ ...prev, [colKey]: value }))
                            }
                        >
                            {colKey.replace("_", " ")}
                        </DropdownMenuCheckboxItem>
                    ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
