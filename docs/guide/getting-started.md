# Getting started

## Install

```bash
npm i -D @tommasomeli/prisma-generator-nestjs-dto
```

Peers (all optional): `@prisma/generator-helper >= 5` (only for Prisma 5-7), `@prisma/orm-framework >= 8.0.0-rc.18` (only for Prisma 8, see [Prisma ORM 8](/guide/prisma-8)), `prettier >= 3`, `zod ^4.1` (only needed by the package that consumes the Zod mode output).

## Quickstart

This is the Prisma 5-7 setup (`generator` block + `prisma generate`). On Prisma ORM 8 jump to [Prisma ORM 8](/guide/prisma-8).

```prisma
generator nestjsDto {
  provider           = "prisma-generator-nestjs-dto"
  output             = "../src/generated/nestjs-dto"
  outputType         = "class"
  outputStructure    = "nestjs"
  fileNamingStrategy = "kebab"
  reExport           = "true"
  classValidator     = "true"
  swaggerDocs        = "true"
  prettier           = "true"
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
