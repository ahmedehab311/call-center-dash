// import React from "react";
// import {
//   Collapsible,
//   CollapsibleContent,
//   CollapsibleTrigger,
// } from "@/components/ui/collapsible";
// import { cn, isLocationMatch, translate, getDynamicPath, isMenuActiveExact } from "@/lib/utils";
// import { usePathname } from "next/navigation";
// import Link from "next/link";
// const MultiNestedMenu = ({ subItem, subIndex, activeMultiMenu, trans }) => {
//   const pathname = usePathname();
//   // const locationName = getDynamicPath(pathname);
// const active = isMenuActiveExact(pathname, item.href);
//   return (
//     <Collapsible open={activeMultiMenu === subIndex}>
//       <CollapsibleContent className="CollapsibleContent">
//         <ul className="space-y-3 pl-1">
//           {subItem?.multi_menu?.map((item, i) => (
//             <li className=" first:pt-3" key={i}>
//               <Link href={item.href}>
//                 <span
//                   className={cn(
//                     "text-sm flex gap-3  items-center transition-all duration-150 capitalize hover:text-primary",
//                     {
//                       " text-primary  ": active(
//                         item.href,
//                         locationName
//                       ),
//                       " text-default-600": !active(
//                         item.href,
//                         locationName
//                       ),
//                     }
//                   )}
//                 >
//                   <span
//                     className={cn(
//                       "inline-flex h-2 w-2  border border-default-500 rounded-full ",
//                       {
//                         "bg-primary ring-primary/30   ring-[4px]  border-primary  ":
//                           active(item.href, locationName),
//                       }
//                     )}
//                   ></span>
//                   <span className="flex-1 capitalize">{translate(item.title, trans)}</span>
//                 </span>
//               </Link>
//             </li>
//           ))}
//         </ul>
//       </CollapsibleContent>
//     </Collapsible>
//   );
// };

// export default MultiNestedMenu;
"use client";
import React from "react";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import { cn, translate, isMenuActiveExact } from "@/lib/utils";
import { usePathname } from "next/navigation";
import Link from "next/link";

const MultiNestedMenu = ({ subItem, subIndex, activeMultiMenu, trans }) => {
  const pathname = usePathname();

  return (
    <Collapsible open={activeMultiMenu === subIndex}>
      <CollapsibleContent className="CollapsibleContent">
        <ul className="space-y-3 pl-1">
          {subItem?.multi_menu?.map((item, i) => {
            const active = isMenuActiveExact(pathname, item.href); 

            return (
              <li className="first:pt-3" key={i}>
                <Link href={item.href}>
                  <span
                    className={cn(
                      "text-sm flex gap-3 items-center transition-all duration-150 capitalize hover:text-primary",
                      {
                        "text-primary": active,
                        "text-default-600": !active,
                      }
                    )}
                  >
                    <span
                      className={cn(
                        "inline-flex h-2 w-2 border border-default-500 rounded-full",
                        {
                          "bg-primary ring-primary/30 ring-[4px] border-primary": active,
                        }
                      )}
                    />
                    <span className="flex-1 capitalize">
                      {translate(item.title, trans)}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  );
};

export default MultiNestedMenu;