const fs = require('fs');
const path = require('path');
const root = path.resolve('d:/callcenter');
const files = [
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

for (const rel of files) {
  const abs = path.join(root, rel);
  if (!fs.existsSync(abs)) {
    console.log('MISSING', rel);
    continue;
  }
  let text = fs.readFileSync(abs, 'utf8');
  const replacements = [
    { from: 'className="min-h-[260px] flex items-center justify-center"', to: 'className="min-h-[60vh] flex items-center justify-center"' },
    { from: 'className="min-h-[260px] flex items-center justify-center mt-3"', to: 'className="min-h-[60vh] flex items-center justify-center mt-3"' },
    { from: 'className={showCenteredState ? "min-h-[60vh] flex items-center justify-center" : "min-h-[260px] flex items-center justify-center"}', to: 'className={showCenteredState ? "min-h-[60vh] flex items-center justify-center" : "min-h-[60vh] flex items-center justify-center"}' },
  ];
  let changed = false;
  for (const { from, to } of replacements) {
    if (text.includes(from)) {
      text = text.split(from).join(to);
      changed = true;
    }
  }
  if (changed) {
    fs.writeFileSync(abs, text, 'utf8');
    console.log('UPDATED', rel);
  } else {
    console.log('NOCHANGE', rel);
  }
}
