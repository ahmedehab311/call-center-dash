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

export const ParentSectionSelect = {
  parent: z
    .object({
      value: z.number(),
      label: z.string(),
    })
    .optional()
    .nullable(),
};


export const sectionIdSelect = {
  section_id: z.object(
    {
      value: z.number(),
      label: z.string(),
    },
    {
      required_error: "Section is required",
      invalid_type_error: "Section is required",
    }
  ),
};
export const ItemSelect = {
  item: z.number({
    required_error: "Section is required",
  }),
};
export const itemForSizeSelect = {
  item_id: z.object(
    {
      value: z.number(),
      label: z.string(),
    },
    {
      required_error: "Item is required",
      invalid_type_error: "Item is required",
    }
  ),
};

export const posSectionId = {
  pos_section_id: z.preprocess(
    (val) => (val === "" || val == null ? undefined : Number(val)),
    z.number().optional()
  )
};

// export const menuItemId = {
//   menu_item_id: z.preprocess(
//     (val) => (val === "" || val == null ? undefined : Number(val)),
//     z.string().optional()
//   )
// };
export const menuItemId = {
  menu_item_id: z.string().optional()
};

export const imageField = {
  image: z.union([z.instanceof(File), z.string()]).optional(),
};

export const statusFields = {
  status: z.union([z.literal(1), z.literal(0)]).default(1),
};
export const defaultFields = {
  default: z.union([z.literal(1), z.literal(0)]).default(1),
};

export const offerStatusFields = {
  offer: z.union([z.literal(1), z.literal(0)]).default(0),
};
export const pricesSizes = {
  prices: z
    .record(
      z.number().min(0, "Price must be >= 0").or(z.nan())
    )
    .optional(),
};
