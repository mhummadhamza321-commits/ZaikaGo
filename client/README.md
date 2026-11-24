# ZaikaGo — Frontend

A modern and responsive food delivery application built with React and Vite.

## Overview

ZaikaGo provides a user-friendly food ordering experience with a premium interface, food categories, shopping cart, checkout, and order tracking.

## Tech Stack

- React.js
- Vite
- JavaScript (ES6+)
- React Router DOM
- Axios
- Context API
- CSS3
- Bootstrap

## Features

- Responsive homepage and navigation
- Browse foods by category
- Food details and search
- Shopping cart management
- User registration and login
- Protected customer and admin routes
- Checkout with Cash on Delivery
- Customer order history and tracking
- Admin dashboard and order management

## Getting Started

### 1. Navigate to the client directory

```bash
cd client
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

The application will be available at the local URL displayed by Vite, usually:

`http://localhost:5173`

## Backend Configuration

The frontend communicates with the ZaikaGo Express backend.

Make sure the backend is running and the API URL configured in the frontend points to the correct server.

Default development API:

`http://localhost:5000`

## Project Structure

```text
client/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   ├── context/
│   ├── pages/
│   ├── utils/
│   ├── App.jsx
│   ├── App.css
│   └── main.jsx
├── package.json
└── vite.config.js
```

## Project Status

Developed as a full-stack MERN portfolio project. Deployment and additional improvements are in progress.