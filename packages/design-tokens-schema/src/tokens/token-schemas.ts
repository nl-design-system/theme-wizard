import * as z from 'zod';
import { ColorTokenValidationSchema } from './color-token';
import { DimensionTokenSchema } from './dimension-token';
import { DurationTokenSchema } from './duration-token';
import { FontFamilyTokenSchema } from './fontfamily-token';
import { NumberTokenSchema } from './number-token';
import { ShadowTokenSchema } from './shadow-token';

/** Map each DTCG `$type` we have a dedicated schema for to that schema */
export const TOKEN_TYPE_SCHEMAS: Record<string, z.ZodType> = {
  color: ColorTokenValidationSchema,
  dimension: DimensionTokenSchema,
  duration: DurationTokenSchema,
  fontFamily: FontFamilyTokenSchema,
  number: NumberTokenSchema,
  shadow: ShadowTokenSchema,
};
