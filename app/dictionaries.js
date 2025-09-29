const dictionaries = {
  en: () => import("./dictionaries/en.json").then((module) => module.default),
  // bn: () => import("./dictionaries/bn.json").then((module) => module.default),
  ar: () => import("./dictionaries/ar.json").then((module) => module.default),
};

export const getDictionary = async (locale) => {
  if (dictionaries[locale]) {
    return await dictionaries[locale]();
  }

  return await dictionaries['en']();
};
// const cache = new Map();
// const dictionaries = {
//   en: () => import("./dictionaries/en.json").then((module) => module.default),
//   // en: () => {
//   //   console.log("loading en.json...");
//   //   return import("./dictionaries/en.json").then((m) => m.default);
//   // },
//   // bn: () => import("./dictionaries/bn.json").then((module) => module.default),
//   ar: () => import("./dictionaries/ar.json").then((module) => module.default),
//   // ar: () => {
//   //   console.log("loading ar.json...");
//   //   return import("./dictionaries/ar.json").then((m) => m.default);
//   // },
// };

// export const getDictionary = async (locale) => {
//   const defaultLocale = "en";
//   if (cache.has(locale)) {
//     return cache.get(locale);
//   }

//   if (dictionaries[locale]) {
//     const dict = await dictionaries[locale]();
//     cache.set(locale, dict);
//     return dict;
//   }

//   // ✅ أي لغة مش مدعومة ترجع انجليزي
//   if (cache.has(defaultLocale)) {
//     return cache.get(defaultLocale);
//   }

//   const fallback = await dictionaries[defaultLocale]();
//   cache.set(defaultLocale, fallback);
//   return fallback;

// };
