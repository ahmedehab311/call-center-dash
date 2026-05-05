export const getLocalizedField = (row, baseKey, lang, fallback = "-") => {
  const ar = row?.[`${baseKey}_ar`];
  const en = row?.[`${baseKey}_en`];

  if (lang === "ar") {
    return ar || en || fallback;
  }

  return en || ar || fallback;
};