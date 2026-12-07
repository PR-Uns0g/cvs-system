# CVS System

CVS System is a financial management platform designed around the real workflow of independent commercial representatives.

To quick start the app, go to [Quick Start](#quick-start)

## Philosophy

Rather than focusing on invoices, records and CRUD operations, the project aims to provide a clear view of financial reality:

- What was earned
- What is expected to be received
- What needs to be paid
- What has already been paid
- What balance remains after obligations

The project originated as a spreadsheet replacement and evolved into a workflow-oriented financial management application.

## Current Status

🚧 Under active redesign (Alpha V2)

The V1 implementation has been archived and preserved in a separate branch `legacy/crud-version`.

The current iteration focuses on redesigning the domain model around actual financial workflows discovered during product validation.

**Current goals:**

- Financial commitments tracking
- Receivables management
- Payables management
- Cash-flow visualization
- Tax tracking
- Contractor management
- XML invoice processing
- Financial forecasting

To understand it better, see:

- [`docs/design/why-alphaV2.md`](/docs/design/why-alphaV2.md)
- [`docs/design/domain-discovery.md`](/docs/design/domain-discovery.md)

## Design Principles

CVS System V2 is being developed according to a simple principle:

> Model financial reality, not database records.

The application is designed around questions users actually ask:

- How much did I earn?
- How much do I still need to receive?
- How much do I need to pay?
- What is my projected balance?
- Can I afford this month?

Instead of traditional CRUD-oriented navigation, the project prioritizes financial visibility, forecasting and decision support.

## Stack

- Nuxt 4
- Vue 3
- TypeScript
- PrimeVue 4
- PostgreSQL 18
- Prisma ORM 8
- Ory Kratos
- MinIO
- Chart.js 4

## Quick Start

**Requirements:** Docker Engine and Docker Compose.

Configure environment variables at `infra/.env`.

See the [setup guide](/docs/technical/setup.md) for details.

From the repository root:

### Setup helper command

```bash
dc() {
  docker compose --env-file infra/.env -f infra/docker-compose.yml "$@"
}
```

### Start services

```sh
dc up --build -d
```

### Run database migrations

```sh
dc run --rm nuxt-app \
npm run db:migrate:dev
```

### Open the application

<http://localhost:3000>

## Documentation

**Developer documentation:**

- [`docs/technical/development-commands.md`](/docs/technical/development-commands.md)
- [`docs/technical/setup.md`](/docs/technical/setup.md)
- [`docs/technical/database.md`](/docs/technical/database.md)

**Product documentation:**

- [`docs/design/why-alphaV2.md`](/docs/design/why-alphaV2.md)
- [`docs/design/domain-discovery.md`](/docs/design/domain-discovery.md)

## Project History

### V1

The original version explored a traditional CRUD architecture centered around:

- Contractors
- Records
- Tables
- Filters

The implementation successfully validated the technical architecture, authentication, storage and data management workflows.

### V2

The current version is a deliberate redesign based on user observation and spreadsheet analysis.

The redesign shifts the focus from managing records to understanding:

- Income
- Expenses
- Obligations
- Receivables
- Forecasting
- Financial decision-making

The goal is not to recreate spreadsheets.

The goal is to remove the need for them.