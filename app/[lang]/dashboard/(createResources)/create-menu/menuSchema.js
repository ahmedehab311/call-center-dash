import { z } from "zod";
import { defaultFields, nameFields } from "../../Schemas";
import { descFields } from "../../Schemas";
import { restaurantField } from "../../Schemas";
import { imageField } from "../../Schemas";
import { statusFields } from "../../Schemas";
export const menuSchema = z.object({
  ...nameFields,
  ...descFields,
  ...imageField,
  ...statusFields,
  ...restaurantField,
  ...defaultFields
});
