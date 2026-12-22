# Prisma ORM 8

Prisma ORM 8 (developed as "Prisma Next") has no `prisma generate`, no `generator` block, no DMMF and no `@prisma/client`. The generator therefore reads the `contract.json` that `prisma contract emit` writes, through the same `prisma-generator-nestjs-dto` binary. Prisma 5-7 projects are unaffected: with no arguments the binary is still the Prisma generator of the [Quickstart](/guide/getting-started#quickstart).

> Prisma 8 itself needs a recent Node (`^22.18 || ^24.11 || >=26`). The generator's runtime still targets Node 18+.

## Install

```bash
npm i -D @tommasomeli/prisma-generator-nestjs-dto @prisma/orm-framework
```

`@prisma/orm-framework` (`>=8.0.0-rc.18`, optional peer) provides the PSL parser used to recover `///` annotations. `@prisma/generator-helper` is **not** needed. Keep your `prisma.config.ts` and `contract.prisma` as they are: nothing in them changes.

## Run

```bash
npx prisma contract emit    # writes contract.json + contract.d.ts next to contract.prisma
npx prisma-generator-nestjs-dto --contract ./src/prisma/contract.prisma --output ./generated --config ./nestjs-dto.config.ts
```

Wire both steps into `package.json` (the pattern used by [`examples/prisma8-nestjs`](https://github.com/tommasomeli/prisma-generator-nestjs-dto/blob/main/examples/prisma8-nestjs)):

```json
{
    "scripts": {
        "emit": "prisma contract emit",
        "generate": "prisma-generator-nestjs-dto --contract ./src/prisma/contract.prisma --output ./generated --config ./nestjs-dto.config.ts",
        "dev": "npm run emit && npm run generate"
    }
}
```

| Flag                           | Description                                                                                                                                           |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--contract <path>`            | `contract.json`, a `contract.prisma` file, a glob of `.prisma` files (quote it), a `prisma.config.ts` or a directory. Default: `prisma.config.{ts,mts,cts,js,mjs,cjs}` in the cwd, when present. |
| `--output <dir>`               | Output directory. Default: `<contract dir>/../generated/nestjs-dto`.                                                                                  |
| `--config <file>`              | Generator config file. Default: `nestjs-dto.config.{ts,mts,cts,js,mjs,cjs,json}` in the cwd.                                                          |
| `--prisma-config <file>`       | Alias of `--contract` for a `prisma.config.ts`.                                                                                                       |
| `-h, --help` / `-v, --version` | Help / version.                                                                                                                                       |

Exit codes: `0` ok, `1` failure (a missing `contract.json` suggests running `prisma contract emit`), `2` usage error. Set `DEBUG=1` for stack traces.

## Config file

There is no generator block, so every option comes from the config file, in the same [`GeneratorConfigFile`](/reference/configuration#config-file) format used with `configFile` (`outputType`, `outputStructure`, `extraScalars`, `extraGenerators`, `emitManifest`, ...). CLI flags win over the file.

```ts
// nestjs-dto.config.ts
import { type GeneratorConfigFile } from '@tommasomeli/prisma-generator-nestjs-dto';

export default {
    outputType: 'class',
    outputStructure: 'nestjs',
    fileNamingStrategy: 'kebab',
    swaggerDocs: true,
    emitManifest: true,
    extraAnnotations: ['Auditable']
} satisfies GeneratorConfigFile;
```

## Annotations

Keep writing `///` comments in `contract.prisma`. The generator re-reads the PSL files with Prisma's own parser (`@prisma/orm-framework/psl-parser/syntax`), because `contract.json` carries no documentation. All [existing annotations](/reference/annotations) (`@DtoHidden`, `@MaxLength(120)`, custom names in `extraAnnotations`, ...) work unchanged. Without `@prisma/orm-framework` installed you get one warning and no annotations.

## What differs from Prisma 5-7

| Prisma type | Prisma 8 mode                                                             | Notes                                                                |
| ----------- | ------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `Decimal`   | `string` (Swagger `format: 'decimal'`; `z.string()` in Zod mode)          | Prisma 8's application type; no `Prisma.Decimal` import.             |
| `Json`      | `JsonValue`, `import type` from `@prisma/orm-framework/utils/json`        | No `Prisma.JsonValue` import.                                        |
| `DateTime`  | `Date` + `@IsDateString`                                                  | Unchanged: HTTP carries ISO strings. String-backed temporal codecs (`pg/timestamptz-string@1`, `pg/date-string@1`, `pg/time-string@1`, ...) are treated as `DateTime` for DTO purposes. |
| `BigInt`    | `bigint`                                                                  | Numeric defaults render as `BigInt(n)`.                              |
| Enums       | local files in `<output>/enums/<name>.enum.ts`                            | No `@prisma/client`; numeric members (`Low = 0`) are supported; defaults render as members (`Role.USER`). Zod mode emits `z.enum({...})` for numeric enums. Native Postgres enums (`pg/enum@1`, as written by `prisma contract infer` or from Prisma 7 schemas) are read from the contract's storage value sets. |
| Native types | Zod mode: `VarChar(255)` -> `.max(255)`, `Uuid` -> `z.guid()` ([details](/guide/zod#field-mapping)) | Only PostgreSQL is covered by tests; SQLite and MongoDB codec tables are empty for now. |

All of the scalar defaults can be overridden through [`extraScalars`](/reference/extending#extrascalars-per-scalar-overrides) (including `typeOnly: true` for `import type`, and `format: ''` to drop the Swagger format). `emitManifest` inlines the `ModelName` union instead of importing `Prisma.ModelName`.

**Value objects.** A Prisma 8 `type` block is emitted as its own entity plus `Create<Type>Dto` / `Update<Type>Dto` under `<output>/<type>/`. Parent fields reference it with `@ValidateNested()` and `@Type(() => ...)`: the entity type in the entity, `Create<Type>Dto` in Create DTOs, `Update<Type>Dto` in Update DTOs. Value objects are not part of the manifest `ModelName` union.

**Unsupported codecs.** Fields with a codec the generator does not know (e.g. `pg/vector@1`, extension types) are typed `unknown` in the entity, dropped from Create/Update DTOs, and reported with one warning. Map them with `extraScalars`, whose keys may be full codec ids:

```ts
extraScalars: {
    'pg/vector@1': { ts: 'number[]' }
}
```

## Limitations

- `contract.ts` (TypeScript authoring) is supported, but it has no doc comments, so there are no annotations. A config-file `annotations` map is planned as a follow-up.
- `@@base` inheritance and `@@discriminator` are not supported: child models are emitted flat, with a warning.
- `N:M` relations are rendered as lists on both sides; union field types become `Unsupported`.
- With several namespaces, bare model names are used and prefixed only on collision.

## Version pinning

Prisma 8 RC packages are not version-locked to each other, and a mismatch fails with misleading contract errors (`CONTRACT.PACK_CONTRIBUTION_INVALID`, `Invalid authoring type constructor "sql.String"`). Pin exact versions. The pair verified on 2026-10-17 is `prisma@8.0.0-rc.23` + `@prisma/orm-postgres@8.0.0-rc.18`.

A runnable NestJS 12 + Swagger project, with a CI job (`prisma8-e2e`, non-blocking until GA) that runs emit, generate and typecheck on Node 22 and 24, lives in [`examples/prisma8-nestjs`](https://github.com/tommasomeli/prisma-generator-nestjs-dto/blob/main/examples/prisma8-nestjs). Design notes: [`docs/prisma-8-plan.md`](https://github.com/tommasomeli/prisma-generator-nestjs-dto/blob/main/docs/prisma-8-plan.md).
