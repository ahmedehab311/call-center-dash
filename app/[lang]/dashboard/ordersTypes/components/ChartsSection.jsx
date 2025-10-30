import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { lazy, Suspense, useEffect, useState } from "react";
const UserDeviceReport = lazy(() => import("../SourceReport"));
const PickupReport = lazy(() => import("../pickupReport"));
const BranchesReport = lazy(() => import("../BranchesReport"));

import React from 'react'

function ChartsSection({ orders, isLoadingorders, errororders, selectedStatus,error }) {
    if (selectedStatus !== "Total") return null;
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 w-full  mb-5">

            <Card className="  active:scale-95 active:shadow-md rounded-xl bg-card text-card-foreground shadow-sm transition-all duration-300 ease-in-out hover:shadow-lg hover:-translate-y-1 hover:scale-[1.02] hover:border-primary/30 border border-transparent">
                <CardHeader className="border-none p-4 pb-1 text-primary font-semibold">Order Source</CardHeader>
                <CardContent className="p-2 pt-0">
                    <div className="dashtail-legend ">
                        <Suspense fallback={<div className="h-[200px] flex items-center justify-center">Loading...</div>}>
                            <UserDeviceReport
                                orders={orders}
                                errororders={errororders}
                                isLoadingorders={isLoadingorders}
                            />
                        </Suspense>
                    </div>
                </CardContent>
            </Card>

            <Card className="rounded-xl bg-card text-card-foreground shadow-sm transition-all duration-300 ease-in-out hover:shadow-lg hover:-translate-y-1 hover:scale-[1.02] hover:border-primary/30 border border-transparent">
                <CardHeader className="border-none p-4 pb-1 text-primary font-semibold">Delivery Types</CardHeader>
                <CardContent className="p-2 pt-0">
                    <div className="dashtail-legend">
                        <Suspense fallback={<div className="h-[200px] flex items-center justify-center">Loading...</div>}>
                            <PickupReport
                                orders={orders}
                                selectedStatus={selectedStatus}
                                errororders={errororders}
                                isLoadingorders={isLoadingorders}
                                // error={error}
                            />
                        </Suspense>

                    </div>
                </CardContent>
            </Card>

            <Card className="rounded-xl bg-card text-card-foreground shadow-sm transition-all duration-300 ease-in-out hover:shadow-lg hover:-translate-y-1 hover:scale-[1.02] hover:border-primary/30 border border-transparent">
                <CardHeader className="border-none p-4 pb-1 text-primary font-semibold">Branches</CardHeader>
                <CardContent className="p-2 pt-0">
                    <div className="dashtail-legend">
                        <Suspense fallback={<div className="h-[200px] flex items-center justify-center">Loading...</div>}>
                            <BranchesReport
                                orders={orders}
                                selectedStatus={selectedStatus}
                                errororders={errororders}
                                isLoadingorders={isLoadingorders}
                            />
                        </Suspense>

                    </div>
                </CardContent>
            </Card>
        </div>
    )
}

export default ChartsSection