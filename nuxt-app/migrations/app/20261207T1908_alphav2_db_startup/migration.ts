#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/24034f77da7a97e178ef4b0879639200455d7942bab22be8d53ccb8f7c59dc1f/contract';
import endContract from '../../snapshots/24034f77da7a97e178ef4b0879639200455d7942bab22be8d53ccb8f7c59dc1f/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'InstallmentPlan',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('description', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('installment_count', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('owner_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('start_date', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('total_amount', 'numeric(12,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'app_users',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('profile_image_key', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('role', 'text', {
            notNull: true,
            default: lit('REPRESENTATIVE'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('status', 'text', {
            notNull: true,
            default: lit('ACTIVE'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'app_users_role_check_f76bcac1',
            sql`"role" IN ('ADMIN', 'REPRESENTATIVE')`,
          ),
          checkExpression(
            'app_users_status_check_1527ac15',
            sql`"status" IN ('ACTIVE', 'SUSPENDED')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'attachments',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('external_id', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('extra', 'json', { codecRef: { codecId: 'pg/json@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('issued_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('owner_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('source_file_key', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('taxes', 'json', { codecRef: { codecId: 'pg/json@1' } }),
          col('type', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('uploaded_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'attachments_type_check_4cabbf28',
            sql`"type" IN ('CONTRACTOR_XML', 'GOVERNMENT_XML', 'OTHER')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'bonuses',
        columns: [
          col('amount', 'numeric(12,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('contractor_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('description', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('expected_date', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('owner_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('received_date', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'contractors',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('document', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('email', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('legal_name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('phone', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'expenses',
        columns: [
          col('amount', 'numeric(12,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('attachment_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('category', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('description', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('due_date', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('installment_number', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('installment_plan_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('owner_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('paid_date', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'expenses_category_check_54e1d7a4',
            sql`"category" IN ('TAX', 'ACCOUNTANT', 'LOAN', 'DEBT', 'INSURANCE', 'RENT', 'SALARY', 'UTILITIES', 'OTHER')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'receivables',
        columns: [
          col('amount', 'numeric(12,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('attachment_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('cancelled_at', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('contractor_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('description', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('expected_date', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('owner_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('received_date', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'revenues',
        columns: [
          col('contractor_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('owner_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('period', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('sold_amount', 'numeric(12,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'app_users',
        constraint: 'app_users_profile_image_key_key',
        columns: ['profile_image_key'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'attachments',
        constraint: 'attachments_source_file_key_key',
        columns: ['source_file_key'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'contractors',
        constraint: 'contractors_document_key',
        columns: ['document'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'InstallmentPlan',
        index: 'InstallmentPlan_owner_id_idx_ade9f347',
        columns: ['owner_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'attachments',
        index: 'attachments_owner_id_idx_ade9f347',
        columns: ['owner_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'bonuses',
        index: 'bonuses_contractor_id_idx_3efce6ab',
        columns: ['contractor_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'bonuses',
        index: 'bonuses_owner_id_idx_ade9f347',
        columns: ['owner_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'expenses',
        index: 'expenses_attachment_id_idx_8d3efab3',
        columns: ['attachment_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'expenses',
        index: 'expenses_category_idx_f2600f8e',
        columns: ['category'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'expenses',
        index: 'expenses_due_date_idx_3bbceba8',
        columns: ['due_date'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'expenses',
        index: 'expenses_installment_plan_id_idx_4a656bc9',
        columns: ['installment_plan_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'expenses',
        index: 'expenses_owner_id_due_date_idx_4bbb6885',
        columns: ['owner_id', 'due_date'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'expenses',
        index: 'expenses_owner_id_idx_ade9f347',
        columns: ['owner_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'expenses',
        index: 'expenses_paid_date_idx_2c033903',
        columns: ['paid_date'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'receivables',
        index: 'receivables_attachment_id_idx_8d3efab3',
        columns: ['attachment_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'receivables',
        index: 'receivables_contractor_id_idx_3efce6ab',
        columns: ['contractor_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'receivables',
        index: 'receivables_expected_date_idx_61642d36',
        columns: ['expected_date'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'receivables',
        index: 'receivables_owner_id_contractor_id_idx_17a9e288',
        columns: ['owner_id', 'contractor_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'receivables',
        index: 'receivables_owner_id_expected_date_idx_2710fc32',
        columns: ['owner_id', 'expected_date'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'receivables',
        index: 'receivables_owner_id_idx_ade9f347',
        columns: ['owner_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'receivables',
        index: 'receivables_received_date_idx_a53cbbb2',
        columns: ['received_date'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'revenues',
        index: 'revenues_contractor_id_idx_3efce6ab',
        columns: ['contractor_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'revenues',
        index: 'revenues_owner_id_idx_ade9f347',
        columns: ['owner_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'InstallmentPlan',
        foreignKey: {
          name: 'InstallmentPlan_owner_id_fkey',
          columns: ['owner_id'],
          references: { schema: 'public', table: 'app_users', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'attachments',
        foreignKey: {
          name: 'attachments_owner_id_fkey',
          columns: ['owner_id'],
          references: { schema: 'public', table: 'app_users', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'bonuses',
        foreignKey: {
          name: 'bonuses_owner_id_fkey',
          columns: ['owner_id'],
          references: { schema: 'public', table: 'app_users', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'bonuses',
        foreignKey: {
          name: 'bonuses_contractor_id_fkey',
          columns: ['contractor_id'],
          references: { schema: 'public', table: 'contractors', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'expenses',
        foreignKey: {
          name: 'expenses_installment_plan_id_fkey',
          columns: ['installment_plan_id'],
          references: { schema: 'public', table: 'InstallmentPlan', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'expenses',
        foreignKey: {
          name: 'expenses_owner_id_fkey',
          columns: ['owner_id'],
          references: { schema: 'public', table: 'app_users', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'expenses',
        foreignKey: {
          name: 'expenses_attachment_id_fkey',
          columns: ['attachment_id'],
          references: { schema: 'public', table: 'attachments', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'receivables',
        foreignKey: {
          name: 'receivables_owner_id_fkey',
          columns: ['owner_id'],
          references: { schema: 'public', table: 'app_users', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'receivables',
        foreignKey: {
          name: 'receivables_contractor_id_fkey',
          columns: ['contractor_id'],
          references: { schema: 'public', table: 'contractors', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'receivables',
        foreignKey: {
          name: 'receivables_attachment_id_fkey',
          columns: ['attachment_id'],
          references: { schema: 'public', table: 'attachments', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'revenues',
        foreignKey: {
          name: 'revenues_owner_id_fkey',
          columns: ['owner_id'],
          references: { schema: 'public', table: 'app_users', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'revenues',
        foreignKey: {
          name: 'revenues_contractor_id_fkey',
          columns: ['contractor_id'],
          references: { schema: 'public', table: 'contractors', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
