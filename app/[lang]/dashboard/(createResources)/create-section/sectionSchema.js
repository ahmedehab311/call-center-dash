import { z } from "zod";
import {
  menuField,
  nameFields,
  descFields,
  imageField,
  statusFields,
  ParentSectionSelect,
  posSectionId
} from "../../Schemas";
export const sectionSchema = z.object({
  ...nameFields,
  ...descFields,
  ...statusFields,
  ...menuField,
  ...ParentSectionSelect,
  ...posSectionId,
  ...imageField,
});
