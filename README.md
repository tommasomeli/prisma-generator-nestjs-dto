<div align="center">

# Prisma Generator NestJS DTO

[![npm version](https://img.shields.io/npm/v/@tommasomeli/prisma-generator-nestjs-dto.svg)](https://www.npmjs.com/package/@tommasomeli/prisma-generator-nestjs-dto)
[![license](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/tommasomeli/prisma-generator-nestjs-dto/blob/main/LICENSE)
[![Prisma community generator](https://img.shields.io/badge/Prisma-community%20generator-2D3748?logo=prisma)](https://www.prisma.io/docs/orm/prisma-schema/overview/generators#community-generators)
[![Buy me a coffee](https://img.shields.io/badge/Buy%20me%20a%20coffee-FFDD00?logo=buy-me-a-coffee&logoColor=black)](https://buymeacoffee.com/tommasomeli)

A Prisma generator for NestJS DTOs (Prisma 5-7 and **Prisma ORM 8**) with first-class **plugin** and **annotation** APIs.<br/>
Emits `Create*Dto` / `Update*Dto` / `*Entity` classes with `class-validator` + `@nestjs/swagger` decorators, or framework-free **Zod 4 schemas** (`outputType = "zod"`), then gets out of your way.

</div>

## Features

- **Prisma ORM 8 support**: a CLI that reads the `contract.json` written by `prisma contract emit`, keeps `///` annotations, and emits `@prisma/client`-free DTOs (see [Prisma ORM 8](https://tommasomeli.github.io/prisma-generator-nestjs-dto/guide/prisma-8)).
- **Zod mode** (`outputType = "zod"`): plain Zod 4 schemas + inferred types for a shared contracts package, consumable by NestJS (`nestjs-zod`, OpenAPI included) and by frontends (react-hook-form) alike.
- **Pluggable sub-generators**: drop in any `BaseGenerator` subclass next to the built-in DTOs (`extraGenerators`). TypeScript plugin files are loaded directly via `jiti`, no precompilation needed.
- **Lifecycle hooks**: optional `beforeAll(models)` / `afterAll(files)` on every generator for shared pre/post-passes (model mutation, aggregated barrels, audit reports).
- **Custom annotations**: register `@MyAnnotation(args)` names and read them inside your plugins (`extraAnnotations`).
- **Per-name override of built-in imports**: swap `@IsBoolean` for a permissive variant without touching the DTOs.
- **Scalar overrides** (`extraScalars`): reroute Prisma scalars (`Decimal`, `Json`, ...) to your own TS types + import + Swagger metadata.
- **Type-safe external config**: `.ts` / `.json` config with `from()` / `fromNamespace()` helpers that validate paths and named exports at compile time.
- **Annotation-driven decorators / validators / imports**: bind any `///` annotation to a user module via `extraDecorators` / `extraValidators` / `extraImports`.
- **Optional runtime manifest** (`emitManifest`) for select builders, audit middleware, RBAC field lists.
- **Auto-imports** for `@DtoOverrideType`, relation DTOs and annotation arguments: emitted files are always self-contained.

## Documentation

Full documentation: **[tommasomeli.github.io/prisma-generator-nestjs-dto](https://tommasomeli.github.io/prisma-generator-nestjs-dto/)**

- [Getting started](https://tommasomeli.github.io/prisma-generator-nestjs-dto/guide/getting-started)
- [Prisma ORM 8](https://tommasomeli.github.io/prisma-generator-nestjs-dto/guide/prisma-8)
- [Zod mode](https://tommasomeli.github.io/prisma-generator-nestjs-dto/guide/zod)
- [Plugin system](https://tommasomeli.github.io/prisma-generator-nestjs-dto/guide/plugins)
- [Configuration](https://tommasomeli.github.io/prisma-generator-nestjs-dto/reference/configuration)
- [Annotations](https://tommasomeli.github.io/prisma-generator-nestjs-dto/reference/annotations)
- [Extra features](https://tommasomeli.github.io/prisma-generator-nestjs-dto/reference/extra-features)
- [External config file](https://tommasomeli.github.io/prisma-generator-nestjs-dto/reference/config-file)
- [Manifest output](https://tommasomeli.github.io/prisma-generator-nestjs-dto/reference/manifest)
- [Comparison](https://tommasomeli.github.io/prisma-generator-nestjs-dto/comparison)

## Install

```bash
npm i -D @tommasomeli/prisma-generator-nestjs-dto
```

Peers (all optional): `@prisma/generator-helper >= 5` (Prisma 5-7), `@prisma/orm-framework >= 8.0.0-rc.18` (Prisma 8), `prettier >= 3`, `zod ^4.1` (consumers of the Zod mode output).

## Quickstart

### Prisma 5-7

```prisma
generator nestjsDto {
  provider = "prisma-generator-nestjs-dto"
  output   = "../src/generated/nestjs-dto"
}
```

```bash
npx prisma generate
```

For every model `User` you get:

```
src/generated/nestjs-dto/
  user/
    user.entity.ts
    create-user.dto.ts
    update-user.dto.ts
    index.ts
  index.ts
```

### Prisma ORM 8

```bash
npm i -D @tommasomeli/prisma-generator-nestjs-dto @prisma/orm-framework
npx prisma contract emit
npx prisma-generator-nestjs-dto --contract ./src/prisma/contract.prisma --output ./generated
```

Options, Zod mode and plugins are covered in the [documentation](https://tommasomeli.github.io/prisma-generator-nestjs-dto/).

## Contributing

See [CONTRIBUTING.md](https://github.com/tommasomeli/prisma-generator-nestjs-dto/blob/main/CONTRIBUTING.md) for setup, conventions and the PR checklist. Issues and PRs are welcome: use the [bug](https://github.com/tommasomeli/prisma-generator-nestjs-dto/issues/new?template=bug_report.yml) or [feature](https://github.com/tommasomeli/prisma-generator-nestjs-dto/issues/new?template=feature_request.yml) template.

## License

[MIT](https://github.com/tommasomeli/prisma-generator-nestjs-dto/blob/main/LICENSE)
