# Configuration

Options are set in the `generator` block of `schema.prisma` or in an external config file. On Prisma ORM 8 there is no generator block, so every option comes from the config file (see [Prisma ORM 8](/guide/prisma-8)).

## Generator options

| Option               | Type                        | Default                       | Description                                                                                                                                     |
| -------------------- | --------------------------- | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `output`             | string                      | `../src/generated/nestjs-dto` | Destination directory.                                                                                                                          |
| `configFile`         | string                      | -                             | Path to an external `.ts` / `.cts` / `.mts` / `.js` / `.cjs` / `.mjs` / `.json` config file (Prisma 5-7; on Prisma 8 pass `--config` to the CLI instead). See [Config file](/reference/configuration#config-file). |
| `outputType`         | `class` | `interface` | `zod` | `class`                 | TypeScript classes (with decorators), plain interfaces, or Zod schemas (see [Zod mode](/guide/zod)).                                             |
| `outputStructure`    | `nestjs` | `flat`           | `nestjs`                      | `nestjs` puts each model in its own folder, `flat` keeps everything in `output`.                                                                |
| `fileNamingStrategy` | `camel` | `snake` | `kebab` | `camel`                       | File name casing.                                                                                                                               |
| `reExport`           | `"true"` | `"false"`        | `"false"`                      | Emit `index.ts` barrels.                                                                                                                        |
| `classValidator`     | `"true"` | `"false"`        | `"false"`                      | Emit `class-validator` decorators.                                                                                                              |
| `swaggerDocs`        | `"true"` | `"false"`        | `"false"`                      | Emit `@nestjs/swagger` `@ApiProperty` decorators.                                                                                               |
| `prettier`           | `"true"` | `"false"`        | `"false"`                     | Format the output with Prettier (auto-resolves config).                                                                                         |
| `schemaDir`          | string                      | -                             | Directory of additional `.prisma` files to scan for `@ignore`d fields.                                                                          |
| `emitManifest`       | `"true"` | `"false"`        | `"false"`                     | Emit `manifest.ts` and `model-entity-map.ts` alongside the DTOs.                                                                                |
| `extraGenerators`    | string | string[]           | -                             | Additional sub-generators. See [Plugin system](/guide/plugins).                                                              |
| `extraAnnotations`   | string | string[]           | -                             | Names of user-defined annotations consumed by custom sub-generators.                                                                            |
| `extraDecorators`    | string | string[]           | -                             | Field-level decorators triggered by matching `@Annotation` names. See [Extending the output](/reference/extending).                                        |
| `extraValidators`    | string | string[]           | -                             | Same as `extraDecorators`, also drives `class-validator` override-by-name.                                                                      |
| `extraImports`       | string | string[]           | -                             | Imports referenced **inside annotation parameters** (e.g. `@ApiProperty({ example: USER_EXAMPLE })`).                                           |
| `extraScalars`       | object (configFile only)    | -                             | Per-scalar overrides for TS type, Swagger `type`/`format`, and the imported module. See [Extending the output](/reference/extending).                      |
| `zodMeta`            | `"true"` | `"false"`        | `"true"`                      | Zod mode: add `.meta({ id })` to every schema (stable OpenAPI component names).                                                                 |
| `zodMessageStrategy` | `key` | `expression` | `none` | `key`                    | Zod mode: how expression messages (`i18nValidationMessage('k')`) are rendered.                                                                  |
| `zodCodecs`          | `"true"` | `"false"`        | `"false"`                     | Zod mode: decode `DateTime` / `BigInt` / `Bytes` to `Date` / `bigint` / `Uint8Array` with Zod codecs instead of JSON wire types.                |

> `extra*` options accept simple strings in `schema.prisma`. Anything more elaborate (arrays, descriptors, mixed forms) belongs in a [`configFile`](/reference/configuration#config-file): Prisma's generator block does not support multi-line arrays or nested objects.

## Config file

```prisma
generator nestjsDto {
  provider   = "prisma-generator-nestjs-dto"
  output     = "../generated"
  configFile = "../nestjs-dto.config.ts"
}
```

```ts
// nestjs-dto.config.ts
import { from, fromNamespace, type GeneratorConfigFile } from '@tommasomeli/prisma-generator-nestjs-dto';

export default {
    extraValidators: from(() => import('src/common/validators'), ['IsUnique', 'IsStrongPassword']),
    extraImports: [
        fromNamespace('src/common/constants', 'CONSTANTS'),
        from(() => import('src/users/user.fixtures'), 'USER_EXAMPLE')
    ],
    extraDecorators: from(() => import('src/common/decorators'), ['Trim', 'Sanitize']),
    extraAnnotations: ['DtoAuditable', 'DtoIndexed']
} satisfies GeneratorConfigFile;
```

- Path resolved against the schema location first, then the cwd. `.ts` / `.cts` / `.mts` use [`jiti`](https://github.com/unjs/jiti) (no precompilation); `.js` / `.cjs` / `.mjs` / `.json` use `require`.
- `export default` or `export const config = ...` are both accepted. Values override the schema for the same key.
- Relative `from` paths (`./my-validators`, `../shared/lib`) are anchored to the config file's directory and rewritten relative to each emitted file. Bare specifiers, TS path aliases (`src/...`), and absolute paths pass through unchanged.

A runnable end-to-end example (`configFile`, custom `@Auditable` annotation, TS plugin, `afterAll` aggregation) lives under [`examples/blog/`](https://github.com/tommasomeli/prisma-generator-nestjs-dto/blob/main/examples/blog).

## Manifest output

`emitManifest = "true"` emits two extra files in `output`:

- `manifest.ts`: `PrismaManifest: Record<Prisma.ModelName, { primaryKey, entityFields, relations }>`. Useful for `select` builders, audit middleware, RBAC field lists.
- `model-entity-map.ts`: type-only `ModelEntityMap: Prisma.ModelName -> EntityClass`. Useful for typing dynamic select paths.

Both honour `fileNamingStrategy` and `outputStructure`. In Zod mode and in Prisma 8 mode there is no `@prisma/client`, so the `ModelName` union is inlined.
