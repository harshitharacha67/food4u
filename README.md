# Food4U

Food4U is a full-stack food ordering web app built with React and Express. Customers can browse the menu, create an account, apply coupons and place orders with cash on delivery or UPI.

**Live site:** https://food4u-two.vercel.app

## Features

- **Menu:** separate pages for veg, non-veg, desserts and drinks
- **Shopping cart:** managed with Redux Toolkit and kept after a page refresh
- **User accounts:** sign up and log in with bcrypt password hashing and JWT sessions
- **Checkout:** cash on delivery, or UPI payment by QR code
- **Coupons:** discount codes applied in the cart
- **Order confirmation:** confirmation emails sent through EmailJS
- **Server-side checks:** the API validates item prices, quantities and contact details
- **Contact form:** messages are saved by the backend
- **Responsive design:** works on phones and desktops

## Tech Stack

| Area | Technologies |
|---|---|
| Frontend | React, React Router, Redux Toolkit, CSS |
| Backend | Node.js, Express |
| Authentication | JWT, bcrypt |
| Storage | JSON file |
| Email | EmailJS |
| Build tool | Vite |

## Try It Online

https://food4u-two.vercel.app/home

## API Endpoints

| Method | Endpoint | Description | Login required |
|---|---|---|---|
| GET | `/api/health` | Check that the API is running | No |
| POST | `/api/auth/register` | Create an account | No |
| POST | `/api/auth/login` | Log in | No |
| GET | `/api/auth/me` | Get the current user | Yes |
| POST | `/api/orders` | Place an order | Yes |
| GET | `/api/orders/mine` | Get the user's orders | Yes |
| POST | `/api/contact` | Send a message | No |

## Project Structure

```
food4u/
├── server/
│   ├── index.js       # Express API
│   └── db.js          # JSON file storage
├── src/
│   ├── App.jsx        # Routes and navigation
│   ├── Cart.jsx       # Cart, coupons and checkout
│   ├── CartSlice.js   # Redux cart state
│   ├── api.js         # API requests and login session
│   └── ...            # Menu, login and other pages
└── .env.example       # Sample environment variables
```

## Known Limitations

- Data is stored in a JSON file, so it is suitable for a demo but not for production.
- UPI payments appear only when the `VITE_UPI_ID` environment variable is set.
- UPI payments are not verified automatically. The customer enters a transaction reference, which must be checked manually.

## Future Improvements

- Move data storage to MongoDB
- Add an order history page and order tracking
- Integrate a payment gateway with automatic verification

## Author

**Harshitha Racha**
GitHub: [@harshitharacha67](https://github.com/harshitharacha67)
