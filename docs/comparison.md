# Comparison

How this generator stacks up against the other NestJS-oriented DTO generators in the Prisma ecosystem (typical feature set across the most popular alternatives at the time of writing):

|                                                              | this | other Prisma NestJS DTO generators |
| ------------------------------------------------------------ | ---- | ---------------------------------- |
| Create / Update / Entity DTOs                                | yes  | yes                                |
| Prisma 5, 6 and 7 (`generator` block)                        | yes  | partial                            |
| Prisma ORM 8 (`contract.json`)                               | yes  | no                                 |
| Swagger / `class-validator` decorators                       | yes  | yes                                |
| Annotations for hide / readonly / optional / type override   | yes  | partial                            |
| Pluggable sub-generators (`extraGenerators`)                 | yes  | no                                 |
| Custom annotations for plugins (`extraAnnotations`)          | yes  | no                                 |
| Annotation → custom decorator / validator / namespace import | yes  | partial                            |
| Override of built-in imports by colliding name               | yes  | no                                 |
| Optional runtime manifest (`emitManifest`)                   | yes  | no                                 |
| Auto-import for `@DtoOverrideType`                           | yes  | no                                 |
| External TypeScript `configFile` with type-safe helpers      | yes  | no                                 |
