# 🛒 E-Commerce Platform (MERN Stack)

A full-stack e-commerce platform built with MongoDB, Express.js, React, and Node.js.

## Features

- **Multi-role**: Customer, Seller, Admin
- **Product Management**: CRUD, variants, search, filters, pagination
- **Cart & Checkout**: Multi-step checkout with coupon support
- **Payments**: Stripe (USD), JazzCash (PKR), Easypaisa (PKR), COD
- **Order Tracking**: Status timeline with email notifications
- **Reviews & Ratings**: Verified purchase reviews
- **Wishlist**: Save products for later
- **Admin Dashboard**: Analytics, order/product/user management
- **Real-time Notifications**: Socket.IO powered
- **Responsive**: Mobile-first with Tailwind CSS

## Tech Stack

| Layer      | Technology                        |
| ---------- | --------------------------------- |
| Frontend   | React 18, Vite, Tailwind CSS     |
| State      | Redux Toolkit + RTK Query        |
| Backend    | Node.js, Express.js              |
| Database   | MongoDB + Mongoose               |
| Auth       | JWT + Refresh Tokens, Google OAuth|
| Payments   | Stripe, JazzCash, Easypaisa      |
| Images     | Cloudinary                        |
| Email      | Nodemailer + Handlebars           |
| Real-time  | Socket.IO                         |

## Getting Started

```bash
# Install all dependencies
npm run install-all

# Set up environment variables
# Copy .env.example and fill in values for both server/.env and client/.env

# Run development (both client + server)
npm run dev
```

## Project Structure

```
├── client/          # React frontend (Vite)
├── server/          # Express backend
├── .env.example     # Environment variable template
└── package.json     # Root scripts
```

## License

MIT
