# External config file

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
