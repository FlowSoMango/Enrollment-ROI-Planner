# Enrollment ROI Planner

A production-ready MVP web application for modeling Enrollment Specialist (ES) performance, revenue, cost, ROI, and hiring decisions over a 1–12 month horizon using enrollment-driven assumptions.

> **Disclaimer**: All calculations are model-based estimates, not guaranteed revenue. No PHI is stored. All data is aggregated and hypothetical or operational metrics only.

## Features

- **ES Management**: Add, edit, and remove Enrollment Specialists with custom cost and performance assumptions
- **Assumptions Panel**: Configure revenue rates, retention, conversion rates, and program mix
- **Interactive Dashboard**: Sortable ES table with summary cards showing key metrics
- **Scenario Planner**: Compare baseline vs. scenarios with adjustable sliders
- **CSV Export**: Download metrics for external analysis
- **Calculation Engine**: Isolated, testable calculation utilities with comprehensive unit tests

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: SQLite with Prisma ORM
- **Testing**: Jest with TypeScript support

## Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Clone the repository
cd enrollment-roi-planner

# Install dependencies
npm install

# Set up the database
npx prisma generate
npx prisma db push

# Seed the database with sample data
npm run seed

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## Project Structure

```
enrollment-roi-planner/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── page.tsx           # Dashboard
│   │   ├── specialists/       # ES Management
│   │   ├── assumptions/       # Settings/Assumptions
│   │   ├── scenarios/         # Scenario Planner
│   │   └── api/               # API routes
│   ├── components/            # React components
│   │   ├── ui/               # Base UI components
│   │   ├── dashboard/        # Dashboard components
│   │   ├── specialists/      # ES management components
│   │   └── scenarios/        # Scenario planner components
│   ├── lib/
│   │   ├── calculations/     # ROI/LTV calculation engine
│   │   ├── db.ts            # Prisma client
│   │   └── utils.ts         # Utility functions
│   └── types/               # TypeScript type definitions
├── prisma/
│   ├── schema.prisma        # Database schema
│   └── seed.ts              # Seed data
├── __tests__/               # Test files
└── package.json
```

## Revenue Model

### Programs
- **CCM (Chronic Care Management)**
  - First 20 min: $61.65/month
  - Second unit: $47.15/month
- **RPM (Remote Patient Monitoring)**
  - First 20 min: $48.50/month
  - Second unit: $38.64/month
- **Combined Monthly Revenue**: $195.94/patient
- **RPM One-time Setup**: $19.65 (optional)

### Calculations

**LTV (Lifetime Value)**:
```
LTV = (monthly_revenue × retention_months) + optional_one_time_fees
```

**Enrollments from Contacts**:
```
Enrollments = contacts × (conversion_rate / 100)
```

**ROI**:
```
ROI = ((total_revenue - total_cost) / total_cost) × 100
```

**Breakeven Enrollments**:
```
Breakeven = monthly_es_cost / monthly_revenue_per_patient
```

**Payback Period**:
```
Payback = total_es_cost / (enrollments × monthly_revenue)
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/specialists` | List all specialists |
| POST | `/api/specialists` | Create specialist |
| PUT | `/api/specialists/[id]` | Update specialist |
| DELETE | `/api/specialists/[id]` | Delete specialist |
| GET | `/api/assumptions` | Get current assumptions |
| PUT | `/api/assumptions` | Update assumptions |
| GET | `/api/scenarios` | List scenarios |
| POST | `/api/scenarios` | Create scenario |
| DELETE | `/api/scenarios/[id]` | Delete scenario |
| GET | `/api/export` | Export CSV |

## Environment Variables

Create a `.env` file:

```env
DATABASE_URL="file:./dev.db"
```

## License

MIT License - See LICENSE file for details.
