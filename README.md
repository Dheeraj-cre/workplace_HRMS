# Workplace HRMS – Human Resource Management System

A full-stack MERN-based Human Resource Management System designed to simplify employee management, attendance, leave tracking, payroll, recruitment, and organizational operations.

##  Live Demo

- **Frontend:** https://client-nine-alpha-73.vercel.app
-
- **GitHub:** https://github.com/Dheeraj-cre/workplace_HRMS

##  Key Features

### Admin & HR Management
- Admin authentication with role-based access.
- Dashboard for HR operations.
- Employee creation, updating, and management.
- Attendance tracking and monitoring.
- Leave requests and approval management.
- Payroll management and PDF payslips.
- Organization and department management.
- Recruitment and applicant management.
- Employee performance and goals.
- Notifications and announcements.

### Employee Self-Service (ESS)
- Employee login and dashboard.
- View and update profile.
- View attendance records.
- Apply for leave and track status.
- View payroll and payslips.
- Manage performance goals.
- Receive notifications.

### Security
- JWT-based authentication.
- Password hashing with bcrypt.
- Protected API routes.
- Role-based authorization.
- HTTP security headers with Helmet.
- API rate limiting.
- Environment-based configuration.

##  Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Styling | Tailwind CSS |
| Routing | React Router DOM |
| HTTP Client | Axios |
| Icons | Lucide React |
| Charts | Recharts |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| Security | Helmet, CORS, Express Rate Limit |
| File Handling | Multer |
| PDF Generation | PDFKit |
| Validation | Zod |
| Deployment | Vercel, Render |
| Version Control | Git, GitHub |

##  System Architecture

```mermaid
flowchart TD
    A[Admin / HR / Employee] --> B[React Frontend]
    B --> C[React Router]
    C --> D[Axios API Client]
    D --> E[Express.js REST API]
    E --> F[JWT Authentication]
    F --> G[Role-Based Authorization]
    G --> H[Controllers]
    H --> I[Mongoose Models]
    I --> J[(MongoDB Atlas)]

    H --> K[PDF Payslip Generation]
    H --> L[File Uploads]
```

##  Application Workflow

```mermaid
flowchart TD
    A[User Opens Application] --> B[Login]
    B --> C{Credentials Valid?}
    C -->|No| B
    C -->|Yes| D{Check User Role}
    D -->|Admin / HR| E[Admin Dashboard]
    D -->|Manager| F[Manager Dashboard]
    D -->|Employee| G[Employee Dashboard]

    E --> H[Manage HR Operations]
    F --> H
    G --> I[Employee Self-Service]

    H --> J[Backend API]
    I --> J
    J --> K[(MongoDB Database)]
```

##  Project Structure

```text
workplace_HRMS/
│
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── features/
│       ├── pages/
│       ├── services/
│       ├── layouts/
│       ├── App.jsx
│       └── main.jsx
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   ├── scripts/
│   └── package.json
│
└── README.md
```

##  Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Dheeraj-cre/workplace_HRMS.git
cd workplace_HRMS
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the `server` folder:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
CLIENT_URL=http://localhost:5173

ADMIN_NAME=Admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_secure_password
```

Start the backend:

```bash
npm run dev
```

Backend runs at: `http://localhost:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` folder:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at: `http://localhost:5173`

## Main API Modules

| Module | Endpoint |
|---|---|
| Authentication | `/api/auth` |
| Employees | `/api/employees` |
| Attendance | `/api/attendance` |
| Leaves | `/api/leaves` |
| Payroll | `/api/payroll` |
| Payslips | `/api/payslips` |
| Organization | `/api/organization` |
| Recruitment | `/api/recruitment` |
| Performance | `/api/performance` |
| Employee Self-Service | `/api/ess` |
| Notifications | `/api/notifications` |
| Announcements | `/api/announcements` |

## ☁️ Deployment

**Frontend – Vercel**
- Root Directory: `client`
- Framework: Vite
- Build Command: `npm run build`
- Output Directory: `dist`
- Environment Variable: `VITE_API_URL`

**Backend – Render**
- Root Directory: `server`
- Build Command: `npm install`
- Start Command: `npm start`
- Configure MongoDB, JWT, and frontend URL environment variables.

**Database – MongoDB Atlas**
- Cloud-hosted database.
- Configure database access and network permissions securely.

##  User Roles

| Role | Access |
|---|---|
| SUPER_ADMIN | Full system access |
| HR_ADMIN | HR and employee management |
| MANAGER | Assigned management operations |
| EMPLOYEE | Employee Self-Service |

##  Project Objective

The objective of Workplace HRMS is to provide a centralized platform for managing daily HR activities, improving employee data organization, reducing manual work, and simplifying workforce management.

##  Developer

**Dheeraj Srivastava**

- GitHub: https://github.com/Dheeraj-cre
- LinkedIn: https://linkedin.com/in/dheerajsri

