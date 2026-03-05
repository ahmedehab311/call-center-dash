const money = (n) => {
  const x = Number(n ?? 0);
  return `${x.toLocaleString("en-US")} EGP`;
};

const pct = (p) => `${(Number(p ?? 0) * 100).toFixed(1)}%`;

const columns = useMemo(() => {
  const grand = Number(data?.grand_total_sales ?? 0);

  return [
    {
      key: "item_rank",
      label: "Rank",
      center: true,
      render: (row) => `#${row.rank ?? "-"}`,
      exportValue: (row) => row.rank ?? "",
    },
    {
      key: "item_name_ar",
      label: "Item (AR)",
      render: (row) => row.item_name_ar || "-",
      exportValue: (row) => row.item_name_ar || "",
    },
    {
      key: "item_name_en",
      label: "Item (EN)",
      render: (row) => row.item_name_en || "-",
      exportValue: (row) => row.item_name_en || "",
    },
    {
      key: "unit_price",
      label: "Unit Price",
      center: true,
      render: (row) => money(row.unit_price),
      exportValue: (row) => Number(row.unit_price ?? 0),
    },
    {
      key: "qty_sold",
      label: "Qty Sold",
      center: true,
      render: (row) => Number(row.total_sold ?? 0).toLocaleString("en-US"),
      exportValue: (row) => Number(row.total_sold ?? 0),
    },
    {
      key: "total_sales",
      label: "Total Sales",
      center: true,
      render: (row) => money(row.total_sales),
      exportValue: (row) => Number(row.total_sales ?? 0),
    },
    {
      key: "pct_of_total",
      label: "% of Total",
      center: true,
      render: (row) => {
        const sales = Number(row.total_sales ?? 0);
        const p = grand > 0 ? sales / grand : 0;
        return pct(p);
      },
      exportValue: (row) => {
        const sales = Number(row.total_sales ?? 0);
        const p = grand > 0 ? sales / grand : 0;
        return pct(p);
      },
    },
  ];
}, [data]);