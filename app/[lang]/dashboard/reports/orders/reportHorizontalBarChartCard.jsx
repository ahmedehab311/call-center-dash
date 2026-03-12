import React from 'react'

function ReportHorizontalBarChartCard() {
  return (
     <div className="grid grid-cols-1 xl:grid-cols-3 gap-3 mb-3">
                           <ReportHorizontalBarChartCard
                               data={{ items: top10BySales }}
                               title="Top branches by total sales"
                               metric="total_sales"
                               getLabel={getBranchName}
                               valueLabel="Total Sales"
                               footer="* Sorted by total sales"
                               height={320}
                           />
   
                           <ReportHorizontalBarChartCard
                               data={{ items: top10ByAverageCheck }}
                               title="Top branches by average check"
                               metric="average_check"
                               getLabel={getBranchName}
                               valueLabel="Average Check"
                               footer="* Sorted by average check"
                               height={320}
                           />
   
                           <ReportScatterBubbleChartCard
                               data={{ items: branchesWithMetrics }}
                               title="Orders Share vs Sales Share"
                               xMetric="orders_share"
                               yMetric="sales_share"
                               zMetric="total_sales"
                               getLabel={getBranchName}
                               xLabel="Orders Share %"
                               yLabel="Sales Share %"
                               zLabel="Bubble size = Total Sales"
                               height={320}
                               footer="Above the balance line = stronger value per order • Below it = lower value per order"
                           />
                       </div>
  )
}

export default ReportHorizontalBarChartCard