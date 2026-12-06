# Database and Prisma

## Database layout

PostgreSQL runs in the `postgres` Compose service.  It creates the database
named by `POSTGRES_DB` for the Nuxt app. 

The SQL initialization script creates
a separate `kratos` database. 

Both databases use the same PostgreSQL server,
but their tables are managed separately.

The app **does not** define a cross-database foreign key to Kratos to identify users. Instead,
`app_users.id` stores the UUID from the verified Kratos identity. App tables
can use normal foreign keys to each other.

The current Prisma contract is located at
[`nuxt-app/prisma/contract.prisma`](../nuxt-app/prisma/contract.prisma). 

## Initialize a fresh app database

Starting Compose starts PostgreSQL, but **does not apply the app's Prisma
schema.** 

After starting services, run this from the repository root:

```sh
dc run --rm nuxt-app \
  npm run db:migrate:dev
```

> `dc` here is a helper command for a long docker compose command, check [development-commands.md](./development-commands.md) to see it

This applies the committed migration history to the database selected by
`POSTGRES_DB`. 

Run it again after recreating that database or replacing its
volume.

## Connect to PostgreSQL

Open an interactive `psql` session:

```sh
dc exec postgres \
  sh -lc 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
```

In `psql`, list tables and inspect app profiles:

```sql
\dt 
SELECT id, role, status, created_at
FROM app_users
ORDER BY created_at DESC;
```

`app_users.id` contains Kratos identity IDs. 

## Prisma schema-change workflow

The Prisma contract is the schema source of truth:

- Edit `nuxt-app/prisma/contract.prisma`.
- When the editted contract is emmited `contract.json` and `contract.d.ts` are next to the contract; **do
  not edit them by hand.**
- When migrations are planned and apllied, the newly created migration goes to the migration history + snapshots at
  [`nuxt-app/migrations/`](../nuxt-app/migrations/).

> Prisma configuration stays in [`nuxt-app/prisma.config.ts`](../nuxt-app/prisma.config.ts).

For each change:

1. Edit `contract.prisma`.
2. Emit generated contract artifacts:

   ```sh
   dc run --rm nuxt-app \
     npm run contract:emit
   ```

3. Plan a named migration:

   ```sh
   dc run --rm nuxt-app \
     npm run migration:plan -- --name <replace_with_name>
   ```

4. Review the generated files in `nuxt-app/migrations/`, especially any operation that removes or renames data.
5. Apply the migration to the development database:

   ```sh
   dc run --rm nuxt-app \
     npm run db:migrate:dev
   ```

6. Commit the contract, generated artifacts, migration package, and snapshots together.

For a destructive change such as dropping a field, explicitly acknowledge the
data loss:

```sh
dc run --rm nuxt-app \
  npx prisma migration plan --name <drop_some_column> --delete <Table.property>
```
