# CVS System

CVS System is a Nuxt application in development for centralizing sales representatives' financial operations, including contractors, invoices, financial records, and reports.

## Stack

- Nuxt 4, Vue 3, TypeScript, and PrimeVue 4 
- PostgreSQL 18 and Prisma ORM 8 (currently a release candidate)
- Ory Kratos for authentication
- MinIO for S3-compatible object storage (using the [latest public release of their archived GitHub repo](https://github.com/minio/minio/releases/tag/RELEASE.2025-10-15T17-29-55Z))
- Chart.js 4

## Quick start

**Requirements:** Docker Engine and Docker Compose.

1. Configure the enviroment variables at `infra/.env`. See the [setup guide](./docs/setup.md) for help.
2. Start the services from the repository root:

   - First setup the helper `dc` command: 
      ```bash
      dc() {
         docker compose --env-file infra/.env -f infra/docker-compose.yml "$@"
      }
      ```
   - Then run: 
      ```sh
      dc up --build -d
      ```

3. Initialize/apply the app database migration:

   ```sh
   dc run --rm nuxt-app \
     npm run db:migrate:dev
   ```

4. Open <http://localhost:3000>.

## Documentation

- To check some useful development commands ref go to: [`docs/development-commands.md`](./docs/development-commands.md)
- For an extensive guide on setup check the full doc at [docs/setup.md](./docs/setup.md)
- For info on database initialization, access, and Prisma migrations, see: [docs/database.md](./docs/database.md)

> The UI includes screens still under development; contractor and financial record forms are not all connected to persistent APIs yet. 

> See the guides for service and database details.
