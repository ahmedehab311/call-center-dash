import { formatNumber } from './reportStatsCard'

function SummaryDataCard({dynamicSubtitle,totalOrders, totalSales, averageCheck,money}) {
  return (
       <div className="lg:col-span-1 rounded-2xl border p-5">
                            <div className="text-base font-semibold">Summary</div>
                            <div className="text-sm opacity-70 mt-1">{dynamicSubtitle}</div>
    
                            <div className="mt-4 space-y-3">
                                <div className="rounded-xl border px-3 py-2">
                                    <div className="text-xs opacity-70">Total orders</div>
                                    <div className="text-lg font-semibold">{formatNumber(totalOrders)}</div>
                                </div>
    
                                <div className="rounded-xl border px-3 py-2">
                                    <div className="text-xs opacity-70">Total sales</div>
                                    <div className="text-lg font-semibold">{money(totalSales)}</div>
                                </div>
    
                                <div className="rounded-xl border px-3 py-2">
                                    <div className="text-xs opacity-70">Average check</div>
                                    <div className="text-lg font-semibold">{money(averageCheck)}</div>
                                </div>
                            </div>
                        </div>
  )
}

export default SummaryDataCard