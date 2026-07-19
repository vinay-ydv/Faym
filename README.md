# Faym — User Payout Management System

A full-stack affiliate sales payout management system built as an SDE Intern Assignment.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React, Tailwind CSS v4, Vite, Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas (Mongoose ODM) |
| Other | CORS, dotenv, nodemon |

---

## Project Structure

```
Faym_SDE_Intern/
├── backend/          # Express REST API
│   ├── controllers/  # Business logic
│   ├── models/       # Mongoose schemas
│   ├── routes/       # API route definitions
│   ├── index.js      # App entry point
│   ├── seed.js       # Database seeder
│   ├── .env.example  # Environment variable template
│   └── package.json
├── frontend/         # React + Vite app
│   ├── src/
│   │   ├── components/   # Dashboard, SalesTable, AdminPanel, PayoutHistory
│   │   ├── App.jsx
│   │   └── index.css
│   └── package.json
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js v18+
- A MongoDB Atlas cluster (or local MongoDB)
- Git

---

### 1. Clone the Repository

```bash
git clone https://github.com/vinay-ydv/Faym.git
cd Faym
```

---

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file from the example:

```bash
cp .env.example .env
```

Fill in your MongoDB connection string in `.env`:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/payout_system?retryWrites=true&w=majority
```

#### Seed the Database

```bash
npm run seed
```

#### Run the Backend

```bash
npx nodemon index.js
```

> Server runs on **http://localhost:5000**

---

### 3. Frontend Setup

```bash
cd frontend
npm install
```

#### Run the Frontend

```bash
npm run dev
```

> App runs on **http://localhost:5173**

---

## API Endpoints

### Sales

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/sales?userId=` | Get all sales for a user |
| `POST` | `/api/sales` | Create a new sale |

### Payouts

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/payouts/advance` | Run 10% advance payout on pending sales |
| `POST` | `/api/payouts/reconcile` | Reconcile sales (approve/reject) |
| `POST` | `/api/payouts/withdraw` | Initiate a withdrawal |
| `PATCH` | `/api/payouts/:id/status` | Update payout status (complete/cancel/fail) |
| `GET` | `/api/payouts?userId=` | Get payout history |

### Users

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/users` | Get all users |
| `GET` | `/api/users/:userId` | Get or auto-create a user |

---

## Business Rules

1. **Advance Payout** — Every pending sale is eligible for a 10% advance payout. Each sale can only receive an advance once (idempotent).
2. **Reconciliation** — Admin approves or rejects each sale. Approved: user receives `earning - advancePaid`. Rejected: `advancePaid` is deducted from wallet.
3. **Withdrawal** — Users can withdraw from their wallet balance. Only **one withdrawal per 24 hours** is allowed.
4. **Failed Payout Recovery** — If a withdrawal is cancelled/rejected/failed, the amount is automatically credited back to the wallet.

---

## UI Views

- **Dashboard** — Wallet balance, earnings summary, sale counts
- **Sales** — Add new sales, trigger advance payout
- **Admin Panel** — Reconcile pending sales with approve/reject decisions
- **Payouts** — Withdraw funds, view full payout history, simulate failure/cancellation

---

## Environment Variables

| Variable | Description |
|----------|-------------|
| `PORT` | Port the backend server runs on (default: `5000`) |
| `MONGO_URI` | MongoDB Atlas connection string |

> ⚠️ Never commit your `.env` file. It is listed in `.gitignore`.
