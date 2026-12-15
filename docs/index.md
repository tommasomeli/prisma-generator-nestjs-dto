---
layout: home

hero:
    name: Prisma Generator NestJS DTO
    text: DTOs and Zod schemas from your Prisma schema
    tagline: Create, Update and Entity classes with class-validator and Swagger, or framework-free Zod 4 schemas. Prisma 5-7 and Prisma ORM 8.
    actions:
        - theme: brand
          text: Get started
          link: /guide/getting-started
        - theme: alt
          text: Prisma ORM 8
          link: /guide/prisma-8
        - theme: alt
          text: GitHub
          link: https://github.com/tommasomeli/prisma-generator-nestjs-dto

features:
    - title: Prisma ORM 8
      details: A CLI reads the contract.json written by prisma contract emit, keeps /// annotations and emits DTOs without @prisma/client.
      link: /guide/prisma-8
    - title: Zod mode
      details: Plain Zod 4 schemas and inferred types for a shared contracts package, used by NestJS through nestjs-zod and by frontends.
      link: /guide/zod
    - title: Plugins
      details: Add your own sub-generators next to the built-in DTOs, with lifecycle hooks and custom annotations. TypeScript plugins load without a build step.
      link: /guide/plugins
    - title: Annotations
      details: Hide, mark read-only, override types and bind any /// annotation to your own decorators, validators and imports.
      link: /reference/annotations
---
