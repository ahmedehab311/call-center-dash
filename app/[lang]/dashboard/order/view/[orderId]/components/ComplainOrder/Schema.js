import { z } from "zod";
// export const complaintSchema = z.object({
//     complaint: z
//         .object({
//             id: z.number(),
//             label: z.string(),
//         })
//         .nullable()
//         .refine((val) => val !== null, {
//             message: "Please select a complaint type",
//         }),
//     descText: z.string()
//         .min(1, { message: "Please describe your complaint" }),
//     titleOtherText: z
//         .string()
//         .min(1, { message: "Please describe title your complaint" }),
// }).refine(
//     (data) => {

//         if (data.complaint?.label === "Other") {
//             return data.titleOtherText && data.titleOtherText.trim().length > 0;
//         }
//         return true;
//     },
//     {
//         message: "Please describe your title complaint",
//         path: ["titleOtherText"],
//     }
// );
export const complaintSchema = z
    .object({
        complaint: z
            .object({
                id: z.number(),
                label: z.string(),
            })
            .nullable()
            .refine((val) => val !== null, {
                message: "Please select a complaint type",
            }),
        descText: z.string().min(1, { message: "Please describe your complaint" }),
        titleOtherText: z.string().optional(),
    })
    .superRefine((data, ctx) => {
        if (data.complaint?.label === "Other") {
            if (!data.titleOtherText || !data.titleOtherText.trim()) {
                ctx.addIssue({
                    path: ["titleOtherText"],
                    message: "Please describe your title complaint",
                });
            }
        }
    });

export const complaintOptions = [
    { id: 1, value: "Late delivery", label: "Late delivery" },
    { id: 2, value: "Wrong order", label: "Wrong order" },
    { id: 3, value: "Missing items", label: "Missing items" },
    { id: 4, value: "Poor packaging", label: "Poor packaging" },
    { id: 5, value: "Rude staff", label: "Rude staff" },
    { id: 6, value: "Other", label: "Other" },
];
