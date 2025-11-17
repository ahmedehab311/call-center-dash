import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import ChartSkeleton from "@/components/ui/chartSkeleton";
import StatusHandler from "@/lib/StatusHandler";
import { lazy, Suspense, useEffect, useState } from "react";
const UserDeviceReport = lazy(() => import("../SourceReport"));
const PickupReport = lazy(() => import("../pickupReport"));
const BranchesReport = lazy(() => import("../BranchesReport"));

import React from 'react'

function ChartsSection({ orders, isLoadingorders, errororders, selectedStatus, isOnline }) {
    if (selectedStatus !== "Total") return null;
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 w-full  mb-5">

            <Card className="active:scale-95 active:shadow-md rounded-xl bg-card text-card-foreground shadow-sm transition-all duration-300 ease-in-out hover:shadow-lg hover:-translate-y-1 hover:scale-[1.02] hover:border-primary/30 border border-transparent">
                <CardHeader className="border-none p-4 pb-1 text-primary font-semibold">Order Source</CardHeader>
                <CardContent className={`min-h-[250px] ${errororders ? 'flex items-center justify-center' : ''}`}>
                    {isLoadingorders ? (
                        <ChartSkeleton />
                    ) : (
                        <StatusHandler
                            isOnline={isOnline}
                            error={errororders}
                            isEmpty={orders?.length === 0}
                            emptyMessage="No found orders"
                            errorMessage="Error loading orders"
                        >
                            <UserDeviceReport
                                orders={orders}
                                errororders={errororders}
                                isLoadingorders={isLoadingorders}
                            />
                        </StatusHandler>
                    )}
                </CardContent>
            </Card>

            <Card className="active:scale-95 active:shadow-md rounded-xl bg-card text-card-foreground shadow-sm transition-all duration-300 ease-in-out hover:shadow-lg hover:-translate-y-1 hover:scale-[1.02] hover:border-primary/30 border border-transparent">
                <CardHeader className="border-none p-4 pb-1 text-primary font-semibold">Delivery Types</CardHeader>
                <CardContent className={`min-h-[250px] ${errororders ? 'flex items-center justify-center' : ''}`}>
                    {isLoadingorders ? (
                        <ChartSkeleton />
                    ) : (
                        <StatusHandler
                            isOnline={isOnline}
                            error={errororders}
                            isEmpty={orders?.length === 0}
                            emptyMessage="No found orders"
                            errorMessage="Error loading orders"
                        >
                          <PickupReport
                            orders={orders}
                            selectedStatus={selectedStatus}
                            errororders={errororders}
                            isLoadingorders={isLoadingorders}
                        />
                        </StatusHandler>
                    )}
                </CardContent>
            </Card>

            <Card className="active:scale-95 active:shadow-md rounded-xl bg-card text-card-foreground shadow-sm transition-all duration-300 ease-in-out hover:shadow-lg hover:-translate-y-1 hover:scale-[1.02] hover:border-primary/30 border border-transparent">
                <CardHeader className="border-none p-4 pb-1 text-primary font-semibold">Branches</CardHeader>
                <CardContent className={`min-h-[250px] ${errororders ? 'flex items-center justify-center' : ''}`}>
                    {isLoadingorders ? (
                        <ChartSkeleton />
                    ) : (
                        <StatusHandler
                            isOnline={isOnline}
                            error={errororders}
                            isEmpty={orders?.length === 0}
                            emptyMessage="No found orders"
                            errorMessage="Error loading orders"
                        >
                       <BranchesReport
                            orders={orders}
                            selectedStatus={selectedStatus}
                            errororders={errororders}
                            isLoadingorders={isLoadingorders}
                        />
                        </StatusHandler>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}

export default ChartsSection