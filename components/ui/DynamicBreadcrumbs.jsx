"use client";
import Link from "next/link";
import { Breadcrumbs, BreadcrumbItem } from "@/components/ui/breadcrumbs";
import { useBreadcrumbHistory } from "@/provider/BreadcrumbHistoryProvider";
import { usePathname } from "next/navigation";
import { useOrder } from "@/hooks/OrderContext";
import { Card } from "./CardSections";

const DynamicBreadcrumbs = () => {
  const { selectedStatus, setSelectedStatus } = useOrder();
  const { breadcrumbs, clearCustomBreadcrumbs, trimBreadcrumbsAfter } = useBreadcrumbHistory();
  const pathname = usePathname();

  const handleDashboardClick = (e) => {
    e.preventDefault();
    if (selectedStatus !== "Total") {
      setSelectedStatus("Total");
      clearCustomBreadcrumbs();
    }

  };

 
  const isDashboardPage = pathname === "/en/dashboard" || pathname.endsWith("/dashboard");
 
  const normalBreadcrumbs = breadcrumbs.filter(b => b.path !== null);

  const customBreadcrumbs = breadcrumbs.filter(b => b.path === null);

  if (normalBreadcrumbs.length === 0 && customBreadcrumbs.length === 0) return null;

  return (
    // <Card>
    //   <Breadcrumbs className='my-4 P-4 bg-'>
    //     {normalBreadcrumbs.map((crumb, i) => {
    //       const isActive = pathname === crumb.path;
    //       const isLast = i === normalBreadcrumbs.length - 1 && customBreadcrumbs.length === 0;

    //       // تحديد إذا Dashboard بيكون لينك أو مجرد نص
    //       const isDashboardLink = crumb.path === "/en/dashboard" || crumb.path.endsWith("/dashboard");

    //       return (
    //         <BreadcrumbItem
    //           key={i}
    //           isCurrent={isLast && customBreadcrumbs.length === 0}
    //           className={` ${isActive ? "text-primary font-semibold capitalize" : ""}`}
    //         >
    //           {isDashboardLink ? (
    //             isDashboardPage && selectedStatus !== "Total" ? (
    //               <Link
    //                 href={crumb.path}
    //                 onClick={handleDashboardClick}
    //                 className="text-important font-semibold capitalize"
    //               >

    //                 {crumb.label}
    //               </Link>
    //             ) : (

    //               <Link href={crumb.path} className="text- font-semibold ">

    //                 {crumb.label}
    //               </Link>
    //             )
    //           ) : (
    //             <Link href={crumb.path} onClick={() => trimBreadcrumbsAfter(crumb.path)} className=" capitalize" >{crumb.label} </Link>
    //           )}
    //         </BreadcrumbItem>
    //       );
    //     })}

    //     {customBreadcrumbs.map((crumb, i) => (
    //       <BreadcrumbItem
    //         key={`custom-${i}`}
    //         isCurrent={true}
    //         className="text-primary font-semibold capitalize"
    //       >
    //         <span>{crumb.label}</span>
    //       </BreadcrumbItem>
    //     ))}
    //   </Breadcrumbs>
    // </Card>
    // <Card className="w-full p-[5px] bg-card shadow-sm rounded-md my-4">

    
    <Card className="w-full bg-card/90 backdrop-blur-lg  px-[15px] py-3 rounded-md my-5  shadow-md border-b">
      <Breadcrumbs className="w-full flex flex-wrap items-center gap-2">
        {normalBreadcrumbs.map((crumb, i) => {
          const isActive = pathname === crumb.path;
          const isLast = i === normalBreadcrumbs.length - 1 && customBreadcrumbs.length === 0;
          const isDashboardLink =
            crumb.path === "/en/dashboard" || crumb.path.endsWith("/dashboard");

          return (
            <BreadcrumbItem
              key={i}
              isCurrent={isLast && customBreadcrumbs.length === 0}
              className={`${isActive ? "text-primary font-semibold capitalize" : "text-muted-foreground"
                }`}
            >
              {isDashboardLink ? (
                isDashboardPage && selectedStatus !== "Total" ? (
                  <Link
                    href={crumb.path}
                    onClick={handleDashboardClick}
                    className="text-important font-semibold capitalize"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <Link href={crumb.path} className="font-semibold capitalize">
                    {crumb.label}
                  </Link>
                )
              ) : (
                <Link
                  href={crumb.path}
                  onClick={() => trimBreadcrumbsAfter(crumb.path)}
                  className="capitalize"
                >
                  {crumb.label}
                </Link>
              )}
            </BreadcrumbItem>
          );
        })}

        {customBreadcrumbs.map((crumb, i) => (
          <BreadcrumbItem
            key={`custom-${i}`}
            isCurrent={true}
            className="text-primary font-semibold capitalize"
          >
            <span>{crumb.label}</span>
          </BreadcrumbItem>
        ))}
      </Breadcrumbs>
    </Card>


  );
};

export default DynamicBreadcrumbs;