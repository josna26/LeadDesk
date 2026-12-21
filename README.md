# LeadDesk — Enquiry Management System

LeadDesk is a full-stack enquiry management application designed to help businesses collect, organize, track, and manage incoming project enquiries through a centralized admin workspace.

The application provides a public enquiry submission portal and a secure admin dashboard with lead tracking, filtering, status management, and CSV export capabilities.

**Live Application:** https://leaddesk-frontend-blond.vercel.app/

**Backend API:** https://leaddesk-backend-cgyp.onrender.com

**GitHub Repository:** https://github.com/josna26/LeadDesk

## Features

### Public Enquiry Portal
- Submit project enquiries through a responsive form.
- Client-side and server-side input validation.
- Indian mobile number validation.
- Duplicate enquiry detection based on email or phone number within 24 hours.
- Existing enquiries are updated instead of creating duplicates.
- Honeypot field to help prevent automated spam submissions.
- Rate limiting of 5 submissions per IP address per hour.

### Admin Authentication
- Password-based administrator login.
- Password verification using bcrypt.
- Secure session-based authentication.
- HTTP-only session cookies.
- Protected admin routes.
- Session persistence using MongoDB.
- Login rate limiting.

### Admin Dashboard
- View all submitted enquiries.
- Search enquiries by name, email, or phone number.
- Filter enquiries by budget and status.
- Update lead statuses:
  - New
  - Contacted
  - Qualified
  - Lost
- Maintain a timestamped status history.
- Pagination for enquiry records.
- Export filtered enquiries as CSV.
- Total enquiry count remains independent of active filters.

### Automation and Operations
- Qualified-lead webhook notifications with retry handling.
- Protected daily reporting endpoint.
- Daily enquiry statistics grouped by status and budget.
- Secret-header authentication for scheduled reporting requests.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Styling | CSS |
| Icons | Lucide React |
| Notifications | React Toastify |
| HTTP Client | Axios |
| Routing | React Router DOM |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | Express Session, bcrypt |
| Security | Helmet, CORS, express-rate-limit |
| Testing | Vitest, Supertest |

## Project Structure

```text
LeadDesk/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── tests/
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── .env.example
│   └── package.json
│
├── README.md
└── OPERATIONS.md
```

## Getting Started

### Prerequisites

- Node.js (v22 recommended)
- npm
- MongoDB database
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/josna26/LeadDesk.git
cd LeadDesk
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example` as a reference.

Configure the following environment variables:

| Variable | Description |
|---|---|
| `PORT` | Backend server port |
| `NODE_ENV` | Application environment |
| `MONGODB_URI` | MongoDB connection string |
| `FRONTEND_URL` | Frontend origin |
| `SESSION_SECRET` | Secret used for session management |
| `ADMIN_PASSWORD_HASH` | bcrypt hash of the admin password |
| `COOKIE_SAME_SITE` | Session cookie SameSite policy |
| `QUALIFIED_WEBHOOK_URL` | Optional qualified-lead webhook endpoint |
| `QUALIFIED_WEBHOOK_SECRET` | Optional webhook authentication secret |
| `CRON_SECRET` | Secret for daily cron endpoint authentication |

Start the backend:

```bash
npm run dev
```

The backend runs locally at:

`http://localhost:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

The frontend runs locally at:

`http://localhost:5173`

## API Overview

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/leads` | Submit a new enquiry | Public |
| POST | `/api/auth/login` | Admin login | Public |
| POST | `/api/auth/logout` | Admin logout | Admin |
| GET | `/api/auth/me` | Check authentication status | Public |
| GET | `/api/admin/leads` | Retrieve and filter enquiries | Admin |
| PATCH | `/api/admin/leads/:id/status` | Update lead status | Admin |
| GET | `/api/admin/leads/export.csv` | Export enquiries as CSV | Admin |
| GET | `/api/cron/daily` | Generate previous day's enquiry report | Cron secret |

Admin endpoints require an authenticated administrator session.

The daily cron endpoint requires the `x-cron-secret` request header.

## Testing

Backend automated tests are implemented using Vitest and Supertest.

Run the test suite:

```bash
cd backend
npm test
```

The test suite covers:
- Enquiry input validation.
- Invalid email and phone number handling.
- Duplicate enquiry detection.
- Honeypot submissions.
- Submission rate limiting.
- Admin authentication.

**Latest recorded test result: 17 tests passed.**

## Deployment

LeadDesk is deployed using the following services:

| Component | Deployment Platform | URL |
|---|---|---|
| Frontend | Vercel | https://leaddesk-frontend-blond.vercel.app/ |
| Backend | Render | https://leaddesk-backend-cgyp.onrender.com |
| Database | MongoDB Atlas | Managed database |

The backend health endpoint can be accessed at:

`https://leaddesk-backend-cgyp.onrender.com/api/health`

Production configuration uses environment variables for database connectivity, CORS, session security, and other sensitive settings.

## Security Considerations

- Passwords are verified using bcrypt.
- Sensitive configuration is stored in environment variables.
- Session cookies use HTTP-only protection and production HTTPS security settings.
- Admin APIs are protected by session authentication.
- Public enquiry submissions are validated on both client and server.
- Rate limiting helps prevent excessive requests.
- CSV export includes protection against spreadsheet formula injection.
- Cron reporting requires secret-header authentication.

## Scalability and Design Considerations

**Question: LeadDesk now gets 50,000 leads a day and 20 staff use it. What breaks first, and what would you change?**

At this scale, the first bottlenecks would likely be database query performance, concurrent request handling, and the reliability of webhook processing. Retrieving and filtering large enquiry collections without appropriate indexing could increase response times. Processing webhook notifications within request flows could also affect application responsiveness.

I would introduce indexes on frequently queried fields such as creation date, email, phone, and status, and optimize pagination using indexed cursor-based queries. I would move webhook delivery into a persistent background job queue so that retries do not block API requests and pending jobs survive server restarts.

For 20 staff members, I would introduce individual staff accounts, role-based access control, and audit logs to track changes made to enquiries. I would also add monitoring, structured logging, and load testing to identify bottlenecks before they affect users.

## What I Would Improve With Two More Days

1. **Persistent webhook processing:** Implement a MongoDB-backed job queue or outbox pattern to reliably store pending qualified-lead notifications and retry failed deliveries even after server restarts.
2. **Staff roles and audit logs:** Add individual staff accounts, role-based permissions, and an audit trail for enquiry updates and administrative actions.
3. **Monitoring and reliability:** Introduce structured application logging, error monitoring, and automated alerts for database failures and unsuccessful webhook deliveries.

## AI Usage Disclosure

AI-assisted tools were used during development for brainstorming, troubleshooting, reviewing implementation approaches, and documentation support.

The development process involved independently working through the application architecture, integrating the frontend and backend, configuring MongoDB and deployment environments, implementing application functionality, debugging integration issues, and validating behavior through manual testing and automated tests.

AI-generated suggestions were reviewed and adapted rather than treated as verified implementations. Final changes were tested against the running application.

## Author

**Josna John**

B.Tech — Computer Science and Engineering

GitHub: [josna26](https://github.com/josna26)

---

*LeadDesk — A Full-Stack Enquiry Management Application.*