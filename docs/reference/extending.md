# Extending the output

The `extra*` config fields bind your own decorators, validators, imports, scalars and sub-generators to the generated DTOs. They share one declaration syntax and differ in **how the generator wires them in**.

## Declaration syntax

| Form                      | Where           | Type-safety | Example                                                               |
| ------------------------- | --------------- | ----------- | --------------------------------------------------------------------- |
| Inline `Name:path`        | `schema.prisma` | none        | `extraValidators = "IsUnique,IsStrongPassword:src/common/validators"` |
| `ImportDescriptor` object | `configFile`    | shape only  | `{ from: 'src/common/decorators', names: ['Trim'] }`                  |
| `from()` helpers          | `configFile`    | full        | `from(() => import('src/common/decorators'), ['Trim'])`               |

Inline groups: `Foo,Bar:path` (named), `* as X:path` (namespace), `default as X:path` (default); join multiple with `|`. The closure form `from(() => import('path'), names)` validates both the path and the named exports at compile time (the closure is never invoked at runtime, so module side effects never fire).

## `extraValidators` / `extraDecorators`: annotation-driven decorators

Bind any `@Annotation` placed on a `///` comment to a symbol imported from a user module. Same lookup, different intent: `extraValidators` for `class-validator` rules, `extraDecorators` for everything else (Swagger, `class-transformer`, custom NestJS metadata, ...). Pick the one that matches the override module (see [Override of built-in imports](/reference/extending#override-of-built-in-imports)).

```ts
extraValidators: from(() => import('src/common/validators'), ['IsUnique', 'IsStrongPassword']),
extraDecorators: from(() => import('src/common/decorators'), ['Trim', 'Sanitize'])
```

```prisma
model User {
  /// @IsUnique()
  email    String @unique
  /// @IsStrongPassword({ minLength: 10 })
  password String
  /// @Trim()
  /// @Sanitize('xss')
  name     String
}
```

If a local name **collides with a built-in symbol** (`IsBoolean`, `ApiProperty`, ...), the user module wins: see below.

## `extraImports`: symbols referenced inside annotation parameters

While `extraDecorators` / `extraValidators` resolve annotation **names**, `extraImports` resolves identifiers used **inside** annotation parameters (and inside `@DtoApiExtraModels(...)` at the model level). Declare the source module, the generator imports the symbol in every file that references it.

```prisma
/// @ApiProperty({ example: USER_EXAMPLE })
/// @Matches(USERNAME_REGEX)
name String
```

```ts
extraImports: [
    from(() => import('src/users/user.fixtures'), 'USER_EXAMPLE'),
    from(() => import('src/users/user.regex'), 'USERNAME_REGEX')
]
```

## `extraGenerators`: pluggable sub-generators

`BaseGenerator` subclasses that run alongside the built-ins. See [Plugin system](/guide/plugins) for the API and an end-to-end example. Re-exporting a built-in name (`CreateDtoGenerator`, `UpdateDtoGenerator`, `EntityGenerator`) **replaces** it. `.ts` / `.cts` / `.mts` / `.tsx` paths are loaded via [`jiti`](https://github.com/unjs/jiti) (no precompilation); everything else goes through native `require`.

```ts
extraGenerators: from('./generators/audit-generator.ts', ['AuditGenerator'])
```

## `extraScalars`: per-scalar overrides

Reroute a Prisma scalar to your own TS type, with optional Swagger metadata and an automatically-emitted import. Only available from a [`configFile`](/reference/configuration#config-file) (the schema block cannot express nested objects).

```ts
extraScalars: {
    Decimal: { ts: 'Decimal', from: 'decimal.js' },
    Json:    { ts: 'MyJson', from: 'src/json', apiType: 'Object' },
    BigInt:  { ts: 'bigint' } // no import needed for ambient types
}
```

- `ts`: TypeScript type used in field declarations.
- `from` *(optional)*: module to import `ts` from. When set, every DTO that references the scalar gets the import.
- `apiType` *(optional)*: value used in `@ApiProperty({ type: ... })`. Defaults to `() => ts` when `from` is set, `'<ts>'` otherwise.
- `format` *(optional)*: value used in `@ApiProperty({ format })`.

The built-in `Prisma.Json` / `Prisma.Decimal` import from `@prisma/client` is skipped automatically for any scalar the user has overridden. `typeOnly` *(optional)* renders the import as `import type { ts } from 'from'`; `format: ''` drops the Swagger `format` of the scalar. In Prisma 8 mode `Decimal` and `Json` have defaults (see [Prisma ORM 8](/guide/prisma-8)).

## `extraAnnotations`: custom annotation discovery

The parser is always on: any `@Name(args)` in a `///` comment ends up as `{ name, params }` on the `Field` / `Model`. `extraAnnotations` is the **discovery list** your plugins read from `this.config.extraAnnotations`: for warnings, iteration, feature toggles.

```ts
extraAnnotations: ['DtoAuditable', 'DtoIndexed']

// inside a plugin
const indexed = this.getAnnotation(field, 'DtoIndexed');
```

## Override of built-in imports

A descriptor exporting a name that collides with a symbol the generator would normally pull from a built-in module **wins** for that name only; unrelated symbols still come from the default.

| `extra*` field    | Default modules it can override                                               |
| ----------------- | ----------------------------------------------------------------------------- |
| `extraValidators` | `class-validator` (`IsBoolean`, `IsString`, `IsInt`, `IsOptional`, ...)       |
| `extraDecorators` | `@nestjs/swagger` (`ApiProperty`, `ApiExtraModels`, ...), `class-transformer` |
| `extraImports`    | `@prisma/client` (`Prisma`, enum types), generated relation DTOs              |
| `extraGenerators` | Built-in sub-generators (`CreateDtoGenerator`, `EntityGenerator`, ...)        |

```ts
// example: permissive IsBoolean that also accepts "true" / 1 from query strings
extraValidators: from(() => import('src/common/validators'), ['IsBoolean'])
```
