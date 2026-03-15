    import { Card } from "@/components/ui/card";
import { useMemo } from "react";
import { ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Truck, ShoppingBag, CircleDollarSign, Receipt, Percent, BarChart3 } from "lucide-react";

// export function ReportOrderTypeSplitCard({
//   title = "Order types overview",
//   items = [],
//   getLabel,
//   money,
//   pct,
//   height = 320,
// }) {
//   const normalizedItems = useMemo(() => {
//     return (items || [])
//       .map((item) => ({
//         ...item,
//         label: getLabel ? getLabel(item) : item?.type_name || "Unknown",
//         orders_count: Number(item?.orders_count ?? 0),
//         total_sales: Number(item?.total_sales ?? 0),
//         percentage_of_total: Number(item?.percentage_of_total ?? 0),
//         average_check: Number(item?.average_check ?? 0),
//       }))
//       .sort((a, b) => Number(b?.orders_count ?? 0) - Number(a?.orders_count ?? 0));
//   }, [items, getLabel]);

//   const primary = normalizedItems[0] ?? null;
//   const secondary = normalizedItems[1] ?? null;

//   const chartData = normalizedItems.map((item) => ({
//     name: item.label,
//     value: item.orders_count,
//   }));

//   const COLORS = ["#7c3aed", "#22c55e", "#06b6d4", "#f59e0b", "#ef4444"];

//   const StatLine = ({ label, value }) => (
//     <div className="flex items-center gap-2 text-sm">
//       <span className="text-muted-foreground">— {label}:</span>
//       <span className="font-medium">{value}</span>
//     </div>
//   );

//   const SideBlock = ({ item, align = "left", color }) => {
//     if (!item) return null;

//     return (
//       <div className={`flex flex-col gap-2 ${align === "right" ? "items-start text-left" : "items-end text-right"}`}>
//         <div className="flex items-center gap-2">
//           <span
//             className="inline-block h-3 w-3 rounded-full"
//             style={{ backgroundColor: color }}
//           />
//           <span className="text-lg font-semibold">{item.label}</span>
//         </div>

//         <div className="space-y-1">
//           <StatLine label="Orders" value={item.orders_count.toLocaleString("en-US")} />
//           <StatLine label="Sales" value={money(item.total_sales)} />
//           <StatLine label="% of total" value={pct(item.percentage_of_total)} />
//           <StatLine label="Avg. check" value={money(item.average_check)} />
//         </div>
//       </div>
//     );
//   };

//   return (
//     <Card className="p-2">
//       <div className="mb-3 text-base font-semibold">{title}</div>

//       <div
//         className="grid grid-cols-1 lg:grid-cols-[1fr_320px_1fr] gap-4 items-center"
//         style={{ minHeight: height }}
//       >
//         <SideBlock item={primary} align="left" color={COLORS[0]} />

//         <div className="h-[260px] w-full">
//           <ResponsiveContainer width="100%" height="100%">
//             <PieChart>
//               <Pie
//                 data={chartData}
//                 dataKey="value"
//                 nameKey="name"
//                 innerRadius={70}
//                 outerRadius={105}
//                 paddingAngle={3}
//                 stroke="none"
//               >
//                 {chartData.map((entry, index) => (
//                   <Cell
//                     key={`cell-${index}`}
//                     fill={COLORS[index % COLORS.length]}
//                   />
//                 ))}
//               </Pie>
//             </PieChart>
//           </ResponsiveContainer>
//         </div>

//         <SideBlock item={secondary} align="right" color={COLORS[1]} />
//       </div>
//     </Card>
//   );
// }


export function ReportOrderTypeSplitCard({
  title = "Order types overview",
  items = [],
  getLabel,
  money,
  pct,
  height = 320,
}) {
  const COLORS = ["#7c3aed", "#22c55e", "#06b6d4", "#f59e0b", "#ef4444"];

  const normalizedItems = useMemo(() => {
    return (items || []).map((item) => {
      const label = getLabel ? getLabel(item) : item?.type_name || "Unknown";
      return {
        ...item,
        label,
        orders_count: Number(item?.orders_count ?? 0),
        total_sales: Number(item?.total_sales ?? 0),
        percentage_of_total: Number(item?.percentage_of_total ?? 0),
        average_check: Number(item?.average_check ?? 0),
      };
    });
  }, [items, getLabel]);

  const deliveryItem = useMemo(() => {
    return (
      normalizedItems.find((x) => String(x?.delivery_type ?? "") === "1") ??
      normalizedItems.find((x) => String(x?.label ?? "").toLowerCase().includes("delivery")) ??
      null
    );
  }, [normalizedItems]);

  const pickupItem = useMemo(() => {
    return (
      normalizedItems.find((x) => String(x?.delivery_type ?? "") === "2") ??
      normalizedItems.find((x) => String(x?.label ?? "").toLowerCase().includes("pickup")) ??
      null
    );
  }, [normalizedItems]);

  const finalItems = useMemo(() => {
    return [deliveryItem, pickupItem].filter(Boolean);
  }, [deliveryItem, pickupItem]);

  const chartData = useMemo(() => {
    return finalItems.map((item, index) => ({
      ...item,
      name: item.label,
      value: item.orders_count,
      color: COLORS[index % COLORS.length],
    }));
  }, [finalItems]);

  const getItemColor = (item, fallbackIndex = 0) => {
    if (!item) return COLORS[fallbackIndex];
    const idx = finalItems.findIndex(
      (x) =>
        String(x?.delivery_type ?? "") === String(item?.delivery_type ?? "") &&
        String(x?.label ?? "") === String(item?.label ?? "")
    );
    return COLORS[idx >= 0 ? idx : fallbackIndex];
  };

  const deliveryColor = getItemColor(deliveryItem, 0);
  const pickupColor = getItemColor(pickupItem, 1);

//   const StatLine = ({ icon, label, value, align = "left" }) => (
//     <div
//       className={`flex items-center gap-2 text-sm ${
//         align === "right" ? "justify-end text-right" : "justify-start text-left"
//       }`}
//     >
//       <span className="shrink-0 opacity-80">{icon}</span>
//       <span className="">{label}:</span>
//       <span className="font-medium">{value}</span>
//     </div>
//   );
const StatLine = ({ icon, label, children, align = "left" }) => (
  <div
    className={`flex items-center gap-2 text-sm ${
      align === "right" ? "justify-end text-right" : "justify-start text-left"
    }`}
  >
    <span className="shrink-0 opacity-80">{icon}</span>
    <span className="opacity-80">{label}:</span>
    {children}
  </div>
);
  const PercentBadge = ({ value, color, align = "left" }) => (
    <div className={align === "right" ? "flex justify-end" : "flex justify-start"}>
      <span
        className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold"
        style={{
          backgroundColor: `${color}22`,
          color,
          border: `1px solid ${color}55`,
        }}
      >
        {pct(value)}
      </span>
    </div>
  );

  const ItemHeader = ({ item, color, align = "left" }) => {
    if (!item) return null;

    const isDelivery = String(item?.delivery_type ?? "") === "1";
    const Icon = isDelivery ? Truck : ShoppingBag;

    return (
      <div
        className={`flex flex-col gap-2 ${
          align === "right" ? "items-end text-right" : "items-start text-left"
        }`}
      >
        <div
          className={`flex items-center gap-2 ${
            align === "right" ? "flex-row-reverse" : "flex-row"
          }`}
        >
          <span
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl"
            style={{
              backgroundColor: `${color}22`,
              color,
              border: `1px solid ${color}55`,
            }}
          >
            <Icon size={18} />
          </span>

          <div
            className={`flex items-center gap-2 ${
              align === "right" ? "flex-row-reverse" : "flex-row"
            }`}
          >
            {/* <span
              className="inline-block h-3 w-3 rounded-full"
              style={{ backgroundColor: color }}
            /> */}
            <span className="text-lg font-semibold leading-none">{item.label}</span>
          </div>
        </div>

     
      </div>
    );
  };

  const SideBlock = ({ item, color, align = "left" }) => {
    if (!item) return null;

    return (
      <div
        className={`relative z-10 flex flex-col gap-4 ${
          align === "right" ? "items-end text-right" : "items-start text-left"
        }`}
      >
        <ItemHeader item={item} color={color} align={align} />

      <div className="space-y-2">
  <StatLine
    align={align}
    icon={<Receipt size={15} />}
    label="Orders"
  >
    <span className="font-medium">
      {item.orders_count.toLocaleString("en-US")}
    </span>
  </StatLine>

  <StatLine
    align={align}
    icon={<CircleDollarSign size={15} />}
    label="Sales"
  >
    <span className="font-medium">
      {money(item.total_sales)}
    </span>
  </StatLine>

  <StatLine
    align={align}
    icon={<Percent size={15} />}
    label="% of total"
  >
    <PercentBadge
      value={item.percentage_of_total}
      color={color}
      align={align}
    />
  </StatLine>

  <StatLine
    align={align}
    icon={<BarChart3 size={15} />}
    label="Avg. check"
  >
    <span className="font-medium">
      {money(item.average_check)}
    </span>
  </StatLine>
</div>
      </div>
    );
  };

  return (
    <Card className="p-3">
      <div className="mb-3 text-base font-semibold">{title}</div>

      <div
        className="relative grid grid-cols-1 lg:grid-cols-[1fr_320px_1fr] gap-4 items-center"
        style={{ minHeight: height }}
      >
        <SideBlock item={deliveryItem} color={deliveryColor} align="left" />

        <div className="relative mx-auto h-[260px] w-full max-w-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                innerRadius={66}
                outerRadius={102}
                paddingAngle={2}
                cornerRadius={4}
                stroke="none"
              >
                {chartData.map((entry, index) => (
                  <Cell
                    key={`cell-${entry.name}-${index}`}
                    fill={entry.color}
                  />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-0 hidden lg:block">
            <svg
              viewBox="0 0 320 260"
              className="h-full w-full overflow-visible"
              fill="none"
            >
              {deliveryItem && (
                <>
                  <path
                    d="M95 92 C70 88, 52 84, 34 80"
                    stroke={deliveryColor}
                    strokeWidth="2"
                    strokeLinecap="round"
                    opacity="0.9"
                  />
                  <path
                    d="M34 80 L14 80"
                    stroke={deliveryColor}
                    strokeWidth="2"
                    strokeLinecap="round"
                    opacity="0.9"
                  />
                  <circle cx="95" cy="92" r="3.5" fill={deliveryColor} />
                  <circle cx="14" cy="80" r="3.5" fill={deliveryColor} />
                </>
              )}

              {pickupItem && (
                <>
                  <path
                    d="M225 170 C250 176, 270 182, 288 188"
                    stroke={pickupColor}
                    strokeWidth="2"
                    strokeLinecap="round"
                    opacity="0.9"
                  />
                  <path
                    d="M288 188 L306 188"
                    stroke={pickupColor}
                    strokeWidth="2"
                    strokeLinecap="round"
                    opacity="0.9"
                  />
                  <circle cx="225" cy="170" r="3.5" fill={pickupColor} />
                  <circle cx="306" cy="188" r="3.5" fill={pickupColor} />
                </>
              )}
            </svg>
          </div>
        </div>

        <SideBlock item={pickupItem} color={pickupColor} align="right" />
      </div>
    </Card>
  );
}