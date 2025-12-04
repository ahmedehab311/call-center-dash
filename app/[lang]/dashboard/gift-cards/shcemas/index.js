import { z } from "zod";

export const cardCode = (existingCardNumbers) => ({
    cardCode: z
        .string()
        .regex(/^\d{6}$/, "Card Code must be exactly 6 digits")
        .refine(
            (val) => !existingCardNumbers.includes(val),
            "This Card Number already exists"
        ),
});

export const cardsbalance = {
    cardsbalance: z.preprocess(
        (val) => {
            if (val === "" || val === null || val === undefined) {
                return undefined;
            }
            const num = Number(val);
            return isNaN(num) ? undefined : num;
        },
        z
            .number({ required_error: "Card Balance is required" })
            .min(0.01, "Card Balance must be greater than 0")
            .refine(
                (val) => /^\d{1,3}(\.\d{1,2})?$/.test(val.toFixed(2)),
                { message: "Must be a valid decimal like 123.45" }
            )
    ),

};

export const count = {
    count: z.preprocess(
        (val) => {
            if (val === "" || val === null || val === undefined) {
                return undefined;
            }
            const num = Number(val);
            return isNaN(num) ? undefined : num;
        },
        z
            .number({ required_error: "Count is required" })
            .min(1, "Count must be at least 1")
            .max(200, "Count cannot exceed 500")
    ),
};

export const cardsGroup = {
    cardsGroup: z
        .string({ required_error: "Cards Group is required" })
        .min(1, "Cards Group is required"),

};

export const expiredAt = {
    expiredAt: z
        .string({ required_error: "Expired date is required" })
        .min(1, "Expired date is required")
        .refine(
            (value) => !isNaN(new Date(value).getTime()),
            "Invalid date format"
        )
        .refine(
            (value) => new Date(value).getTime() > Date.now(),
            "Expired date must be a future date"
        )

};

