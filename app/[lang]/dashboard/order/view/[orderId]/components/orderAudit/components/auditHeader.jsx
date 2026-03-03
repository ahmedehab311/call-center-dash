import { CardHeader } from "@/components/ui/card";
function AuditHeader({orderAudit,logs,formatDate}) {
     const lastUpdated =
    logs.length > 0
      ? formatDate(
          logs[logs.length - 1]?.created_at || logs[logs.length - 1]?.updated_at
        )
      : "-";
  return (
    <>    
     {orderAudit && (
        <CardHeader className="text-sm py-2 px-4">
   <span className="flex justify-between items-center">
  {logs.length} {logs.length === 1 ? "Action" : "Actions"}
  <span className="text-xs ml-2">
        Last Updated: {lastUpdated}
      </span>
     </span>
    </CardHeader>
            )}
            </>
  )
}

export default AuditHeader