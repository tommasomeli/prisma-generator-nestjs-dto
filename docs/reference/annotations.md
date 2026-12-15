# Annotations

Triple-slash comments (`///`) above a model or field. Multiple annotations per target are fine.

## Built-in

| Target | Annotation                                  | Effect                                                                                |
| ------ | ------------------------------------------- | ------------------------------------------------------------------------------------- |
| model  | `@DtoIgnoreModel`                           | Skip the model entirely.                                                              |
| model  | `@DtoApiExtraModels(A, B)`                  | Emit `@ApiExtraModels(A, B)` on the entity class.                                     |
| field  | `@DtoReadOnly`                              | Exclude from Create and Update DTOs.                                                  |
| field  | `@DtoCreateHidden` / `@DtoUpdateHidden`     | Hide in Create / Update DTOs.                                                         |
| field  | `@DtoEntityHidden`                          | Hide in the Entity DTO (= API response).                                              |
| field  | `@DtoApiHidden`                             | Emit `@ApiHideProperty()` and exclude from the Entity DTO.                            |
| field  | `@DtoHidden`                                | Hide everywhere.                                                                      |
| field  | `@DtoCreateOptional` / `@DtoCreateRequired` | Force the field's presence/optionality in Create DTOs.                                |
| field  | `@DtoUpdateOptional` / `@DtoUpdateRequired` | Same, for Update DTOs.                                                                |
| field  | `@DtoOverrideType(<Type>)`                  | Override the TypeScript type. Auto-imports the matching generated model DTO if found. |
| field  | `@DtoOverrideApiPropertyType(<Type>)`       | Override only the Swagger `type` parameter.                                           |
| field  | `@DtoCreateValidateIf(<expr>)`              | Emit `class-validator`'s `@ValidateIf(<expr>)` in the Create DTO.                     |
| field  | `@DtoUpdateValidateIf(<expr>)`              | Same, for the Update DTO.                                                             |
| field  | `@Zod(<chain>)`                             | Zod mode: append a raw chain (`.min(2).trim()`) to the Create/Update field schema.    |
| field  | `@ZodOverride(<schema>)`                    | Zod mode: replace the field value schema (`z.string().email()`) everywhere.           |

## Custom (read by your plugins)

Any name declared in `extraAnnotations` is parsed the same way. The `params` array is pre-parsed: bare identifiers stay strings, numeric literals become numbers, `{ ... }` blocks stay as raw strings.

```prisma
/// @DtoAuditable("user_audit")
/// @DtoIndexed(5, { strategy: 'btree' })
model User { ... }
```

Inside a plugin:

```ts
const auditable = this.getAnnotation(model, 'DtoAuditable');
// auditable?.params[0] === 'user_audit'

const indexed = this.getAnnotation(model, 'DtoIndexed');
// indexed?.params === [5, "{ strategy: 'btree' }"]
```
