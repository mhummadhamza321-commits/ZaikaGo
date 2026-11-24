# 🍔 ZaikaGo — MERN Food Delivery App

ZaikaGo is a full-stack food delivery web application built using the MERN stack. It provides customers with a convenient food ordering experience and administrators with tools to manage food items and customer orders.

## ✨ Features

### Customer
- User registration and login
- Browse food items and categories
- View food details
- Add, update, and remove cart items
- Secure checkout with Cash on Delivery
- Place food orders
- View order history and track order status
- Protected user routes

### Admin
- Admin dashboard
- Manage food items
- View and manage customer orders
- Update order statuses
- View order statistics

## 🛠️ Tech Stack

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

**Development Tools**
- Git and GitHub
- Visual Studio Code
- Postman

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
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js and npm
- MongoDB database
- Git

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd ZaikaGo
```

### 2. Set up the backend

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

### 3. Set up the frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the local URL provided by Vite in your browser.

## 🔐 Environment Variables

Never commit your actual `.env` file, database credentials, or JWT secret to GitHub.

Use your own environment variable values when configuring the application.

## 💳 Payment Method

The current application supports Cash on Delivery (COD). Online payment gateway integration is not included.

## 📌 Project Status

Core customer and admin functionality has been implemented. GitHub publication and production deployment are in progress.

## 👨‍💻 Developer

**Muhammad Hamza**

- GitHub: https://github.com/mhummadhamza321-commits
- LinkedIn: https://www.linkedin.com/in/muhmmad-hamza-094639335

---

Built with ❤️ using the MERN stack.