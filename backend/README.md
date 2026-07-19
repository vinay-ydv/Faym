# Backend — Payout Management API

Express.js REST API with MongoDB Atlas.

## Setup

```bash
npm install
cp .env.example .env   # fill in your MONGO_URI
```

## Commands

| Command | Description |
|---------|-------------|
| `npx nodemon index.js` | Start dev server with auto-reload |
| `npm start` | Start dev server (uses nodemon via package.json) |
| `npm run seed` | Seed the database with sample user and sales |

## Environment Variables

Copy `.env.example` to `.env` and set the values:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/payout_system?retryWrites=true&w=majority
```

## Project Structure

```
backend/
├── controllers/
│   ├── payoutController.js   # Advance, reconcile, withdraw, status update
│   ├── salesController.js    # Create and list sales
│   └── userController.js     # Get / auto-create users
├── models/
│   ├── Payout.js             # Payout schema
│   ├── Sale.js               # Sale schema with advanceDone flag
│   └── User.js               # User wallet + withdrawal timestamp
├── routes/
│   ├── payoutRoutes.js
│   ├── salesRoutes.js
│   └── userRoutes.js
├── index.js                  # App entry point
├── seed.js                   # Database seeder
├── .env.example              # Env variable template
└── package.json
```

## API Reference

### Sales
- `GET /api/sales?userId=` — List sales for a user
- `POST /api/sales` — Create a sale `{ userId, brand, earning }`

### Payouts
- `POST /api/payouts/advance` — Run advance payout `{ userId }`
- `POST /api/payouts/reconcile` — Reconcile `{ userId, reconciliations: [{ saleId, newStatus }] }`
- `POST /api/payouts/withdraw` — Withdraw `{ userId, amount }`
- `PATCH /api/payouts/:id/status` — Update status `{ status }` → `completed | cancelled | rejected | failed`
- `GET /api/payouts?userId=` — List payouts

### Users
- `GET /api/users` — List all users
- `GET /api/users/:userId` — Get or auto-create user
