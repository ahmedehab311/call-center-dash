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
    { id: 1, label: "Late delivery" },
    { id: 2, label: "Wrong order" },
    { id: 3, label: "Missing items" },
    { id: 4, label: "Poor packaging" },
    { id: 5, label: "Rude staff" },
    { id: 6, label: "Other" },
];