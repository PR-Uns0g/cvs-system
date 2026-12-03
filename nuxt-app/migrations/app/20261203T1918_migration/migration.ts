#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/11dc1d04c4e8e9533ceef16172fa263b6a04c93314b7a31ae933b3901a5c25cb/contract';
import startContract from '../../snapshots/11dc1d04c4e8e9533ceef16172fa263b6a04c93314b7a31ae933b3901a5c25cb/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/3965a10df761ce727bd103d87635c8449542426d8f1fb455ebe0d1d7fe701401/contract';
import endContract from '../../snapshots/3965a10df761ce727bd103d87635c8449542426d8f1fb455ebe0d1d7fe701401/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropColumn({ schema: 'public', table: 'invoice_metadata', column: 'occured_at' }),
      this.addColumnWithTemporaryDefault({
        schema: 'public',
        table: 'financial_records',
        column: 'occured_at',
        type: 'timestamptz(3)',
        temporaryDefault: sql`'epoch'`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
