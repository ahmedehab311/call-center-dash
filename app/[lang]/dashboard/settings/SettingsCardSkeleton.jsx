import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "./SkeletonLine";

export function SettingsCardSkeleton({ cols = 3, fieldsCount = 6, withSwitches = true, switchesCount = 4 }) {
  const colsClass =
    cols === 2
      ? "lg:grid-cols-2"
      : cols === 4
      ? "lg:grid-cols-4"
      : cols === 5
      ? "lg:grid-cols-5"
      : "lg:grid-cols-3";

  return (
    <Card className="w-full">
      {/* Header */}
      <CardHeader className="flex flex-row items-center justify-between gap-3">
        <Skeleton className="h-4 w-40" /> {/* title */}
        <Skeleton className="h-8 w-8" /> {/* edit button */}
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Inputs block */}
        <div className={`grid grid-cols-1 md:grid-cols-2 ${colsClass} gap-4`}>
          {Array.from({ length: fieldsCount }).map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-3 w-24" /> {/* label */}
              <Skeleton className="h-10 w-full" /> {/* input */}
            </div>
          ))}
        </div>

        {/* Switches block (زي البلاطة بتاعتك) */}
        {withSwitches ? (
          <div className={`grid grid-cols-1 md:grid-cols-2 ${colsClass} gap-4`}>
            {Array.from({ length: switchesCount }).map((_, i) => (
              <div key={i} className="rounded-md bg-muted/10 px-3 py-3 flex items-center justify-between gap-5">
                <Skeleton className="h-3 w-28" /> {/* label */}
                <Skeleton className="h-5 w-10 rounded-full" /> {/* switch */}
              </div>
            ))}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}