import dayjs from "dayjs";

export const getDefaultReportDates = () => ({
    dateFrom: dayjs().hour(5).minute(0).second(0).format("YYYY-MM-DD HH:mm:ss"),
    dateTo: dayjs().add(1, "day").hour(5).minute(0).second(0).format("YYYY-MM-DD HH:mm:ss"),
});

export const getDefaultReportFilters = (maxLimit = 10) => ({
    ...getDefaultReportDates(),
    restaurantId: "",
    areaId: "",
    branchId: "",
    limit: String(maxLimit),
});