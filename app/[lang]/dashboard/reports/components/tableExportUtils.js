// export function buildExportFromColumns({ columns, visibleColumns, rows, ctx }) {
//   const activeCols = columns.filter((c) => visibleColumns?.[c.key]);
//   const getLabel = (col) => {
//     if (typeof col.label === "string") return col.label;
//     return col.exportLabel || col.key; 
//   };

//   const headers = activeCols.map((c) => getLabel(c));

//   const mapRow = (row) => {
//     const out = {};
//     for (const col of activeCols) {
//       const valFn = col.exportValue || col.export || col.render;
//       const value = typeof valFn === "function" ? valFn(row, ctx) : "";
//       out[getLabel(col)] = value ?? "";
//     }
//     return out;
//   };

//   return { headers, rows, mapRow };
// }
export function buildExportFromColumns({ columns, visibleColumns, rows, ctx }) {
  const activeCols = columns.filter((c) => visibleColumns?.[c.key]);

  const getLabel = (col) => {
    if (col.exportLabel) return col.exportLabel;
    if (typeof col.label === "string") return col.label;
    return col.key; 
  };

  const headers = activeCols.map((c) => getLabel(c));

  const mapRow = (row) => {
    const out = {};
    for (const col of activeCols) {
      const valFn = col.exportValue || col.export || col.render;
      
      let value = typeof valFn === "function" ? valFn(row, ctx) : row[col.key];

      if (value !== null && typeof value === "object") {
        value = row[col.key] ?? ""; 
      }

      out[getLabel(col)] = value ?? "";
    }
    return out;
  };

  return { headers, rows, mapRow };
}