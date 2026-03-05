import React from "react";
import { Tooltip } from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { cn, isLocationMatch, translate, getDynamicPath } from "@/lib/utils";
import { usePathname } from "next/navigation";
import Link from "next/link";
const SingleMenuItem = ({ item, collapsed, lang , trans}) => {
  const { badge, href, title } = item;
  const pathname = usePathname();
  const match = isLocationMatch(pathname);
  const normalize = (p = "") =>
  p.replace(/^\/[a-z]{2}\//, "/").replace(/\/+$/, "");

const path = normalize(pathname);
const link = normalize(href);

  const isActive = (() => {
    const activeMap = {
      dashboard: "dashboard",
      admins: "admins",
      branches: "branches",
      restaurants: "restaurants",
      sections: "sections",
      items: "items",
      createOrder: "create-order",
      orders: "orders",
      menu: "menu", 
      reportsItems: "reports/items",
    };

    if (pathname === `/${lang}/dashboard` || pathname === "/dashboard") {
      return href === `/${lang}/dashboard` || href === `/dashboard`;
    }
  if (match === "reportsItems") {
    return link === path;
  }
    return activeMap[match] && href.includes(activeMap[match]);
  })();
console.log("title:", title, "pathname:", pathname, "match:", match, "href:", href);

  return (
    <Link href={href} >
      <>
        {collapsed ? (
          <div>
            <Tooltip.Provider>
              <Tooltip.Root>
                <Tooltip.Trigger asChild>
                  <span
                    className={cn(
                      "h-12 w-12 mx-auto rounded-md transition-all duration-300 inline-flex flex-col items-center justify-center relative",
                      {
                        "bg-primary text-primary-foreground": isActive,
                        "text-default-600": !isActive,
                      }
                    )}
                  >
                    <item.icon className="w-6 h-6" />
                  </span>
                </Tooltip.Trigger>
                <Tooltip.Portal>
                  <Tooltip.Content
                    side="right"
                    className="bg-primary text-primary-foreground px-[15px] py-[10px] text-[15px] rounded-[4px] shadow-sm"
                    sideOffset={5}
                  >
                    {translate(title, trans)}
                    <Tooltip.Arrow className="fill-primary" />
                  </Tooltip.Content>
                </Tooltip.Portal>
              </Tooltip.Root>
            </Tooltip.Provider>
          </div>
        ) : (
          <div
            className={cn(
              "flex gap-3 text-default-700 text-sm capitalize px-[10px] font-medium py-3 rounded cursor-pointer hover:bg-primary hover:text-primary-foreground",
              {
                "bg-primary text-primary-foreground": isActive,
              }
            )}
          >
            <span className="flex-grow-0">
              <item.icon className="w-5 h-5" />
            </span>
            <div className="text-box flex-grow capitalize">{translate(title, trans)}</div>
            {badge && <Badge className="rounded">{item.badge}</Badge>}
          </div>
        )}
      </>
    </Link>
  );
};

export default SingleMenuItem;
