// Date Range (الخاصة بالـ API الأساسية)
export const dateRangeOptions = [
    { value: "0", label: "Today" },
    { value: "1", label: "Yesterday & Today" },
    { value: "7", label: "Last 7 Days" },
    { value: "30", label: "Last 30 Days" },
    { value: "custom", label: "Custom Range..." }
];

// Order Status
export const statusOptions = [
    { value: "New", label: "New" },
    { value: "Pending", label: "Pending" },
    { value: "Processing", label: "Processing" },
    { value: "In way", label: "In way" },
    { value: "Delivered", label: "Delivered" },
    { value: "Canceled", label: "Canceled" },
    { value: "Rejected", label: "Rejected" },
];

// Payment Methods
export const paymentOptions = [
    { value: "1", label: "Cash" },
    { value: "2", label: "Visa " },
];

// Order Type (Delivery Type)
export const orderTypeOptions = [
    { value: "1", label: "Delivery" },
    { value: "2", label: "Pickup" },
];

// Sorting Grouped Options
export const sortOptions = [
    {
        label: "Time & Speed",
        options: [
            { value: "newest", label: "Newest First" },
            { value: "oldest", label: "Oldest First" },
            { value: "fastest", label: "Fastest Preparation" },
            { value: "slowest", label: "Slowest Preparation" },
        ],
    },

    {
        label: "Advanced",
        options: [
            { value: "most_items", label: "Most Items Count" },
            { value: "loyalty", label: "Customer Loyalty" },
            { value: "payment_status", label: "Payment Status" },
        ],
    },
];