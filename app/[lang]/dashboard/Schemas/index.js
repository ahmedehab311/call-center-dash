import { z } from "zod";

export const nameFields = {
  enName: z.string().min(3, "English name is required"),
  arName: z.string().optional(),
};
export const menuItemIdields = {
  menuItemId: z.number().nullable().optional(),
};

// fields/descFields.js
export const descFields = {
  enDesc: z.string().optional(),
  arDesc: z.string().optional(),
};

// fields/restaurantField.js
export const restaurantField = {
  restaurant_id: z
    .object({
      value: z.number(),
      label: z.string(),
    })
    .nullable()
    .refine((val) => val !== null, {
      message: "Restaurant is required",
    }),
};
// fields/menuField.js

export const menuField = {
  menu_id: z
    .object({
      value: z.number(),
      label: z.string(),
    })
    .nullable()
    .refine((val) => val !== null, {
      message: "Menu is required",
    }),
};
// fields/menuField.js
export const ParentSectionSelect = {
  parent: z
    .object({
      value: z.number(),
      label: z.string(),
    })
    .nullable().optional(),
};
export const ItemSelect = {
  item: z.array(
    z.object({
      value: z.number(),
      label: z.string(),
    })
  ).optional().nullable()
}
export const itemForSizeSelect = {
  itemForSize: z
    .object({
      value: z.number(),
      label: z.string(),
    })
    .nullable(),
};

export const posSectionId = {
  pos_section_id: z
    .preprocess(
      (val) => val === "" || val === null ? undefined : Number(val),
      z.number().optional()
    ),
};

// fields/imageField.js
export const imageField = {
  image: z.union([z.instanceof(File), z.string()]).optional(),
};

// fields/statusField.js
export const statusFields = {
  status: z.union([z.literal(1), z.literal(0)]).default(1),
};
export const defaultFields = {
  default: z.union([z.literal(1), z.literal(0)]).default(1),
};

export const offerStatusFields = {
  offer: z.union([z.literal(1), z.literal(2)]).default(1),
};
export const pricesSizes = {
  prices: z
    .record(
      z.number().min(0, "Price must be >= 0").or(z.nan())
    )
    .optional(),
};
