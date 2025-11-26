// "use client";

// import { Card } from "@/components/ui/card";
// import { useState } from "react";
// import Image from "next/image";
// export const CardItem = ({ item, language, handleItemClick, placeholderImg, items, errorMenu }) => {
//   const [loaded, setLoaded] = useState(false);


//   return (
//     <Card
//       onClick={() => handleItemClick(item)}
//       key={item.id}
//       className="p-0 shadow-md rounded-lg overflow-hidden mt-2 text-white cursor-pointer  border border-gray-200 hover:border-gray-400 transition-colors"
//     >
//       <div className="w-full h-40 relative">

//         <Image
//           src={placeholderImg}
//           alt="placeholder"
//           width={150}
//           height={150}
//           className={`w-full h-full object-cover absolute inset-0 transition-opacity duration-300 ${loaded ? "opacity-0" : "opacity-100"
//             }`}
//         />


//         <Image
//           src={item?.image}
//           alt={item?.name_en}
//           width={150}
//           height={150}
//           className={`w-full h-full object-cover transition-opacity duration-500 ${loaded ? "opacity-100" : "opacity-0"
//             }`}
//           onLoadingComplete={() => setLoaded(true)}
//         />
//       </div>
//       <div className="flex justify-between items-center gap-3 p-3">
//         <h3 className="text-sm text-muted-foreground mt-2">
//           {language === "en" ? item.name_en : item.name_ar}
//         </h3>
//         <p className="text-sm text-important ">
//           {item?.price?.toFixed(2)} EGP
//         </p>
//       </div>
//     </Card>
//   );
// };
"use client";

// import { Card } from "@/components/ui/card";
// import { useState } from "react";
// import Image from "next/image";

// export const CardItem = ({
//   item,
//   language,
//   handleItemClick,
//   placeholderImg,
// }) => {
//   const [loaded, setLoaded] = useState(false);

//   return (
//     <Card
//       onClick={() => handleItemClick(item)}
//       key={item.id}
//       className="p-0 shadow-md rounded-lg overflow-hidden mt-2 text-white cursor-pointer border border-gray-200 hover:border-gray-400 transition-colors relative"
//     >
//       {/* صورة الكارت */}
//       <div className="w-full h-40 relative">
//         <Image
//           src={placeholderImg}
//           alt="placeholder"
//           width={150}
//           height={150}
//           className={`w-full h-full object-cover absolute inset-0 transition-opacity duration-300 ${
//             loaded ? "opacity-0" : "opacity-100"
//           }`}
//         />

//         <Image
//           src={item?.image}
//           alt={item?.name_en}
//           width={150}
//           height={150}
//           className={`w-full h-full object-cover transition-opacity duration-500 ${
//             loaded ? "opacity-100" : "opacity-0"
//           }`}
//           onLoadingComplete={() => setLoaded(true)}
//         />

//         {/* السعر فوق على اليمين */}
//         <div className="absolute top-2 right-2 bg-black bg-opacity-70 text-white text-xs font-semibold px-2 py-1 rounded-full shadow-md">
//           {item?.price?.toFixed(2)} EGP
//         </div>
//       </div>

//       {/* الاسم تحت ياخد المساحة كلها */}
//       <div className="p-3">
//         <h3 className="text-sm font-medium text-white">
//           {language === "en" ? item.name_en : item.name_ar}
//         </h3>
//       </div>
//     </Card>
//   );
// };
"use client";

import { Card } from "@/components/ui/card";
import { useState } from "react";
import Image from "next/image";

// export const CardItem = ({
//   item,
//   language,
//   handleItemClick,
//   placeholderImg,
// }) => {
//   const [loaded, setLoaded] = useState(false);

//   return (
//     <Card
//       onClick={() => handleItemClick(item)}
//       key={item.id}
//       className="p-0 shadow-md rounded-lg overflow-hidden mt-2 text-white cursor-pointer border border-gray-200 hover:border-gray-400 transition-colors relative"
//     >
//       {/* صورة الكارت */}
//       <div className="w-full h-40 relative">
//         <Image
//           src={placeholderImg}
//           alt="placeholder"
//           width={150}
//           height={150}
//           className={`w-full h-full object-cover absolute inset-0 transition-opacity duration-300 ${
//             loaded ? "opacity-0" : "opacity-100"
//           }`}
//         />

//         <Image
//           src={item?.image}
//           alt={item?.name_en}
//           width={150}
//           height={150}
//           className={`w-full h-full object-cover transition-opacity duration-500 ${
//             loaded ? "opacity-100" : "opacity-0"
//           }`}
//           onLoadingComplete={() => setLoaded(true)}
//         />

//         {/* السعر فوق على اليمين */}
//         <div className="absolute top-2 right-2 bg-black bg-opacity-70 text-white text-xs font-semibold px-2 py-1 rounded-full shadow-md truncate">
//           {item?.price?.toFixed(2)} EGP
//         </div>
//       </div>

//       {/* الاسم تحت ياخد المساحة كلها */}
//       <div className="p-3 w-full">
//         <h3
//           className="text-sm font-medium text-white truncate w-full"
//           title={language === "en" ? item.name_en : item.name_ar} // hover tooltip
//         >
//           {language === "en" ? item.name_en : item.name_ar}
//         </h3>
//       </div>
//     </Card>
//   );
// };

export const CardItem = ({
  item,
  language,
  handleItemClick,
  placeholderImg,
}) => {
  const [loaded, setLoaded] = useState(false);
  const isArabic  = (text) => /[\u0600-\u06FF]/.test(text);

  return (
    <Card
      onClick={() => handleItemClick(item)}
      key={item.id}
      className="p-0 shadow-md rounded-lg overflow-hidden  text-white cursor-pointer border border-gray-200 hover:border-gray-400 transition-colors relative"
    >

      <div className="w-full h- relative">
        <Image
          src={placeholderImg}
          alt="placeholder"
          width={150}
          height={100}
          className={`w-full h-full object-cover absolute inset-0 transition-opacity duration-300 ${loaded ? "opacity-0" : "opacity-100"
            }`}
        />

        <Image
          src={item?.image}
          alt={item?.name_en}
          width={100}
          height={100}
          className={`w-full h-full object-cover transition-opacity duration-500 border-b-2  ${loaded ? "opacity-100" : "opacity-0"
            }`}
          onLoadingComplete={() => setLoaded(true)}
        />

        <div className="absolute top-2 right-2 bg-black bg-opacity-70 text-white text-xs font-semibold px-2 py-1 rounded-full shadow-md truncate">
          {item?.price?.toFixed(2)} EGP
        </div>
      </div>

      <div className="p-2 w-full">
        <h3
          // className="text-sm font-medium text-white overflow-hidden"
          className={`
      text-sm font-medium text-white overflow-hidden
      line-clamp-2 min-h-[2.25rem]
      ${isArabic(language === "en" ? item.name_en : item.name_ar)
              ? "text-right rtl"
              : "text-left ltr"}
    `}
          // style={{
          //   display: '-webkit-box',
          //   WebkitLineClamp: 2,     
          //   WebkitBoxOrient: 'vertical',
          //   minHeight: '2.25rem',    
          // }}
          title={language === "en" ? item.name_en : item.name_ar}
        >
          {language === "en" ? item.name_en : item.name_ar}
        </h3>
      </div>
    </Card>
  );
};