# CloudWise – Cloud Service and Cost Advisor

**Student:** ADD YOUR NAME  
**Roll number:** ADD YOUR ROLL NUMBER  
**Section:** CSE 2  
**Problem chosen:** 2 – CloudWise

CloudWise helps a startup compare cloud service models, deployment models, monthly hosting costs and 24-hour elastic scaling using the fictional ABES Cloud rate card.

## 1. System parameters

Defined in `lib/config.js`:
- Target utilisation: 70% per instance
- Minimum instances: 1 at every hour
- Scale-up delay: 1 hour
- Month: 720 hours

## 2. Technical architecture

- Frontend: Next.js App Router, deployed on Vercel (PaaS/serverless hosting).
- Backend: Next.js Route Handlers deployed as Vercel serverless functions (PaaS).
- Database: Neon PostgreSQL (managed database / DBaaS).
- Source code: public GitHub repository.
- Object storage: not required by this implementation.

The application is stateless. Saved scenarios are stored in PostgreSQL, not in server memory or local server disk.

## 3. Proof of zero cost

This project is designed for free tiers only:
- Vercel Hobby
- Neon Free
- GitHub Free

No credit/debit card was entered and no paid plan was started. Verify the current terms and limits of each provider before deployment. Never add a payment method for this assessment.

## 4. Scaling to 800 users

The frontend is served through Vercel's globally distributed hosting and the API routes run as serverless functions. Serverless functions can scale horizontally within the provider's limits. The database connection and query capacity may become the first bottleneck. For 800 simultaneous users, I would add connection pooling, indexes, request validation, rate limiting, caching for read-heavy data, load testing and database capacity monitoring. I would also keep the app stateless so multiple instances can serve requests.

## 5. Setup and API

Requirements: Node.js 20.9 or later and npm.

```bash
npm install
cp .env.example .env.local
# Add your Neon connection string as DATABASE_URL
npm run dev
```

Open http://localhost:3000.

Environment variables:
- `DATABASE_URL`: Neon PostgreSQL connection string.
- `STUDENT_ROLL_NO`: your roll number for the health response.
- `GIT_COMMIT_SHA`: commit hash shown by the health endpoint.

### API endpoints

- `POST /api/estimate` – accepts workload JSON and returns recommendation, costs and elasticity simulation.
- `GET /api/health` – returns JSON health status, roll number, problem number and commit identifier.
- `GET /api/scenarios` – lists saved scenarios.
- `POST /api/scenarios` – saves a scenario.
- `GET /api/scenarios/:id` – fetches a saved scenario.

Example estimate request:

```json
{
  "name": "College ERP",
  "users": 300,
  "template": "College ERP",
  "storageGB": 100,
  "dataOutGB": 250,
  "needsOSControl": false,
  "dataMustStayOnCampus": false
}
```

## 6. Important links

- Live demo: ADD DEPLOYED FRONTEND URL
- Health: ADD DEPLOYED /api/health URL
- GitHub: ADD PUBLIC REPOSITORY URL
- Demo video: ADD 2–3 MINUTE VIDEO URL

## 7. Declaration

I declare that this is my individual work completed during the hackathon window and that I can explain every part of the implementation.

AI tools used: ChatGPT for guidance, code drafting and debugging. I reviewed and tested the code and will explain the implementation during evaluation.
