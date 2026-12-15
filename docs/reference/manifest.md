# Manifest output

`emitManifest = "true"` emits two extra files in `output`:

- `manifest.ts`: `PrismaManifest: Record<Prisma.ModelName, { primaryKey, entityFields, relations }>`. Useful for `select` builders, audit middleware, RBAC field lists.
- `model-entity-map.ts`: type-only `ModelEntityMap: Prisma.ModelName -> EntityClass`. Useful for typing dynamic select paths.

Both honour `fileNamingStrategy` and `outputStructure`. In Zod mode and in Prisma 8 mode there is no `@prisma/client`, so the `ModelName` union is inlined.
