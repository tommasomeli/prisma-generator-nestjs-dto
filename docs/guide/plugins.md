# Plugin system

A plugin is a class extending `BaseGenerator`. The base class hands you the parsed model graph, the user config, and the import-merging machinery used by the built-in generators, so a plugin stays short, plugs into the same pipeline, and emits any TypeScript file. Register the annotations it recognises via `extraAnnotations` (the parser is always on; this is the discovery list `this.config.extraAnnotations` exposes).

## Basic example: transform a `Model` and reuse the built-in renderer

The shortest plugin filters/transforms a `Model` and lets `getTemplate(...)` do the rest. This is equivalent to the built-in **`EntityDtoGenerator`** (which uses the exported `selectEntityFields(model)` helper; `selectCreateFields` / `selectUpdateFields` expose the Create/Update rules too):

```ts
import { isEntityHidden } from '../annotations';
import { BaseGenerator } from '../base-generator';
import { Field, File, Model } from '../types';

export default class EntityDtoGenerator extends BaseGenerator {
    filePrefix = '';
    fileSuffix = '.entity';
    classPrefix = '';
    classSuffix = '';

    async generate(): Promise<File[]> {
        return this.models.map((model) => {
            const filteredFields = model.fields.filter((field: Field) => !isEntityHidden(field));
            const processedModel: Model = { ...model, fields: filteredFields as Field[] };
            const outputPath = this.getPath(model);
            return {
                path: outputPath,
                content: this.getTemplate({ model: processedModel, classValidator: false, outputPath })
            };
        });
    }
}
```

`isEntityHidden` respects `@DtoHidden` / `@DtoEntityHidden` / `@DtoApiHidden`. `getTemplate({ classValidator: false })` opts the entity out of `class-validator` decorators while keeping Swagger ones.

## Advanced example: `GqlDtoGenerator`

Opt-in GraphQL plugin: emits a `@nestjs/graphql` `@ObjectType` for every model annotated with `@GqlObjectType`, reacts to `@GqlField` / `@GqlHidden`, honours the built-in `@DtoIgnoreModel` / `@DtoHidden` / `@DtoEntityHidden`, and reuses `addImport` / `formatImports` for import management:

```ts
// my-generators/gql-generator.ts
import {
    BaseGenerator,
    DTO_ENTITY_HIDDEN,
    DTO_HIDDEN,
    DTO_IGNORE_MODEL,
    Field,
    File,
    ImportType,
    Model
} from '@tommasomeli/prisma-generator-nestjs-dto';

const PRISMA_TO_GQL_SCALAR: Record<string, string> = {
    String: 'String', Boolean: 'Boolean', Int: 'Int', BigInt: 'Int',
    Float: 'Float', Decimal: 'Float', DateTime: 'Date', Json: 'GraphQLJSON'
};
const PRIMITIVE_GQL_TYPES = new Set(['ID', 'Int', 'Float']);

export class GqlDtoGenerator extends BaseGenerator {
    filePrefix = '';
    fileSuffix = '.gql';
    classPrefix = '';
    classSuffix = '';

    async generate(): Promise<File[]> {
        return this.models
            .filter((model) => this.hasAnnotation(model, 'GqlObjectType') && !this.hasAnnotation(model, DTO_IGNORE_MODEL))
            .map((model) => this.renderModel(model));
    }

    private renderModel(model: Model): File {
        const typeName = String(this.getAnnotation(model, 'GqlObjectType')?.params?.[0] ?? model.name);
        const visibleFields = model.fields.filter(
            (f) => !this.hasAnnotation(f, 'GqlHidden') && !this.hasAnnotation(f, DTO_HIDDEN) && !this.hasAnnotation(f, DTO_ENTITY_HIDDEN)
        );
        const outputPath = this.getPath(model);

        const imports: ImportType[] = [];
        const gqlSymbols = new Set<string>(['ObjectType', 'Field']);

        const fieldLines = visibleFields.map((f) => {
            const gqlType = this.gqlTypeOf(f);
            if (PRIMITIVE_GQL_TYPES.has(gqlType)) gqlSymbols.add(gqlType);

            if (f.kind === 'object') {
                const related = this.models.find((m) => m.name === f.type);
                if (related && this.hasAnnotation(related, 'GqlObjectType')) {
                    this.addImport(imports, { from: this.getImportPath(related, outputPath), destruct: [f.type] });
                }
            } else if (f.kind === 'enum') {
                this.addImport(imports, { from: '@prisma/client', destruct: [f.type] });
            }

            return this.renderField(f, gqlType);
        });

        this.addImport(imports, { from: '@nestjs/graphql', destruct: [...gqlSymbols] });

        return {
            path: outputPath,
            content: `${this.formatImports(imports, outputPath)}

@ObjectType('${typeName}')
export class ${typeName} {
${fieldLines.join('\n\n')}
}
`
        };
    }

    private renderField(f: Field, gqlType: string): string {
        const ref = f.isList ? `[${gqlType}]` : gqlType;
        const opts = !f.isRequired ? ', { nullable: true }' : '';
        const tsBase = f.kind === 'object' || f.kind === 'enum' ? f.type : this.tsScalar(f.type);
        const tsType = `${tsBase}${f.isList ? '[]' : ''}${f.isRequired ? '' : ' | null'}`;
        return `    @Field(() => ${ref}${opts})\n    ${f.name}${f.isRequired ? '!' : '?'}: ${tsType};`;
    }

    private gqlTypeOf(f: Field): string {
        const forced = this.getAnnotation(f, 'GqlField')?.params?.[0] as string | undefined;
        if (forced) return forced;
        if (f.isId && (f.type === 'Int' || f.type === 'String')) return 'ID';
        if (f.kind === 'enum' || f.kind === 'object') return f.type;
        return PRISMA_TO_GQL_SCALAR[f.type] ?? f.type;
    }

    private tsScalar(t: string): string {
        return t === 'Boolean' ? 'boolean' : t === 'Int' || t === 'Float' ? 'number' : t === 'DateTime' ? 'Date' : t === 'Json' ? 'unknown' : 'string';
    }
}
```

Annotate the Prisma schema and wire the plugin from the `configFile`:

```prisma
/// @GqlObjectType("User")
model User {
  /// @GqlField(ID)
  id           Int    @id @default(autoincrement())
  email        String @unique
  name         String
  /// @GqlHidden
  passwordHash String
  posts        Post[]
}

/// @GqlObjectType("Post")
model Post {
  id       Int    @id @default(autoincrement())
  title    String
  author   User   @relation(fields: [authorId], references: [id])
  authorId Int
}
```

```ts
// nestjs-dto.config.ts
export default {
    extraAnnotations: ['GqlObjectType', 'GqlField', 'GqlHidden'],
    extraGenerators: from('./dist/my-generators/gql-generator.cjs', ['GqlDtoGenerator'])
} satisfies GeneratorConfigFile;
```

Plugins are loaded with `require()` from the cwd: point at a **compiled JS/CJS** file. A plugin re-exporting a built-in name (`CreateDtoGenerator`, `EntityGenerator`, `UpdateDtoGenerator`; in Zod mode `ZodSupportGenerator`, `CreateZodGenerator`, `EntityZodGenerator`, `UpdateZodGenerator`) **replaces** it in the registry.

`npx prisma generate` emits one file per opted-in model:

```ts
// src/generated/nestjs-dto/user/user.gql.ts
import { Post } from '../post/post.gql';
import { ObjectType, Field, ID } from '@nestjs/graphql';

@ObjectType('User')
export class User {
    @Field(() => ID)
    id!: number;
    @Field(() => String)
    email!: string;
    @Field(() => String)
    name!: string;
    @Field(() => [Post])
    posts!: Post[];
}
```

`passwordHash` is dropped (`@GqlHidden`), `id` becomes `ID` (`@GqlField(ID)`), and the `Post` import is resolved relative to the emitted file by `formatImports`. Drop `@GqlObjectType` on `Post` and the `posts` field stays but the import is omitted (guard in `renderModel`).

## Types used by plugins

All plugin-facing types are re-exported from the package root; full shapes live in `dist/index.d.ts`. The fields you'll touch most:

- **`Annotation`**: `{ name, params }`. `name` is the bare identifier (no `@`); `params` is pre-parsed (numbers stay numbers, identifiers stay strings, `{ ... }` literals stay raw).
- **`Field`**: `name`, `type`, `kind` (`'scalar' | 'object' | 'enum' | 'unsupported'`), `isList`, `isRequired`, `isId`, `isUnique`, `annotations`, plus the usual Prisma relation metadata.
- **`Model`**: `name`, `fields`, `annotations`, `primaryKey`, `uniqueFields`.
- **`File`**: `{ path, content }`, what your `generate()` returns.
- **`ImportType`**: `{ from, destruct?, alias? }`, what `addImport` / `formatImports` consume.

`this.config.extraValidators` / `extraDecorators` / `extraImports` are pre-parsed into `ImportType[]`; `this.config.extraAnnotations` is the registered `string[]`.

## `BaseGenerator` API at a glance

| Member                                                               | Kind     | Purpose                                                                                                                                                                       |
| -------------------------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `this.models: Model[]`                                               | property | All non-`@DtoIgnoreModel` models, with parsed `annotations` on each `Field` / `Model`.                                                                                        |
| `this.config: GeneratorConfig`                                       | property | Resolved config: paths, output options, parsed `extraDecorators` / `extraValidators` / `extraImports` / `extraAnnotations`.                                                   |
| `this.options: GeneratorOptions`                                     | property | Raw Prisma `GeneratorOptions` (incl. DMMF): for advanced use cases.                                                                                                          |
| `filePrefix` / `fileSuffix` / `classPrefix` / `classSuffix`          | abstract | Naming hooks every subclass must declare.                                                                                                                                     |
| `generate(): Promise<File[]>`                                        | abstract | Your plugin's body. Return one or more `{ path, content }` entries.                                                                                                           |
| `applyDefaults: boolean`                                             | property | Whether `getTemplate` renders Prisma defaults as property initializers and Swagger `default`s. `true` by default, `false` in `UpdateDtoGenerator`.                              |
| `beforeAll(models): Promise<void>`                                   | method   | Optional pre-pass invoked once before any `generate()`. Receives the **shared** `Model[]`; mutating it is visible to every later hook and `generate()` call. Defaults to no-op. |
| `afterAll(files): Promise<File[] \| void>`                           | method   | Optional post-pass invoked once after every `generate()`. Receives the full list of files produced in the run; return a non-empty `File[]` to append more files (barrels, audit reports, schema exports). |
| `getAnnotation(target, name)`                                        | method   | Returns `Annotation \| undefined` (with `.params`) for any field/model.                                                                                                       |
| `hasAnnotation(target, name)`                                        | method   | Boolean form of the above.                                                                                                                                                    |
| `getPath(model, relativeFrom?)`                                      | method   | Output path for a model on disk (with `.ts`). Pass the current file's path as `relativeFrom` to get a relative path.                                                          |
| `getImportPath(model, fromOutputPath?)`                              | method   | Same as `getPath` but stripped of the `.ts` extension: use it when building an `ImportType.from` that references a peer-generated file.                                      |
| `getModelName(name)`                                                 | method   | Applies the configured naming strategy (`camel` / `snake` / `kebab`) to a model name.                                                                                         |
| `addImport(imports, next)`                                           | method   | Merges an `ImportType` into an array (dedup + alias/destruct separation, same rules as the built-in pipeline).                                                                |
| `formatImports(imports, outputPath?)`                                | method   | Renders an `ImportType[]` as a multi-line `import ... from '...'` block. Rewrites absolute paths relative to `outputPath` and strips `.ts` / `.mts` / `.cts` / `.tsx`.        |
| `getTemplate({ model, classValidator?, swaggerDocs?, outputPath? })` | method   | Renders the full class body (imports + decorators + fields) you'd get from a built-in generator. Useful as escape hatch when your plugin only needs to **transform** a model. |

> **Naming gotcha.** Built-in barrel emission and the `re-export` machinery assume your plugin's `fileSuffix` ends with a single segment matching the file's role (`.entity`, `.dto`, `.gql`, ...). If you pick an unusual or empty suffix and use `reExport: "true"`, you may see duplicate `export * from './foo';` lines in the per-model `index.ts` when two generators land on the same path. Choose distinct suffixes (`.audit`, `.cqrs.command`, ...) or set `reExport: "false"` and emit your own barrel from `afterAll` to avoid the collision.
