# ReachInbox — Email Scheduling & Outreach Platform

ReachInbox is an email scheduling and outreach platform built with **TypeScript, Express, PostgreSQL, Redis, BullMQ, Elasticsearch, and React/Next.js**.

The backend handles scheduled email delivery, delayed jobs, worker processing, rate limiting, email status tracking, and search indexing. The frontend provides a dashboard for composing, scheduling, and monitoring emails.

---

## 🚀 Features

### Backend

* TypeScript + Express API
* PostgreSQL database
* Prisma ORM
* Redis
* BullMQ delayed jobs
* Configurable worker concurrency
* Scheduled email delivery
* Email status tracking
* Ethereal SMTP integration
* Bull Board job dashboard
* Elasticsearch email indexing
* Scheduled emails API
* Sent emails API
* CSV email processing
* Configurable email rate limiting
* Slack notifications
* Google OAuth authentication
* Idempotent email sending
* Restart-safe scheduled jobs

### Frontend

* Google Login
* User profile information

  * Name
  * Email
  * Avatar
* Logout
* Dashboard
* Scheduled Emails
* Sent Emails
* Compose Email
* CSV upload
* Email address detection
* Email count
* Start time selection
* Configurable delay
* Configurable hourly limit
* Loading states
* Empty states
* Error handling

---

## 🏗️ Architecture

```text
                    ┌─────────────────┐
                    │     Frontend    │
                    │ React / Next.js │
                    └────────┬────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │   Express API   │
                    │   TypeScript    │
                    └────────┬────────┘
                             │
              ┌──────────────┼──────────────┐
              │              │              │
              ▼              ▼              ▼
        ┌──────────┐   ┌──────────┐   ┌──────────────┐
        │PostgreSQL│   │  Redis   │   │ Elasticsearch│
        │  Prisma  │   │          │   │              │
        └──────────┘   └────┬─────┘   └──────────────┘
                            │
                            ▼
                       ┌─────────┐
                       │ BullMQ  │
                       │  Queue  │
                       └────┬────┘
                            │
                            ▼
                       ┌─────────┐
                       │ Worker  │
                       │ x5      │
                       └────┬────┘
                            │
                            ▼
                       ┌─────────┐
                       │  SMTP   │
                       │Ethereal │
                       └─────────┘
```

---

## 📁 Project Structure

```text
reachinbox/
│
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── workers/
│   │   ├── queues/
│   │   ├── middleware/
│   │   └── ...
│   │
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   │
│   ├── package.json
│   ├── tsconfig.json
│   └── ...
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

---

# ⚙️ Tech Stack

| Technology      | Purpose                   |
| --------------- | ------------------------- |
| TypeScript      | Backend development       |
| Express.js      | REST API                  |
| PostgreSQL      | Persistent database       |
| Prisma          | Database ORM              |
| Redis           | Queue/rate-limit storage  |
| BullMQ          | Background job processing |
| Elasticsearch   | Email indexing & search   |
| Ethereal SMTP   | Email testing             |
| Bull Board      | Queue monitoring          |
| React / Next.js | Frontend                  |
| Docker          | Local infrastructure      |

---

# 🐳 Infrastructure

The project uses Docker for local infrastructure.

Services include:

* PostgreSQL
* Redis
* Elasticsearch

Start the services with:

```bash
docker compose up -d
```

Check running containers:

```bash
docker compose ps
```

Stop the services:

```bash
docker compose down
```

---

# 🔧 Backend Setup

## 1. Clone the repository

```bash
git clone <repository-url>
cd reachinbox
```

## 2. Install dependencies

```bash
cd backend
npm install
```

## 3. Configure environment variables

Create a `.env` file inside the `backend` directory.

Example:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/reachinbox"

REDIS_HOST="localhost"
REDIS_PORT=6379

ELASTICSEARCH_NODE="http://localhost:9200"

SMTP_HOST="smtp.ethereal.email"
SMTP_PORT=587
SMTP_USER="your_ethereal_username"
SMTP_PASS="your_ethereal_password"

PORT=5000

EMAIL_DELAY_MS=2000
EMAIL_HOURLY_LIMIT=200
WORKER_CONCURRENCY=5
```

Do not commit `.env` files to Git.

---

# 🗄️ Database Setup

Run Prisma migrations:

```bash
npx prisma migrate dev
```

Generate the Prisma client:

```bash
npx prisma generate
```

Run the database seed:

```bash
npx prisma db seed
```

---

# ▶️ Running the Backend

Start the development server:

```bash
npm run dev
```

Start the BullMQ worker in a separate terminal:

```bash
npm run worker
```

The API and worker should be running simultaneously.

---

# 📬 Email Scheduling

Emails are scheduled through the backend API.

The scheduling flow is:

```text
API Request
    ↓
Validate Email
    ↓
Store Email in PostgreSQL
    ↓
Create BullMQ Delayed Job
    ↓
Redis
    ↓
Worker Picks Up Job
    ↓
Rate Limit Check
    ↓
Send Email through SMTP
    ↓
Update Status → SENT
    ↓
Index Email in Elasticsearch
```

---

# ⏱️ Email Delay & Rate Limiting

The scheduler supports configurable email delivery settings.

Default configuration:

```text
Hourly limit: 200 emails
Minimum delay: 2 seconds
Worker concurrency: 5
```

These values are configurable through environment variables.

```env
EMAIL_DELAY_MS=2000
EMAIL_HOURLY_LIMIT=200
WORKER_CONCURRENCY=5
```

When the hourly limit is reached, the email job should be delayed instead of failing.

Redis is used to maintain rate-limit state across workers.

---

# 📊 Bull Board

Bull Board provides a dashboard for monitoring BullMQ jobs.

It can be used to inspect:

* Waiting jobs
* Delayed jobs
* Active jobs
* Completed jobs
* Failed jobs

Example:

```text
Scheduled Email
      ↓
BullMQ
      ↓
Delayed
      ↓
Waiting
      ↓
Active
      ↓
Completed
```

---

# 🔎 Elasticsearch

Emails are indexed into Elasticsearch after successful processing.

The indexed data can be used to search emails by fields such as:

* Recipient
* Subject
* Body
* Status
* Date

The project also includes an Elasticsearch search API.

---

# 🔐 Authentication

Google OAuth is used for user authentication.

The application supports:

* Google Login
* User name
* User email
* User avatar
* Logout

Authentication flow:

```text
User
 ↓
Google Login
 ↓
Google OAuth
 ↓
Backend Callback
 ↓
Create / Find User
 ↓
Authenticated Session
 ↓
Dashboard
```

---

# 💬 Slack Integration

Slack integration provides notifications when the configured hourly email limit is reached.

Flow:

```text
Email Worker
     ↓
Hourly Limit Reached
     ↓
Check Slack Connection
     ↓
Send Slack Notification
```

If a user has not connected Slack, the application continues normally without crashing.

---

# 🔄 Restart Persistence

Scheduled jobs are stored using BullMQ and Redis.

The application is designed to survive worker/server restarts.

Test:

```text
Schedule Email
      ↓
Stop Worker
      ↓
Restart Worker
      ↓
BullMQ Restores Job
      ↓
Worker Processes Job
      ↓
Email Sent
```

---

# 🛡️ Idempotency

The email sending process includes idempotency protection to prevent the same scheduled email from being sent multiple times.

The expected behavior is:

```text
Same Email Job
      ↓
Already Processed?
   ↙          ↘
 YES           NO
 ↓             ↓
Skip         Send
              ↓
           Mark SENT
```

---

# 🎨 Frontend

The frontend provides a dashboard for managing scheduled and sent emails.

Planned dashboard structure:

```text
┌─────────────────────────────────────────────┐
│ ReachInbox        User Name     [Logout]   │
├─────────────────────────────────────────────┤
│                                             │
│  Scheduled Emails    Sent Emails            │
│                                             │
│  ┌───────────────────────────────────────┐  │
│  │ Compose Email                         │  │
│  │                                       │  │
│  │ Subject: [________________________]   │  │
│  │                                       │  │
│  │ Body:    [________________________]   │  │
│  │                                       │  │
│  │ CSV:     [Upload CSV]                │  │
│  │                                       │  │
│  │ Emails found: 25                     │  │
│  │                                       │  │
│  │ Start Time: [________]               │  │
│  │ Delay:      [________]               │  │
│  │ Hourly Limit:[______]                │  │
│  │                                       │  │
│  │             [ Schedule ]             │  │
│  └───────────────────────────────────────┘  │
│                                             │
└─────────────────────────────────────────────┘
```

The final UI will follow the provided Figma design.

---

# 🧪 Verification

The core email scheduling functionality has been tested successfully.

Verified:

* Email scheduled successfully
* BullMQ worker picked up the job
* Worker processed the email
* Email sent through Ethereal SMTP
* Email status changed to `SENT`
* Email indexed in Elasticsearch
* Bull Board showed completed jobs
* Scheduled email API working
* Sent email API working
* PostgreSQL persistence working
* Redis/BullMQ infrastructure working

---

# 🗺️ Development Roadmap

### Backend

* [x] Project structure
* [x] TypeScript + Express
* [x] PostgreSQL
* [x] Docker infrastructure
* [x] Redis
* [x] Elasticsearch
* [x] Prisma
* [x] Database migration
* [x] Database seed
* [x] Ethereal SMTP
* [x] Email scheduling API
* [x] BullMQ delayed jobs
* [x] BullMQ worker
* [x] Worker concurrency
* [x] Minimum email delay
* [x] Email status tracking
* [x] Bull Board
* [x] Elasticsearch indexing
* [x] Scheduled email API
* [x] Sent email API
* [ ] Configurable rate limiting
* [ ] Redis rate limiter verification
* [ ] Slack OAuth
* [ ] Slack notifications
* [ ] Google OAuth
* [ ] Restart persistence test
* [ ] Idempotency test
* [ ] Elasticsearch search API

### Frontend

* [ ] React / Next.js setup
* [ ] Google Login
* [ ] Dashboard
* [ ] User profile
* [ ] Logout
* [ ] Scheduled Emails
* [ ] Sent Emails
* [ ] Compose Email
* [ ] CSV upload
* [ ] Email detection
* [ ] Email count
* [ ] Start time
* [ ] Delay configuration
* [ ] Hourly limit configuration
* [ ] Loading states
* [ ] Empty states
* [ ] Error handling
* [ ] Figma implementation

### Submission

* [ ] README
* [x] `.gitignore`
* [ ] Private GitHub repository
* [ ] Add required reviewers/collaborators
* [ ] Record demo video
* [ ] Complete ClickUp submission

---

# 🎥 Demo Checklist

The final demo should be kept within **5 minutes**.

Recommended demonstration:

1. Login with Google
2. Open dashboard
3. Compose an email
4. Upload CSV
5. Show detected email addresses
6. Configure start time and delay
7. Schedule emails
8. Show Bull Board
9. Show email being processed
10. Show email in Sent Emails
11. Show Elasticsearch search
12. Demonstrate rate limiting
13. Show Slack notification
14. Stop and restart worker
15. Show scheduled job persistence

---

# 🔒 Security

The following files should never be committed:

```text
.env
.env.local
node_modules/
```

The repository includes a `.gitignore` to prevent these files from being tracked.

Never commit:

* Database passwords
* SMTP credentials
* Google OAuth secrets
* Slack OAuth secrets
* API keys
* Session secrets

---

# 📝 License

This project is currently intended for evaluation and demonstration purposes.
