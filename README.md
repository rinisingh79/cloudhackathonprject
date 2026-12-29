# CloudWise — Cloud Cost & Architecture Advisor

A **Next.js 15** and **React 19** web application that compares cloud hosting
models (**On-demand IaaS**, **Reserved IaaS**, **PaaS**, **SaaS**, and
**On-premise**), recommends a service and deployment model, simulates 24-hour
elasticity, and persists saved scenarios in **Neon PostgreSQL**.

## Features

- **Cost Estimator (`lib/calculator.js`)**: Compares monthly compute, storage, and egress transfer costs across five hosting options using configurable pricing rates (`lib/config.js`).
- **Recommendation Engine**: Suggests a service model (`IaaS`, `PaaS`, or `SaaS`) and deployment model (`Public`, `Private`, `Hybrid`, or `Community`) based on OS control needs, user count, data residency, and peak RPS.
- **24-Hour Elasticity Simulator**: Models fixed peak provisioning vs. elastic scaling with a one-hour scale-up delay, reporting SLA breach hours, over-provisioning waste percentage, and estimated daily savings.
- **Scenario Persistence**: Saves and retrieves estimation scenarios via Neon serverless PostgreSQL (`@neondatabase/serverless`).

## Architecture

See [`cloud.drawio.png`](cloud.drawio.png) for the system architecture diagram.

### Project Structure

```text
cloudhackathonprject/
├── app/
│   ├── api/
│   │   ├── estimate/route.js        # POST workload cost estimate
│   │   ├── health/route.js          # GET service health & metadata
│   │   ├── scenarios/route.js       # GET / POST saved scenarios
│   │   └── scenarios/[id]/route.js  # GET single scenario by ID
│   ├── scenario/[id]/page.jsx       # Scenario detail page
│   ├── globals.css
│   ├── layout.jsx
│   └── page.jsx                     # Main CloudWise UI
├── database/
│   └── schema.sql                   # PostgreSQL scenarios table schema
├── lib/
│   ├── calculator.js                # Cost, recommendation & elasticity logic
│   ├── config.js                    # Pricing rates & 24-hour traffic templates
│   └── db.js                        # Neon database client & table helper
├── tests/
│   └── calculator.test.mjs          # Unit tests (Node.js built-in test runner)
├── .env.example
├── cloud.drawio.png
└── package.json
```

## API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Returns service status, app name, roll number, problem number, and commit SHA. |
| `POST` | `/api/estimate` | Accepts a workload JSON object and returns cost comparison, recommendation, and elasticity simulation. |
| `GET` | `/api/scenarios` | Lists up to 100 saved scenarios ordered by most recent first. |
| `POST` | `/api/scenarios` | Saves a scenario (`name`, `workload`, `result`) and returns HTTP `201`. |
| `GET` | `/api/scenarios/[id]` | Fetches a single saved scenario by ID (`404` if not found). |

## Traffic Templates

Defined in `lib/config.js` as 24-hour request-per-second arrays:

- **College ERP**
- **Food delivery**
- **E-commerce**
- **Custom** (defaults to 50 RPS across all 24 hours)

## Environment Variables

Copy `.env.example` to `.env.local` (git-ignored) and set your values:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST/DB?sslmode=require"
STUDENT_ROLL_NO="YOUR_ROLL_NUMBER"
GIT_COMMIT_SHA="YOUR_COMMIT_SHA"
```

> Never commit `.env` or `.env.local` files containing real credentials.

## Local Setup

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

### Database Schema

Apply [`database/schema.sql`](database/schema.sql) to your Neon PostgreSQL database (the API routes also ensure the `scenarios` table exists automatically via `ensureTable()`).

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Build the production bundle |
| `npm start` | Run the production server |
| `npm run lint` | Run Next.js ESLint checks |
| `npm test` | Run unit tests via `node --test` |
