import { z } from "zod";
import {
  menuField,
  nameFields,
  descFields,
  imageField,
  statusFields,
  ParentSectionSelect,
  offerStatusFields,ItemSelect
} from "../Schemas";

export const itemSchema = z.object({
  ...nameFields,
  ...descFields,
  ...imageField,
  ...statusFields,
  ...offerStatusFields,
  ...menuField,
  ...ParentSectionSelect,
  ...ItemSelect
});
