export function buildExportFromColumns({ columns, visibleColumns, rows, ctx }) {
  const activeCols = columns.filter((c) => visibleColumns?.[c.key]);

  const headers = activeCols.map((c) => c.label);

  const mapRow = (row) => {
    const out = {};
    for (const col of activeCols) {
      const valFn = col.exportValue || col.export || col.render;
      const value =
        typeof valFn === "function" ? valFn(row, ctx) : "";
      out[col.label] = value ?? "";
    }
    return out;
  };

  return { headers, rows, mapRow };
}