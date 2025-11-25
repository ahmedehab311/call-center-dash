import { z } from "zod";
import {
  menuField,
  nameFields,
  descFields,
  imageField,
  statusFields,
  ParentSectionSelect, ItemSelect
} from "../Schemas";
export const sectionSchema = z.object({
  ...nameFields,
  ...descFields,
  ...statusFields,
  ...menuField,
  ...ParentSectionSelect,
  ...ItemSelect,
  ...imageField,
});
