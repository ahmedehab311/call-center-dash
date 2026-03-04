// services/reports/items.mock.js

export const MOCK_ITEM_SALES_RANKING_RESPONSE = {
  items: [
    {
      item_id: 22,
      item_name_en: "طبق سمك فيليه",
      item_name_ar: "طبق سمك فيليه",
      total_sold: 19,
      unit_price: 112.5,
      total_sales: 2430,
      rank: 1,
    },
    {
      item_id: 45,
      item_name_en: "Squids casserole - Talabat",
      item_name_ar: "Squids casserole - Talabat",
      total_sold: 16,
      unit_price: 245,
      total_sales: 3920,
      rank: 2,
    },
    {
      item_id: 11,
      item_name_en: "طبق بادنجان مقلى",
      item_name_ar: "طبق بادنجان مقلى",
      total_sold: 14,
      unit_price: 40,
      total_sales: 560,
      rank: 3,
    },
    {
      item_id: 44,
      item_name_en: "Roe casserole - Talabat",
      item_name_ar: "Roe casserole - Talabat",
      total_sold: 11,
      unit_price: 330,
      total_sales: 3630,
      rank: 4,
    },
    {
      item_id: 29,
      item_name_en: "رز صياديه جمبري",
      item_name_ar: "رز صياديه جمبري",
      total_sold: 3,
      unit_price: 135,
      total_sales: 405,
      rank: 5,
    },
    {
      item_id: 670,
      item_name_en: "ارز ابيض بكبد الفراخ",
      item_name_ar: "ارز ابيض بكبد الفراخ",
      total_sold: 3,
      unit_price: 255,
      total_sales: 765,
      rank: 6,
    },
    {
      item_id: 118,
      item_name_en: "ببغى مسلوق محمر",
      item_name_ar: "ببغى مسلوق محمر",
      total_sold: 3,
      unit_price: 60,
      total_sales: 180,
      rank: 7,
    },
    {
      item_id: 12,
      item_name_en: "سردين مملح",
      item_name_ar: "سردين  مملح",
      total_sold: 2,
      unit_price: 75,
      total_sales: 150,
      rank: 8,
    },
    {
      item_id: 21,
      item_name_en: "صدفة ابن حميدو",
      item_name_ar: "صدفة ابن حميدو",
      total_sold: 2,
      unit_price: 335,
      total_sales: 670,
      rank: 9,
    },
    {
      item_id: 35,
      item_name_en: "سباجيتي بزيت الزيتون",
      item_name_ar: "سباجيتي بزيت الزيتون",
      total_sold: 2,
      unit_price: 50,
      total_sales: 100,
      rank: 10,
    },
    // تقدر تزود لحد 30 عشان total_count = 30 يبقى منطقي
  ],
  total_count: 30,
  limit: 10,
  restaurant_id: null,
  branch_id: null,
  area_id: null,
  grand_total_sales: 12810,
  filters_applied: {},
};

// محاكاة API حقيقية: filters + pagination + latency
export async function fetchItemSalesRankingMock({
  filters = {},
  page = 0,
  limit = 10,
} = {}) {
  await new Promise((r) => setTimeout(r, 400)); // latency

  const base = MOCK_ITEM_SALES_RANKING_RESPONSE;

  // هنا تقدر لاحقًا تعمل فلترة فعلية على الداتا لو حابب
  // دلوقتي هنكتفي إننا نرجع filters_applied ونطبق pagination

  const start = page * limit;
  const pagedItems = base.items.slice(start, start + limit);

  return {
    ...base,
    items: pagedItems,
    limit,
    filters_applied: { ...filters },
  };
}