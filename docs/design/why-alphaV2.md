# Why Alpha V2 Exists

## Context

CVS System started as a spreadsheet replacement project for an independent commercial representative.

The original implementation followed a traditional CRUD-oriented architecture.

The application revolved around:

- Contractors
- Records
- Tables
- Filters
- Manual management screens

From a technical perspective, the system worked.

However, during development and validation with the primary user, a critical observation emerged:

The application reflected the database structure more than the user's actual workflow.

## The Discovery

The user was not trying to manage records.

She was trying to answer financial questions.

Questions such as:

- How much did I earn this month?
- How much do I still need to receive?
- What do I need to pay?
- What taxes are due?
- What balance remains after expenses?
- Can I afford the next month?

The spreadsheet that inspired the project revealed an important pattern.

The user thinks primarily in terms of:

- Time
- Income
- Expenses
- Expectations
- Obligations

Not in terms of:

- Tables
- Records
- CRUD operations

## The Shift

V1 was organised around database entities.

```text
Contractors
Records
Invoices
Tables
Filters
```

Alpha V2 is organised around financial reality.

```text
Receivables
Payables
Commissions
Bonuses
Taxes
Installments
Cash Flow
Forecasts
```

The objective is no longer data management.

The objective is financial clarity.

## Major Findings

During domain discovery a number of important insights emerged.

### Sales volume is not income

A representative may sell a large amount without receiving that amount directly.

Performance metrics and financial results are different concepts.

### Expected money is not received money

An invoice can be issued today and only be paid later.

The application must model expectations separately from actual payments.

### Expenses are as important as revenue

Financial obligations are central to the user's workflow.

The user constantly needs to understand what still must be paid.

### Time is a primary dimension

The spreadsheet is organised around months.

The user's mental model naturally follows a timeline rather than a collection of records.

### The real output is confidence

The user does not need more data.

The user needs confidence when answering:

> How much money do I actually have after accounting for everything I must pay?

## Design Principles

Alpha V2 follows a small set of principles.

### Model reality, not records

The database should exist to represent financial reality.

Not the other way around.

### Support decisions

Every feature should help answer a real financial question.

### Prioritise financial visibility

Users should immediately understand:

- What is expected
- What was received
- What is due
- What remains available

### Reduce manual work

Whenever possible:

```text
XML
↓
Automatic extraction
↓
Financial records
```

instead of:

```text
XML
↓
Manual typing
↓
Spreadsheet updates
```

## Lessons Learned

V1 was not a failed version.

V1 taught valuable lessons about:

- The domain
- The user's workflow
- The limits of CRUD-oriented design
- The difference between data management and financial management

Without V1, the need for Alpha V2 would never have been discovered.

## Conclusion

Alpha V2 is not a visual redesign.

It is a redesign of the product's understanding of the problem.

The goal remains the same:

Replace spreadsheet-based financial control.

The approach, however, has fundamentally changed.

Instead of managing records, CVS System now aims to help users understand their financial situation and make better decisions.