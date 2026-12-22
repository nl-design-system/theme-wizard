import * as z from 'zod';
import { TokensStudioDeprecatedSchema } from './tokens-studio-deprecated';

/** @see 5.2.3 Extensions https://www.designtokens.org/tr/drafts/format/#extensions */
export const ExtensionsSchema = z.record(z.string(), z.unknown());
export type Extensions = z.infer<typeof ExtensionsSchema>;

/** Adds an optional `$extensions` key to a group/token shape, same as tokens support natively. */
export const withGroupExtensions = <T extends z.ZodRawShape>(shape: T) => ({
  ...shape,
  $extensions: ExtensionsSchema.optional(),
});

export { BaseDesignTokenIdentifierSchema, type BaseDesignTokenIdentifier, type TokenPath } from './token-identifier';

export const BaseDesignTokenSchema = z.looseObject({
  /** @see 5.2.4 Deprecated https://www.designtokens.org/tr/drafts/format/#deprecated */
  // NOT SPEC-COMPLIANT: TokensStudioDeprecatedSchema is only accepted to support Tokens Studio users
  $deprecated: z.union([z.boolean(), z.string().trim(), TokensStudioDeprecatedSchema]).optional(),
  /** @see 5.2.1 Description https://www.designtokens.org/tr/drafts/format/#description */
  $description: z.string().trim().optional(),
  /** @see 5.2.3 Extensions https://www.designtokens.org/tr/drafts/format/#extensions */
  $extensions: ExtensionsSchema.optional(),
  /** @see 5.2.2 Type https://www.designtokens.org/tr/drafts/format/#type-0 */
  $type: z.string().trim().nonoptional(),
  $value: z.unknown().nonoptional(), // refine exact shape in concrete token types
});
export type BaseDesignToken = z.infer<typeof BaseDesignTokenSchema>;

const BaseDesignTokenPropertiesEnum = BaseDesignTokenSchema.keyof();
export type BaseDesignTokenProperty = z.infer<typeof BaseDesignTokenPropertiesEnum>;
export const BASE_DESIGN_TOKEN_PROPERTIES = BaseDesignTokenPropertiesEnum.options;
