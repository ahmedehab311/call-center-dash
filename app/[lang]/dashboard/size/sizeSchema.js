import { z } from "zod";
import {
  nameFields,
  imageField,
  statusFields,
  itemForSizeSelect,
  pricesSizes,
  menuItemId
} from "../Schemas";
export const sizeShcema = z.object({
  ...nameFields,
  ...itemForSizeSelect,
  // ...pricesSizes,
  ...menuItemId,
  ...statusFields,
  ...imageField,
});
