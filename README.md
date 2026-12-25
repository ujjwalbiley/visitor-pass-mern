# Visitor Pass Management System (MERN)

Digital visitor management system: visitor pre-registration, employee approval, QR-code passes, check-in/check-out logs, and an admin dashboard.

## Features

- JWT auth with role-based access (Admin, Security, Employee, Visitor)
- Visitor registration and pre-registration
- Employee invite, approve/reject
- QR-code pass issuance
- QR scan check-in/check-out with audit logs
- Dashboard: stats, search, filters, CSV export

## Tech Stack

- **Frontend:** React, React Router
- **Backend:** Node.js, Express, Mongoose
- **Database:** MongoDB Atlas
- **Auth:** JWT, bcryptjs
- **Others:** qrcode, nodemailer

## Setup

### 1. Backend

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
PORT=4000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret
```

```bash
npm run seed
npm run dev
```

### 2. Frontend

```bash
cd frontend
npm install
npm start
```

Open http://localhost:3000

## Demo Logins

| Role     | Email                | Password      |
|----------|----------------------|---------------|
| Admin    | admin@demo.com       | admin123      |
| Security | security@demo.com    | security123   |
| Employee | employee@demo.com    | employee123   |

## Screenshots

Screenshots `screenshots/` folder mein hain:


![Login]
![alt text](Photos/Login.png)

![alt text](Photos/Appointment.png)
![Appointments]

![alt text](Photos/IssuePass.png)
![IssuePass]

![alt text](<Photos/Checked InOut.png>)
![Scanner]

![alt text](Photos/Dashboard.png)
![Dashboard]

## Demo Video
[Watch the demo](https://youtu.be/JdvwqTHYJ9Y)