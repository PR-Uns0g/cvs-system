# Domain Discovery - CVS System V2

## Why this document exists

The original CVS System was designed around CRUD operations and database entities.

During discussions with the primary user and analysis of the spreadsheet workflow, it became clear that the real problem is not managing records, but understanding financial reality:

- What was earned
- What is expected to be received
- What needs to be paid 
- What is already paid
- What balance remains

This document records the discovery process and the conclusions drawn from it.

---

## Questions To The End-User

### Question 1

**Is the contractor's sales volume important?**

#### Answer

Yes, but as performance metric, it represents the amount sold for Multilaser as a sales representative.

#### Consequences

**Separate concepts:**

`Sales Volume ≠ Commission Earned ≠ Money Received`

Database entities should be independent.

---

### Question 2

**What is tracked from each contractor?**

#### Answer

Actual earnings/How much each contractor contributes to monthly revenue.

#### Consequences

Contractors become a first-class entity.

---

### Question 3

**What is the commission percentage?** 

#### Answer

The commission percentage compares contractor sales volume against the commission earned (bonuses are not counted)

It is one of the first things checked by the user.

#### Consequences

Performance metrics matter.

The application is not only financial management.

It is also performance management.

Homepage should expose performance indicators.

---

### Question 4

**Are bonuses the same as commissions?** 

#### Answer

No. 

Commissions are expected earnings.

Bonuses are additional earnings.

#### Consequences

_Separate entities:_

- Commission
- Bonus

Bonuses should not be mixed with commissions.

---

### Question 5

**How is the total earnings tracked?**

#### Answer

It tracks the sum of earnings from every contractor.

Bonuses are not included.

#### Consequences

The system should distinguish:

- Revenue
- Bonus

and provide both views.

--- 

### Question 6

**How are taxes computed?**

#### Answer

Taxes are a form of expense.

Some come from invoices.

Some come from government XML files.

Some vary according to earnings.

#### Consequences

Taxes should not be hardcoded.

_Possible model:_

- Tax Obligation

generated through imports or manual entry.

---

### Question 7

**Are there other type of expenses?**

#### Answer

Yes. 

Some are recurring, like paying the accountant.

Some are divided into installments.

Some are occasional.

#### Consequences

The system should model obligations rather than only taxes.

_Possible entity:_

- Payable

---

### Question 8

**What information is the most important?**

#### Answer

The user stated:

- How much was gained
- How much is being spent
- Incoming expenses
- Who needs to be paid
- Expected incoming payments
- Payment dates
- Which contractor will pay

#### Consequences

The application's primary concern is cash flow management.

---

### Question 9

**What creates a receivable?** 

#### Answer

Most commonly:

```
XML Invoice
↓
Receivable
```

However, manual creation should also exist.

#### Consequences

Receivables become one of the most important entities.

_Possible flow:_

```
Import XML
↓
Extract values
↓
Generate receivable
```

---

### Question 10

**How is expected payment calculated?**

#### Answer

Contractors often have payment patterns.

_Examples:_ 

- Every day 10
- Every day 20
- Every 5th working day of the month

However these rules are not reliable.

Some contractors pay late.

Some pay early.

Some vary unexpectedly.

#### Consequences

The system should not rely on strict payment schedules.

_Store:_

- Expected Date
- Actual Date

separately.

**Must** support uncertainty.

---

### Question 11

**Can contractors pay partially?**

#### Answer

No.

#### Consequences

Receivables can be simplified.

No need for partial payment handling.

The model:

- Expected
- Received
- Overdue

is sufficient.

--- 

### Question 12

**Can one invoice generate multiple payments?**

#### Answer

No.

#### Consequences

The relationship can remain:

```
Invoice
→
Receivable
→
Payment
```

without installment splitting.

---

### Question 13

**What determines a closed month?**

#### Answer

A month is closed when:

- Everything due was received
- Everything due was paid

##### Consequences

The application can eventually support:

- Month Status
    - Open
    - Closed

---

### Question 14

**What does the user look at first?**

#### Answer

- Commission percentage
- Salary / final balance

#### Consequences

These should be homepage metrics.

Not hidden reports.

---

### Question 15

**What causes stress?**

#### Answer

The user is constantly worried about paying expenses.

Not about forgetting records.

#### Consequences

The application should prioritize confidence in future cash flow.

The core question becomes:

- Can I afford my obligations?

instead of:

- How many invoices exist?

---

## Hidden Insights 

### Insight 1

**Time is the primary organizational dimension**

The user mental model is organized by:

```
January
February
March
...
December
```

not by:

```
Contractor
Invoice
Payment
```

#### Design Consequence

The application should be month-centered.

Not document-centered.

---

### Insight 2

**The user manages expectations**

The workflow is:

```
Expected income
↓
Received income
```

AND

```
Expected expense
↓
Paid expense
```

**The application is essentially managing promises.**

#### Design Consequence

_Core entities:_

- Receivable
- Payable

become more important than invoices themselves.

--- 

### Insight 3

**The currently-used spreadsheet is a forecasting tool**

Installments, taxes and future obligations are tracked carefully.

#### Design Consequence

The application should contain a future-oriented view.

##### Examples:

- Next Month
    - Expected Income
    - Expected Expenses
    - Projected Balance

--- 

### Insight 4

**The user does not think in CRUD**

The user thinks:

- What am I receiving?
- What am I paying?
- How much is left?
- Can I afford this month?

#### Design Consequence

Navigation should reflect financial questions rather than database entities.

---

## V2 Design Principle

Model financial reality, not database records.

The application's primary goal is to answer:

**How much money do I actually have** after considering:
- earnings
- expected payments
- taxes
- debts
- recurring obligations

Everything else is supportive functionality.