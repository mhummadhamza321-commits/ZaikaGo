# 🍔 ZaikaGo — MERN Food Delivery Application

ZaikaGo is a full-stack food delivery web application built with the MERN stack. It provides customers with an intuitive food ordering experience and administrators with tools to manage food items, monitor orders, and track business statistics.

## 🌐 Live Demo

- **Frontend:** https://zaikago-alpha.vercel.app
- **Backend API:** https://zaika-go-chi.vercel.app

## 📸 Application Screenshots

### Homepage
![ZaikaGo Homepage](screenshots/homepage.png)

### Explore Foods
![Explore Foods](screenshots/foods.png)

### Shopping Cart
![Shopping Cart](screenshots/cart.png)

### Admin Dashboard
![Admin Dashboard](screenshots/admin-dashboard.png)

### Admin Order Management
![Admin Orders](screenshots/admin-orders.png)

## ✨ Features

### Customer

- User registration and authentication
- Browse food items and categories
- Search and filter food items
- View food details
- Add, update, and remove cart items
- Automatic cart total calculation
- Checkout with Cash on Delivery (COD)
- Place food orders
- View order history and order status
- Protected customer routes

### Admin

- Admin authentication and role-based access control
- Dashboard with order and revenue statistics
- Manage food items
- View and manage customer orders
- Update order statuses
- Monitor order and sales information

### Order Management

Supported order statuses:

- Pending
- Preparing
- Out for Delivery
- Delivered
- Cancelled

## 🛠️ Technology Stack

**Frontend**
- React.js
- Vite
- JavaScript (ES6+)
- React Router DOM
- Axios
- Context API
- CSS3 / Bootstrap

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)
- bcryptjs

**Database**
- MongoDB Atlas

**Deployment & Tools**
- Vercel
- Git and GitHub
- Visual Studio Code
- Postman

## 🏗️ Project Architecture

ZaikaGo follows a client-server architecture.

- The React frontend communicates with the Express REST API using Axios.
- The backend handles authentication, authorization, food, cart, and order operations.
- MongoDB stores application data.
- JWT-based authentication protects customer and administrator routes.

## 📁 Project Structure

```text
ZaikaGo/
├── client/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── context/
│       ├── pages/
│       └── utils/
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   └── server.js
│
├── scripts/
├── .gitignore
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js
- npm
- MongoDB database
- Git

### 1. Clone the repository

```bash
git clone https://github.com/mhummadhamza321-commits/ZaikaGo.git
cd ZaikaGo
```

### 2. Configure the backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
```

Start the backend:

```bash
npm run dev
```

The backend will run locally at:

`http://localhost:5000`

### 3. Configure the frontend

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the local URL provided by Vite.

## 🔐 Environment Variables

| Variable | Location | Purpose |
|---|---|---|
| `MONGODB_URI` | Server | MongoDB connection string |
| `JWT_SECRET` | Server | JWT signing secret |
| `PORT` | Server | Backend port |
| `VITE_API_URL` | Client | Backend API base URL |

**Security:** Never commit actual environment files, database credentials, or JWT secrets to GitHub.

## 💳 Payment Information

The application currently supports Cash on Delivery (COD). Online payment gateway integration is not included.

## 🚀 Deployment

The application is deployed using Vercel:

- Frontend: Vercel
- Backend: Vercel
- Database: MongoDB Atlas

The production frontend communicates with the deployed backend API.

## 📌 Project Status

**Deployed and operational.**

Core customer and administrator workflows have been verified in production, including authentication, food browsing, cart management, checkout, order placement, and order status management.

## 👨‍💻 Developer

**Muhammad Hamza**

- GitHub: https://github.com/mhummadhamza321-commits
- LinkedIn: https://www.linkedin.com/in/muhmmad-hamza-094639335

---

Built with ❤️ using the MERN stack.
