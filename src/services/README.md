# CollectiFund — Service Architecture

## Current State (Phase 1 — Demo/Hackathon)

The app runs entirely in the browser using local agent logic. No backend required.

## How to Upgrade to Production

### Step 1: Add Backend URL
```env
# .env.production
VITE_API_URL=https://api.collectifund.idbi.co.in
```

### Step 2: The service layer (`api.js`) automatically switches from local agents to real APIs when `VITE_API_URL` is set.

### Step 3: Implement backend services (any technology):

| Service | Suggested Tech | Purpose |
|---------|---------------|---------|
| API Gateway | AWS API Gateway / Kong | Routing, auth, rate limiting |
| Pool Service | Java Spring Boot | Pool state, contributions |
| Lending Service | Java Spring Boot | Loans, repayments |
| Risk Service | Python (FastAPI + ML) | Risk scoring, eligibility |
| Matching Service | Node.js / Go | Real-time fund allocation |
| Interest Service | Java Spring Boot | Pro-rata calculations |
| Notification Service | Node.js + SNS | SMS, Email, Push |

### Step 4: External Integrations (plug-and-play via IntegrationService)

| Integration | Purpose | Protocol |
|------------|---------|----------|
| CBS (Finacle/Flexcube) | Account data, FD details | REST/SOAP |
| NPCI/UPI | Disbursement, auto-debit | UPI API |
| CIBIL/Experian | Credit score | REST |
| Aadhaar eKYC | Identity verification | REST |
| DICGC | Insurance check | Batch |
| RBI Reporting | Compliance feeds | SFTP/API |

## Architecture Principles

- **Frontend is backend-agnostic** — only talks to the service layer
- **Agents map 1:1 to microservices** — each agent becomes its own service
- **Event-driven ready** — agents already emit status/action events
- **Horizontally scalable** — stateless frontend, state in backend
- **Technology-independent** — swap Java for Go, Python for Rust, etc.
