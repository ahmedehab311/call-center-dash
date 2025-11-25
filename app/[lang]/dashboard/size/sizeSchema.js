import { z } from "zod";
import {
  nameFields,
  imageField,
  statusFields,
  itemForSizeSelect,
  menuItemIdields,
  pricesSizes
} from "../Schemas";
export const sizeShcema = z.object({
  ...nameFields,
  ...itemForSizeSelect,
  ...pricesSizes,
  ...menuItemIdields,
  ...statusFields,
  ...imageField,
});
