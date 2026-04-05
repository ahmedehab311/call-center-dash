const fs = require('fs');
const path = require('path');
const pages = [
  'app/[lang]/dashboard/reports/orders/overview/page.js',
  'app/[lang]/dashboard/reports/orders/orders-summary/page.js',
  'app/[lang]/dashboard/reports/orders/orders-by-time/page.js',
  'app/[lang]/dashboard/reports/orders/order-type-analysis/page.js',
  'app/[lang]/dashboard/reports/items/best-selling/page.js',
  'app/[lang]/dashboard/reports/delivery-summary/page.js',
  'app/[lang]/dashboard/reports/customers/top-customers/page.js',
  'app/[lang]/dashboard/reports/customers/overview/page.js',
  'app/[lang]/dashboard/reports/customers/new-customers/page.js',
  'app/[lang]/dashboard/reports/customers/customer-recency/page.js',
  'app/[lang]/dashboard/reports/branches/overview/page.js',
  'app/[lang]/dashboard/reports/branches/growth-analysis/page.js',
  'app/[lang]/dashboard/reports/branches/comparison/page.js',
  'app/[lang]/dashboard/reports/branches/best-selling/page.js',
  'app/[lang]/dashboard/reports/branches/analysis/page.js',
  'app/[lang]/dashboard/reports/areas/sales-distribution/page.js',
  'app/[lang]/dashboard/reports/areas/overview/page.js',
  'app/[lang]/dashboard/reports/areas/best-selling/page.js',
  'app/[lang]/dashboard/reports/agent-summary/page.js',
];
for (const rel of pages) {
  const abs = path.resolve(rel);
  const txt = fs.readFileSync(abs, 'utf8').split('\n');
  const lineIndex = txt.findIndex(l => l.includes('<ApplyMessage'));
  if (lineIndex >= 0) {
    const context = txt.slice(Math.max(0, lineIndex-5), lineIndex+4);
    const wrapper = txt.slice(Math.max(0, lineIndex-10), lineIndex).some(l => l.includes('min-h-[') || l.includes('flex items-center justify-center'));
    console.log(`${rel}: line ${lineIndex+1} wrapper=${wrapper}`);
    console.log(context.join('\n'));
    console.log('---');
  }
}
