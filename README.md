# Project Overview

- **Project name:** CloudWise - Intelligent Cloud Service & Cost Advisor
- **Student name:** [TO BE COMPLETED]
- **University roll number:** [TO BE COMPLETED]
- **Problem:** Problem 2: CloudWise
- **Project summary:** Advises suitable cloud services, deployment models and economical capacity plans.

# System Parameters

The centralized backend rate card is in `server/config/cloudConfig.js`.

## ABES Cloud rate card

| Resource | Specification | Fictional price |
|---|---|---|
| IaaS VM Small | 2 vCPU, 4 GB RAM, 100 RPS | ₹4/hour |
| IaaS VM Medium | 4 vCPU, 8 GB RAM, 200 RPS | ₹8/hour |
| IaaS VM Large | 8 vCPU, 16 GB RAM, 400 RPS | ₹16/hour |
| Reserved IaaS | 40% discount, 720 hours/month | 60% of hourly on-demand price |
| PaaS | 150 RPS capacity, one instance/hour scaling | ₹6/instance-hour |
| SaaS | Unlimited fictional request capacity | ₹150/user/month |
| On-premise | 400 RPS/server | ₹240,000/server plus ₹3,000/month upkeep |

Additional charges: storage ₹2/GB-month; outbound transfer ₹5/GB. Target utilization is 70%, minimum instances is 1, scale-up delay is 1 hour, month is 30 days/720 hours.

# Technical Architecture

The Mermaid architecture source is `docs/architecture.mmd`. The generated diagram is `docs/architecture.png` when available.

- **Frontend:** React.js and Vite on Vercel, a PaaS-like managed application host.
- **Backend:** Node.js and Express REST API on Render, a PaaS-like managed application host.
- **Database:** MongoDB Atlas M0 Mongoose data persistence, a managed database service.
- **Charts:** Recharts.
- **PDF:** jsPDF and AutoTable.

The architecture separates browser presentation, stateless API services and managed database storage. Vercel and Render provide managed builds, HTTPS and scaling. MongoDB Atlas provides managed backups, connections and availability.

# Proof of Zero Cost

The project uses Vercel Hobby, Render Free, MongoDB Atlas M0 and npm packages with no required paid plan.

**Confirmation placeholder:** [I confirm that I entered no card details and did not start any paid service.]

# Scaling to 800 Users

The 800-user setting is fictional workload input for cost calculations; it is separate from load on CloudWise itself. Potential backend bottlenecks are CPU work, repeated traffic calculations, MongoDB connection limits and API rate limiting. Render's free instance may cold-start after inactivity. MongoDB Atlas M0 has limited connections and throughput. The Express API is stateless and can be horizontally scaled, but state remains in MongoDB. Serverless deployment is an alternative. CloudWise currently limits 300 requests per 15-minute window. Production should use a measured load test before claiming capacity for 800 simultaneous application users.

# Setup and API

## Prerequisites

- Node.js 20 or newer
- npm
- MongoDB Atlas account for persistence

## Installation

```powershell
cd C:\CloudWise
npm run install:all
```

## Environment

Copy `server/.env.example` to `server/.env` and `client/.env.example` to `client/.env.local`.

```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>/cloudwise
CLIENT_URL=http://localhost:5173
ROLL_NO=<your-roll-number>
GIT_COMMIT=
NODE_ENV=development
HF_API_TOKEN=
```

Frontend:

```env
VITE_API_URL=http://localhost:5000
```

## MongoDB Atlas

Create an M0 free cluster, database user and network rule. Use the connection string only in `MONGODB_URI`; never commit credentials.

## Start

```powershell
npm run dev:server
npm run dev:client
```

Open `http://localhost:5173`.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Deployment health and commit |
| GET | `/api/config` | Read-only ABES rate card |
| POST | `/api/estimate` | Monthly cost comparison |
| POST | `/api/recommend` | Service/deployment recommendation |
| POST | `/api/simulate` | 24-hour elasticity simulation |
| POST | `/api/scenarios` | Save scenario |
| GET | `/api/scenarios` | List/search scenarios |
| GET | `/api/scenarios/:id` | Open scenario |
| POST | `/api/scenarios/:id/duplicate` | Duplicate scenario |
| POST | `/api/compare` | Compare exactly two scenario IDs |
| POST | `/api/optimize` | Mixed reserved/on-demand plan |
| POST | `/api/break-even` | Break-even calculation |
| POST | `/api/ai/parse-workload` | Optional local workload parser |

Example:

```powershell
curl http://localhost:5000/health
curl -X POST http://localhost:5000/api/estimate -H "Content-Type: application/json" -d '{\"scenarioName\":\"College ERP\",\"users\":800,\"storageGB\":100,\"dataOutGB\":50,\"needsOSControl\":false,\"dataMustStayOnCampus\":true,\"readyMadeSoftwareSuitable\":false,\"sharedInstitutionalWorkload\":false,\"traffic\":[10,10,10,10,10,20,40,80,150,200,250,300,280,250,220,200,180,150,120,100,80,50,30,20]}'
```

Calculations use `ceil(RPS / (capacity × 70%))`, 30-day repetition and full precision internally. Currency is displayed to two decimal places.

## Tests

```powershell
npm test
npm run build
```

# Important Links

- **Live frontend URL:** [TO BE COMPLETED]
- **Backend health URL:** [TO BE COMPLETED]
- **Public GitHub repository:** [TO BE COMPLETED]
- **Demo video:** [TO BE COMPLETED]

# Declaration

I, [FULL NAME], confirm that this submission is for Problem 2: CloudWise and contains my individual work. I used GitHub Copilot and ChatGPT for code generation, debugging, documentation review and testing assistance. I reviewed and validated the generated work and understand the implementation. [Student declaration to be completed truthfully.]
