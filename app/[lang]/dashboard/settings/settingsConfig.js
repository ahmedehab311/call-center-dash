// settings-config.js

export const SETTINGS_CARDS = [
    {
        id: "app_branding",
        title: "App / Branding",
        layout: {
            cols: { base: 1, md: 2, lg: 3 },
            switchesCols: { base: 1, md: 2, lg: 3 },
            switchesBelow: true,
        },
        fields: [
            { key: "site_name", label: "Site Name", type: "text" },
            { key: "site_prefix", label: "Site Prefix", type: "text" },
            {
                key: "default_theme",
                label: "Default Theme",
                type: "text"
            },
            {
                key: "currency",
                label: "Currency",
                type: "text"
            },
            { key: "last_updated", label: "Last Updated", type: "readonly", readonly: true },
            { key: "splash", label: "Splash", type: "image" },

        ],
    },
    // {
    //     id: "intro_content",
    //     title: "Intro / Onboarding",
    //     layout: {
    //         cols: { base: 1, md: 2, lg: 2 },
    //         switchesBelow: true,
    //     },
    //     fields: [
    //         { key: "intro_title_en", label: "Intro Title (EN)", type: "text" },
    //         { key: "intro_title_ar", label: "Intro Title (AR)", type: "text" },

    //         { key: "intro_description_en", label: "Intro Description (EN)", type: "textarea", span: { md: 2, lg: 2 } },
    //         { key: "intro_description_ar", label: "Intro Description (AR)", type: "textarea", span: { md: 2, lg: 2 } },
    //     ],
    // },
    {
        id: "authentication",
        title: "Authentication",
        layout: {
            cols: { base: 1, md: 2, lg: 2 },
            switchesCols: { base: 1, md: 2, lg: 3 },
            switchesBelow: true,
        },
        fields: [
            {
                key: "login_field",
                label: "Login Field",
                type: "select",
                options: [
                    { label: "Email", value: "email" },
                    { label: "Phone", value: "phone" },
                ],
            },
            { key: "lock_after", label: "Lock After", type: "number", placeholder: "0" },

            { key: "login_facebook", label: "Login Facebook", type: "switch01" },
            { key: "login_twitter", label: "Login Twitter", type: "switch01" },
            { key: "login_google", label: "Login Google", type: "switch01" },
            { key: "login_linkedin", label: "Login LinkedIn", type: "switch01" },
            { key: "login_github", label: "Login GitHub", type: "switch01" },
            { key: "login_bitbucket", label: "Login Bitbucket", type: "switch01" },
        ],
    },

    {
        id: "restaurant_ops",
        title: "Restaurant Operations",
        layout: {
            cols: { base: 1, md: 2, lg: 4 },
            switchesCols: { base: 1, md: 2, lg: 5 },
            switchesBelow: true,
        },
        fields: [
            { key: "min_amount_order", label: "Min Amount for order", type: "number" },
            { key: "tax", label: "Tax (%)", type: "number" },
            { key: "delivery_menu_item_id", label: "Delivery Menu Item ID", type: "number" },
            { key: "schedule_min", label: "Schedule Min", type: "number" },
            { key: "multi_restaurants", label: "Multi Restaurants", type: "switch01" },

            { key: "reservation", label: "Reservation", type: "switch01" },
            { key: "active_chat", label: "Active Chat", type: "switch01" },


            { key: "delivery", label: "Delivery", type: "switch01" },
            { key: "pick_up", label: "Pick Up", type: "switch01" },

        ],
    },
    {
        id: "payment_gateways",
        title: "Payment Gateways",
        layout: {
            cols: { base: 1, md: 2, lg: 3 },
            switchesCols: { base: 1, md: 2, lg: 5 },
            switchesBelow: true,
        },
        fields: [
            { key: "free_delivery", label: "Free Delivery", type: "switch01" },
            { key: "card_payment", label: "Card Payment", type: "switch01" },
            { key: "pay_with_wallet", label: "Pay With Wallet", type: "switch01" },
            { key: "active_wallet", label: "Active Wallet", type: "switch01" },

        ],
    },

    {
        id: "branch_hours",
        title: "Branch & Hours",
        layout: {
            cols: { base: 1, md: 2, lg: 3 },

            switchesBelow: true,
        },
        fields: [
            // { key: "open_at", label: "Open At (24h - HH:mm)", type: "time" },
            // { key: "close_at", label: "Close At (24h - HH:mm)", type: "time" },
            { key: "business_day_start_time", label: "Business Day Start (24h - HH:mm:ss)", type: "timeSec" },

        ],
    },

    {
        id: "system_advanced",
        title: "System / Advanced",
        readOnlyCard: true,
        layout: {
            cols: { base: 1, md: 2, lg: 4 },
            switchesCols: { base: 1, md: 2, lg: 3 },
            switchesBelow: true,
        },
        fields: [
            { key: "access_devices_count", label: "Access Devices Count", type: "readonly", readonly: true },
            { key: "port", label: "Port", type: "number", readonly: true },
            { key: "areas_count", label: "Areas Count", type: "readonly", readonly: true },
            { key: "branches_count", label: "Branches Count", type: "readonly", readonly: true },
        ],
    },
];