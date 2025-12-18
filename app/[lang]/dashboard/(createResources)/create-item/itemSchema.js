import { z } from "zod";
import {
  menuField,
  nameFields,
  descFields,
  imageField,
  statusFields,
  sectionIdSelect,
  offerStatusFields,
  menuItemId,
  itemForSizeSelect
} from "../../Schemas";

export const itemSchema = z.object({
  ...nameFields,
  ...descFields,
  ...imageField,
  ...statusFields,
  ...offerStatusFields,
  // ...itemForSizeSelect,
  ...menuItemId,
  ...sectionIdSelect,
});
