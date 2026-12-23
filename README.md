# Food4U — Full-stack food ordering app

Food4U is a React + Vite frontend with an Express API backend. The original Food4U visual theme and page styles are retained, with small additions for the logout button, form feedback and checkout fields.

## Features

- Home, About Us, Veg, Non-Veg, Desserts and Drinks pages
- Responsive menu cards and add-to-cart buttons
- Redux cart with browser refresh persistence
- Backend registration and login (bcrypt password hashing + JWT sessions)
- Authenticated Cash on Delivery orders saved by the backend
- Contact form messages saved by the backend
- Order history API endpoint (`GET /api/orders/mine`)

## Requirements

- Node.js 18 or newer
- npm

## Run locally

1. Open a terminal in this project folder.
2. Install packages:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env` and change `JWT_SECRET` to a long random value.
4. Start the frontend and backend together:

   ```bash
   npm run dev
   ```

5. Open `http://localhost:5173`.

The frontend runs on port 5173 and the API runs on port 5000. Vite forwards `/api` requests to the backend.

## Production build

```bash
npm run build
npm run server
```

The Express server serves the built frontend from `dist` and the API from `/api`.

## API endpoints

- `GET /api/health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me` (Bearer token)
- `POST /api/orders` (Bearer token; Cash on Delivery)
- `GET /api/orders/mine` (Bearer token)
- `POST /api/contact`

## Important production notes

This package uses a JSON file at `server/data/db.json` for simple local development. It is not a suitable persistent database for serverless deployments or multi-instance production hosting. Use PostgreSQL, MongoDB Atlas or another managed database before public production deployment. Set a strong `JWT_SECRET`, configure HTTPS and restrict CORS to the real frontend origin.

Cash on Delivery is implemented. Online UPI/card payment is intentionally not represented as complete: it requires a real payment gateway account, server-side payment verification and webhook configuration.


## UPI payments
Checkout supports Cash on Delivery and manual UPI payments to `rishitach12@oksbi`.
For UPI, the customer pays in their UPI app, enters the transaction reference/UTR,
and the order is saved with payment status `Pending manual verification`.
The app does not automatically verify UPI transfers. Confirm the payment in the
recipient bank/UPI app before treating an order as paid.
