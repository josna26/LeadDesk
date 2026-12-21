# LeadDesk — Operations Guide

This document describes the daily operational workflow, automation procedures, monitoring, failure detection, and recovery steps for LeadDesk.

## 1. System Overview

LeadDesk supports the collection and management of customer enquiries through a public submission portal and an administrator dashboard.

The main operational components are:

- **Frontend:** React application deployed on Vercel.
- **Backend:** Express.js API deployed on Render.
- **Database:** MongoDB Atlas.
- **Authentication:** Session-based administrator authentication with MongoDB session storage.
- **Webhook integration:** Notifications for enquiries marked as Qualified.
- **Daily reporting:** Protected endpoint that generates the previous day's enquiry statistics.

### Production Services

| Component | Service |
|---|---|
| Frontend | https://leaddesk-frontend-blond.vercel.app/ |
| Backend | https://leaddesk-backend-cgyp.onrender.com |
| Health Check | https://leaddesk-backend-cgyp.onrender.com/api/health |
| Database | MongoDB Atlas |

---

## 2. SOP-07: Daily End-of-Day Update

### Objective

Ensure that enquiry records are reviewed, lead statuses are updated, and the daily operational summary is available at the end of each working day.

### Daily Procedure

1. Open the LeadDesk admin dashboard.
2. Log in using the authorized administrator credentials.
3. Review all newly submitted enquiries.
4. Verify customer contact information and enquiry details.
5. Update each lead's status based on its progress:
   - New
   - Contacted
   - Qualified
   - Lost
6. Verify that status changes have been saved.
7. Review qualified enquiries and confirm that webhook processing has been attempted.
8. Generate or retrieve the previous day's enquiry report using the protected daily reporting endpoint.
9. Export the required enquiry records as CSV.
10. Record any failed notifications, unresolved enquiries, or operational issues for follow-up.

### EOD Update Format

Use the following single-line format:

```text
Date: YYYY-MM-DD | Total Enquiries: N | New: N | Contacted: N | Qualified: N | Lost: N | Follow-ups Pending: N | Issues: None/Description
```

Example:

```text
Date: 2026-12-21 | Total Enquiries: 25 | New: 8 | Contacted: 7 | Qualified: 6 | Lost: 4 | Follow-ups Pending: 3 | Issues: None
```

*The example values are illustrative and should not be treated as actual production statistics.*

---

## 3. Workflow Automation

### Qualified-Lead Notification Workflow

**Trigger:** An enquiry's status is changed to `Qualified`.

The system attempts to send a notification to the configured webhook endpoint.

### Automation Steps

1. An administrator updates an enquiry's status to `Qualified`.
2. The backend saves the status change.
3. The qualified-lead webhook process is initiated.
4. The backend sends the notification to the configured webhook URL.
5. If the request fails, the system attempts another delivery.
6. Retry attempts use increasing delays:
   - First retry: 1 second.
   - Second retry: 2 seconds.
7. Each webhook request has a timeout of 10 seconds.
8. If delivery continues to fail, the failure should be investigated and followed up manually.

The webhook URL and optional authentication secret are configured through environment variables.

| Variable | Purpose |
|---|---|
| `QUALIFIED_WEBHOOK_URL` | Destination receiving qualified-lead notifications |
| `QUALIFIED_WEBHOOK_SECRET` | Optional webhook authentication secret |

If the webhook URL is not configured, notification delivery is skipped.

### Automation Flowchart

```mermaid
flowchart TD
    A[Admin updates lead status] --> B{Status is Qualified?}
    B -- No --> C[Save status and finish]
    B -- Yes --> D[Save status]
    D --> E[Send webhook notification]
    E --> F{Delivery successful?}
    F -- Yes --> G[Notification delivered]
    F -- No --> H[Wait 1 second]
    H --> I[Retry delivery]
    I --> J{Delivery successful?}
    J -- Yes --> G
    J -- No --> K[Wait 2 seconds]
    K --> L[Final retry]
    L --> M{Delivery successful?}
    M -- Yes --> G
    M -- No --> N[Record and investigate failure]
```

### Human Verification

An administrator should periodically review qualified enquiries and verify that the receiving system has accepted the corresponding notifications.

A successful status update does not necessarily mean that the external webhook successfully processed the notification.

---

## 4. Daily Reporting Automation

### Objective

Generate a summary of enquiries received during the previous calendar day.

### Endpoint

```http
GET /api/cron/daily
```

Production URL:

```text
https://leaddesk-backend-cgyp.onrender.com/api/cron/daily
```

### Authentication

The endpoint requires a secret request header:

```http
x-cron-secret: YOUR_CRON_SECRET
```

The secret is configured using the backend environment variable:

```env
CRON_SECRET=your_secret_value
```

Never expose this secret in frontend code, public repositories, or shared logs.

### Reporting Procedure

1. A scheduled reporting request is sent to the daily endpoint.
2. The backend validates the supplied cron secret.
3. If authentication succeeds, the backend retrieves the previous day's enquiry records.
4. Enquiries are grouped by status and budget.
5. The endpoint returns the resulting statistics as JSON.

### Example Request

```bash
curl -X GET "https://leaddesk-backend-cgyp.onrender.com/api/cron/daily" \
  -H "x-cron-secret: YOUR_CRON_SECRET"
```

### Expected Results

| Scenario | Expected HTTP Status |
|---|---|
| Missing secret header | 401 Unauthorized |
| Incorrect secret | 401 Unauthorized |
| Valid secret | 200 OK |

A successful response contains the previous day's enquiry summary.

**Scheduling note:** The endpoint supports authenticated daily reporting requests. A separate scheduler must invoke it at the desired time. The endpoint's existence alone does not establish that automatic scheduling is active.

---

## 5. Monitoring and Failure Detection

The following checks help identify operational problems.

| Component | Failure Indicator | Detection Method |
|---|---|---|
| Frontend | Application fails to load | Open the production frontend URL |
| Backend | API unavailable | Check `/api/health` |
| Database | Database connection failure | Inspect health endpoint and Render logs |
| Admin authentication | Login or session verification fails | Inspect browser Network tab and backend logs |
| Enquiry submission | Enquiry is not recorded | Check API response and admin dashboard |
| Webhook | Notification not received | Inspect backend logs and receiving endpoint |
| Daily reporting | Report request fails | Check HTTP response and backend logs |

### Health Check

Open:

```text
https://leaddesk-backend-cgyp.onrender.com/api/health
```

A healthy response should indicate that the API is running and the database is connected.

---

## 6. Failure Recovery Procedures

### A. Backend Unavailable

**Symptoms:**
- Frontend cannot retrieve or submit enquiries.
- API health check fails.
- Requests return server errors.

**Recovery:**

1. Open the Render dashboard.
2. Inspect the backend service status.
3. Review the latest deployment and application logs.
4. Check environment variables and MongoDB connectivity.
5. Correct the underlying configuration or application issue.
6. Redeploy or restart the service if required.
7. Verify the health endpoint again.

### B. Database Connection Failure

**Symptoms:**
- Health endpoint reports a database issue.
- Enquiry submissions fail.
- Admin dashboard cannot retrieve records.

**Recovery:**

1. Check MongoDB Atlas cluster availability.
2. Verify the `MONGODB_URI` environment variable.
3. Check Atlas Network Access configuration.
4. Confirm that database credentials are valid.
5. Inspect Render logs for connection errors.
6. Restore connectivity and verify the health endpoint.

Never disable database authentication or expose the cluster to unrestricted network access as a troubleshooting shortcut.

### C. Qualified-Lead Webhook Failure

**Symptoms:**
- An enquiry is marked Qualified.
- The receiving system does not receive the notification.

**Recovery:**

1. Confirm that `QUALIFIED_WEBHOOK_URL` is configured.
2. Verify that the destination endpoint is available.
3. Check the optional webhook authentication secret.
4. Inspect backend logs for timeout or delivery errors.
5. Confirm whether the configured retry attempts were exhausted.
6. Notify the responsible administrator.
7. If the notification remains undelivered, arrange manual follow-up or retry using the receiving system's supported procedure.

**Important:** The current retry mechanism is not a durable background queue. Pending retries may not survive a backend process restart. A persistent outbox or job queue is recommended as a future improvement.

### D. Daily Report Failure

**Symptoms:**
- The reporting request returns an error.
- The report is missing or incomplete.

**Recovery:**

1. Verify that the backend is running.
2. Confirm that the `CRON_SECRET` environment variable is configured.
3. Ensure the request includes the correct `x-cron-secret` header.
4. Inspect the HTTP response and backend logs.
5. Check database connectivity.
6. Correct the underlying issue.
7. Retry the reporting request.
8. Record the incident and notify the administrator if the report remains unavailable.

### E. Administrator Login Failure

**Symptoms:**
- Login credentials are rejected.
- Dashboard redirects to the login page.
- Authentication does not persist.

**Recovery:**

1. Verify the administrator credentials.
2. Check that `ADMIN_PASSWORD_HASH` is correctly configured.
3. Verify that MongoDB session storage is available.
4. Inspect browser cookies and the Network tab.
5. Confirm production CORS and secure cookie configuration.
6. Inspect backend logs for session or authentication errors.
7. Test login and dashboard access again.

---

## 7. Security and Operational Guidelines

- Never commit `.env` files or production secrets.
- Restrict access to administrator credentials.
- Do not share cron or webhook secrets in public channels.
- Use HTTPS for production communication.
- Keep MongoDB Atlas access restricted to authorized network sources.
- Review application logs when investigating failures.
- Do not manually modify production records without authorization.
- Verify important status updates and notification delivery.

---

## 8. Future Operational Improvements

The following improvements would strengthen production reliability:

1. Implement a persistent webhook outbox or job queue to preserve failed notifications across restarts.
2. Configure an external scheduler to invoke the daily reporting endpoint automatically.
3. Add structured logging, error monitoring, and alert notifications.
4. Introduce automated backups and a documented database restoration procedure.
5. Add individual staff accounts and audit logs for administrative actions.

---

**Document:** LeadDesk Operations Guide  
**Application:** LeadDesk — Enquiry Management System  
**Purpose:** Daily operations, automation, monitoring, and recovery.