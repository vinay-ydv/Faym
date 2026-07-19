# Frontend — Payout Management UI

React + Vite + Tailwind CSS v4 frontend.

## Setup

```bash
npm install
```

## Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build locally |

> Development server runs on **http://localhost:5173**

## Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── Dashboard.jsx       # Wallet balance & stats overview
│   │   ├── SalesTable.jsx      # Add sales & trigger advance payout
│   │   ├── AdminPanel.jsx      # Reconcile pending sales
│   │   └── PayoutHistory.jsx   # Withdraw funds & payout history
│   ├── App.jsx                 # Root layout, tab nav, user switcher
│   ├── App.css                 # Button styles, badges, toast animations
│   ├── index.css               # Global dark theme, glassmorphism
│   └── main.jsx                # React entry point
├── index.html
├── vite.config.js
└── package.json
```

## API Base URL

All components call the backend directly via axios at:

```
http://localhost:5000/api
```

Make sure the backend is running before starting the frontend.

## UI Tabs

| Tab | Description |
|-----|-------------|
| **Dashboard** | Wallet balance, total/pending earnings, sale counts |
| **Sales** | View all sales, add a new sale, run 10% advance payout |
| **Admin Panel** | Approve or reject pending sales, view reconciliation breakdown |
| **Payouts** | Withdraw wallet funds, view payout history, simulate failure/cancel |
