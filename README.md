# 🎟️ StagePass – Event Booking & Management System

StagePass is a full-stack event booking and management web application that allows users to explore upcoming events, book tickets, view their bookings, and manage cancellations. Administrators can manage events, monitor availability, and control the event listing.

## 🚀 Features

### 👤 User Features
- User Registration and Login
- Secure Password Hashing
- JWT-based Authentication
- Browse Upcoming Events
- Search Events by Name and Venue
- Filter Events by Category
- Book Event Tickets
- Automatic Ticket Price Calculation
- View My Bookings
- Cancel Bookings
- Automatic Seat Restoration after Cancellation

### 🛠️ Admin Features
- Admin Authentication and Authorization
- Admin Dashboard
- Create New Events
- View and Manage Events
- Update Event Details
- Delete Events
- Add Available Seats
- Manage Event Information

## 💻 Technologies Used

### Frontend
- React.js
- Vite
- Tailwind CSS
- React Router
- Lucide React Icons
- JavaScript

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)
- bcryptjs
- dotenv

### Testing
- Node.js Test Runner
- Supertest

## 📁 Project Structure

```text
INCUBYTE-ASSESSMENT/
│
├── backend/
│   ├── server.js
│   ├── package.json
│   ├── src/
│   │   ├── app.js
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── models/
│   │   └── routes/
│   └── tests/
│
├── frontend/
│   ├── package.json
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── App.css
│       ├── index.css
│       ├── config/
│       ├── assets/
│       └── pages/
│           ├── Admin.jsx
│           ├── Login.jsx
│           ├── Register.jsx
│           └── MyBookings.jsx
│
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB Atlas account or MongoDB instance
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/itankit2506-ak/INCUBYTE-ASSESSMENT.git
```

```bash
cd INCUBYTE-ASSESSMENT
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=1h
```

Add your own MongoDB connection string and a secure JWT secret.

Start the backend server:

```bash
npm run dev
```

Backend runs at:

```text
http://localhost:5000
```

Health Check:

```text
http://localhost:5000/api/health
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Start the frontend development server:

```bash
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

The Vite development server proxies API requests to the backend running on port 5000.

## 🔗 Main API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | API health check |
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | User login |
| GET | `/api/events` | Get upcoming events |
| GET | `/api/events/search` | Search and filter events |
| POST | `/api/events` | Create event (Admin) |
| PUT | `/api/events/:id` | Update event (Admin) |
| DELETE | `/api/events/:id` | Delete event (Admin) |
| POST | `/api/events/:id/book` | Book event tickets |
| POST | `/api/events/:id/add-seats` | Add available seats (Admin) |
| GET | `/api/bookings/me` | Get user's bookings |
| POST | `/api/bookings/:id/cancel` | Cancel booking |

Protected endpoints require a valid JWT authentication token.

## 🧪 Testing

To execute backend tests:

```bash
cd backend
node --test --test-concurrency=1
```

The backend test suite has successfully passed **51 tests** during project verification.

## 🏗️ Production Build

To create the frontend production build:

```bash
cd frontend
npm run build
```

The generated production files are stored in the `frontend/dist` directory.

## 🔐 Security

- Passwords are hashed before being stored.
- JWT authentication protects private routes.
- Admin routes use role-based authorization.
- Ticket quantity and seat availability are validated.
- Environment variables are excluded from Git tracking.

**Note:** The current booking implementation records confirmed bookings and manages seat availability. A payment gateway is not integrated.

## 🎯 Project Objective

The main objective of StagePass is to provide a simple and user-friendly platform for discovering events and managing ticket bookings while giving administrators tools to manage event listings and ticket availability.

## 👨‍💻 Developer

**Ankit Raymal**

GitHub: [@itankit2506-ak](https://github.com/itankit2506-ak)

## 📌 Repository

[StagePass – Event Booking & Management System](https://github.com/itankit2506-ak/INCUBYTE-ASSESSMENT)

---

⭐ If you find this project useful, consider giving the repository a star.


## AI Assistance & Development Process

AI tools were used during the development of StagePass as supporting tools for learning, problem-solving, and improving development efficiency.

### How AI Was Used

- **Understanding Concepts:** Used ChatGPT to understand unfamiliar technical concepts and explore implementation approaches.
- **Code Assistance:** Took guidance on React components, Express.js APIs, authentication, and backend functionality.
- **Debugging:** Used AI assistance to investigate errors, understand their causes, and explore possible solutions.
- **Integration:** Took guidance while connecting the frontend, backend, and MongoDB database.
- **Deployment:** Used AI assistance to troubleshoot deployment, environment variables, database connectivity, and CORS configuration.

### Developer's Responsibility

AI-generated suggestions were treated as guidance rather than blindly accepted solutions. I reviewed and integrated changes into the project and manually verified important workflows, including user authentication, event browsing, ticket booking, booking history, cancellation, and seat restoration.

Using AI also helped me identify areas where my understanding could improve. I am continuing to strengthen my knowledge of the codebase, automated testing, and software design so that I can confidently explain and maintain the application.

### Areas for Improvement

My next focus is to apply Test-Driven Development more consistently using the Red-Green-Refactor cycle, make smaller incremental commits, improve automated test coverage, and make the code more maintainable.

**StagePass – Discover. Book. Experience.**
