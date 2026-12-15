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

## What you get

From this model:

```prisma
model User {
  id           Int      @id @default(autoincrement())
  email        String   @unique
  /// @MaxLength(120)
  name         String
  /// @DtoHidden
  passwordHash String
  createdAt    DateTime @default(now())
}
```

`create-user.dto.ts` leaves out the id and the hidden field, and makes the field with a default optional:

```ts
import { ApiProperty } from "@nestjs/swagger";
import {
  IsNotEmpty,
  IsString,
  MaxLength,
  IsOptional,
  IsDateString,
} from "class-validator";

export class CreateUserDto {
  @ApiProperty({ type: "string", required: true })
  @IsNotEmpty()
  @IsString()
  email!: string;

  @ApiProperty({ type: "string", required: true })
  @IsNotEmpty()
  @IsString()
  @MaxLength(120)
  name!: string;

  @ApiProperty({ type: () => Date, required: false, format: "date-time" })
  @IsOptional()
  @IsNotEmpty()
  @IsDateString()
  createdAt?: Date;
}
```

Next: the [annotations](/reference/annotations) that shape each DTO, the [configuration](/reference/configuration) options, or [Zod mode](/guide/zod) for framework-free schemas.
