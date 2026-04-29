# System Architecture Overview

## Application Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐  │
│  │ Landing Page │  │ Login/Signup │  │ Dashboard (Admin)    │  │
│  └──────────────┘  └──────────────┘  │ Dashboard (Agent)    │  │
│                                       │ Lead Details         │  │
│                                       │ Analytics           │  │
│                                       └──────────────────────┘  │
└────────────────────────────┬─────────────────────────────────────┘
                             │
                    React Components
                      Socket.io Client
                      API Client (axios)
                             │
┌────────────────────────────▼─────────────────────────────────────┐
│                    MIDDLEWARE LAYER                               │
│  ┌────────────────┐ ┌────────────┐ ┌──────────────────────────┐ │
│  │ Authentication │ │ Validation │ │ Rate Limiting            │ │
│  │ (JWT)          │ │ (Zod)      │ │ (50/min agents, unlim.  │ │
│  │                │ │            │ │  admins)                 │ │
│  └────────────────┘ └────────────┘ └──────────────────────────┘ │
└────────────────────────────┬─────────────────────────────────────┘
                             │
                   Next.js API Routes
                             │
┌────────────────────────────▼─────────────────────────────────────┐
│                      API LAYER                                    │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ POST   /api/auth/register        POST   /api/auth/login │   │
│  │ POST   /api/leads                GET    /api/leads      │   │
│  │ GET    /api/leads/[id]           PUT    /api/leads/[id] │   │
│  │ DELETE /api/leads/[id]           POST   /api/leads/[id]/assign │
│  │ POST   /api/followups            GET    /api/followups  │   │
│  │ PATCH  /api/followups/[id]/complete                    │   │
│  │ GET    /api/analytics/dashboard                        │   │
│  └──────────────────────────────────────────────────────────┘   │
└────────────────────────────┬─────────────────────────────────────┘
                             │
        Business Logic Layer (Utils & Services)
        ├─ Lead Scoring Algorithm
        ├─ Email Notifications
        ├─ WhatsApp URL Generation
        ├─ Analytics Calculations
        ├─ JWT Token Management
        └─ Activity Logging
                             │
┌────────────────────────────▼─────────────────────────────────────┐
│                 PERSISTENCE LAYER                                │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐   │
│  │ User Model │ │ Lead Model │ │Activity Log│ │FollowUp    │   │
│  │ (Mongoose) │ │ (Mongoose) │ │ (Mongoose) │ │ (Mongoose) │   │
│  └────────────┘ └────────────┘ └────────────┘ └────────────┘   │
└────────────────────────────┬─────────────────────────────────────┘
                             │
                        MongoDB Atlas
                    (Cloud Database)
```

## Data Model Relationships

```
                    ┌─────────────┐
                    │    USER     │
                    │ (Admin/Agent)│
                    └──────┬──────┘
                           │
                ┌──────────┴──────────┐
                │                     │
          ┌─────▼─────┐        ┌─────▼─────────┐
          │   LEADS   │        │   FOLLOW-UPS  │
          │  (20M+    │        │  (Scheduled)  │
          │  fields)  │        └───────────────┘
          └─────┬─────┘
                │
                │ assignedTo
                │ (One Lead → One Agent)
                │
          ┌─────▼──────────┐
          │  ACTIVITIES    │
          │  (Audit Trail) │
          └────────────────┘
                 │
          ┌──────┴──────────┐
          │                 │
    (Every Change)   (User Attribution)
```

## Lead Lifecycle

```
┌─────────────────────────────────────────────────────────────┐
│                   LEAD LIFECYCLE                            │
│                                                             │
│  CREATE (New Lead)                                        │
│      ↓                                                     │
│  [Automatic: Score Calculated, Priority Set]             │
│      ↓                                                     │
│  [Email: New Lead Alert → Admins]                         │
│      ↓                                                     │
│  ASSIGNED (Admin assigns to Agent)                        │
│      ↓                                                     │
│  [Email: Assignment Notification → Agent]                 │
│      ↓                                                     │
│  CONTACTED (Agent updates status)                         │
│      ↓                                                     │
│  [Activity: Status Change Logged]                         │
│      ↓                                                     │
│  IN-PROGRESS (Agent working on lead)                      │
│      ↓                                                     │
│  [Activity: Notes Added / Follow-up Set]                  │
│      ↓                                                     │
│  QUALIFIED / REJECTED / CLOSED                            │
│      ↓                                                     │
│  [Final Activity: Lead Completed]                         │
│                                                           │
└─────────────────────────────────────────────────────────────┘
```

## Lead Scoring Algorithm Visualization

```
┌──────────────────────────────────────────────────────────────┐
│               LEAD SCORING ALGORITHM                         │
│                                                              │
│  BUDGET SCORING:                                            │
│  ├─ > 20,000,000 PKR  → 50 pts → HIGH PRIORITY            │
│  ├─ 10-20,000,000 PKR → 30 pts → MEDIUM PRIORITY          │
│  └─ < 10,000,000 PKR  → 10 pts → LOW PRIORITY             │
│                                                              │
│  + SOURCE SCORING:                                          │
│  ├─ Referral  → 25 pts (Highest)                           │
│  ├─ Website   → 20 pts                                     │
│  ├─ Facebook  → 15 pts                                     │
│  ├─ Walk-in   → 10 pts                                     │
│  └─ Other     → 5 pts  (Lowest)                            │
│                                                              │
│  + STATUS ADJUSTMENTS:                                      │
│  └─ New Status → 5 pts                                     │
│                                                              │
│  = FINAL SCORE (Capped at 100)                             │
│                                                              │
│  EXAMPLE:                                                   │
│  Lead from Website inquiry with 25M budget:               │
│  50 (budget) + 20 (website) + 5 (new) = 75/100           │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

## Authentication & Security Flow

```
┌──────────────────────────────────────────────────────────────┐
│              AUTHENTICATION FLOW                             │
│                                                              │
│  1. USER REGISTRATION                                       │
│     Input: Email, Password, Name, Role                      │
│        ↓                                                    │
│     Validation: Email format, Password length              │
│        ↓                                                    │
│     Hash: bcryptjs (10 salt rounds)                         │
│        ↓                                                    │
│     Store: User + Hashed Password in MongoDB               │
│        ↓                                                    │
│     Generate: JWT Token (7-day expiration)                 │
│        ↓                                                    │
│     Return: Token + User Info                              │
│                                                              │
│  2. USER LOGIN                                              │
│     Input: Email, Password                                  │
│        ↓                                                    │
│     Lookup: User by email                                   │
│        ↓                                                    │
│     Compare: Input password vs stored hash                 │
│        ↓                                                    │
│     If match:                                               │
│        ├─ Generate JWT Token                               │
│        ├─ Store in localStorage                            │
│        └─ Redirect to Dashboard                            │
│                                                              │
│  3. API REQUEST                                             │
│     Every Request:                                          │
│        ├─ Extract token from Authorization header          │
│        ├─ Verify JWT signature                             │
│        ├─ Check expiration                                 │
│        ├─ Load user from database                          │
│        └─ Attach to request context                        │
│                                                              │
│  4. ROLE-BASED ACCESS                                       │
│     Check: User role vs Required role                       │
│        ├─ Admin → Full access                              │
│        ├─ Agent → Limited access                           │
│        └─ Unauthorized → 403 Forbidden                     │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

## Email Notification System

```
┌──────────────────────────────────────────────────────────────┐
│            EMAIL NOTIFICATION TRIGGERS                       │
│                                                              │
│  EVENT 1: New Lead Created                                  │
│    ├─ Trigger: After lead saved to DB                      │
│    ├─ Recipients: All admin users                          │
│    ├─ Template: New Lead Alert                             │
│    ├─ Content:                                              │
│    │  - Lead name                                           │
│    │  - Property interest                                   │
│    │  - Budget amount                                       │
│    │  - CTA: "Open CRM" button                             │
│    └─ Status: Async sending                                │
│                                                              │
│  EVENT 2: Lead Assigned                                     │
│    ├─ Trigger: After lead assignment                       │
│    ├─ Recipients: Assigned agent                           │
│    ├─ Template: Assignment Confirmation                    │
│    ├─ Content:                                              │
│    │  - Lead name                                           │
│    │  - Property interest                                   │
│    │  - CTA: "View Lead" button                            │
│    └─ Status: Async sending                                │
│                                                              │
│  EVENT 3: Follow-up Reminder                                │
│    ├─ Trigger: Follow-up scheduled                         │
│    ├─ Recipients: Agent with follow-up                     │
│    ├─ Template: Reminder Alert                             │
│    ├─ Content:                                              │
│    │  - Lead name                                           │
│    │  - Follow-up date                                      │
│    │  - CTA: "Take Action" button                          │
│    └─ Status: Cron-based scheduling                        │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

## Dashboard Analytics Visualization

```
┌──────────────────────────────────────────────────────────────┐
│              ADMIN DASHBOARD METRICS                         │
│                                                              │
│  ┌─────────────────┐  ┌─────────────────┐                  │
│  │  Total Leads    │  │  Overdue F/U    │                  │
│  │      127        │  │       3         │                  │
│  └─────────────────┘  └─────────────────┘                  │
│                                                              │
│  ┌─────────────────┐  ┌─────────────────┐                  │
│  │  High Priority  │  │  Total F/U      │                  │
│  │       42        │  │       18        │                  │
│  └─────────────────┘  └─────────────────┘                  │
│                                                              │
│  LEAD DISTRIBUTION BY STATUS:                              │
│  ├─ New:        12 leads                                    │
│  ├─ Contacted:  32 leads                                   │
│  ├─ In Progress: 43 leads                                   │
│  ├─ Qualified:   8 leads                                    │
│  ├─ Closed:      2 leads                                    │
│  └─ Rejected:    0 leads                                    │
│                                                              │
│  LEAD PRIORITY BREAKDOWN:                                   │
│  ├─ High:   42 (RED)                                        │
│  ├─ Medium: 56 (YELLOW)                                     │
│  └─ Low:    29 (GREEN)                                      │
│                                                              │
│  AGENT PERFORMANCE:                                         │
│  ├─ Ahmed Ali:     15 assigned, 2 closed (13% conversion) │
│  ├─ Fatima Khan:   20 assigned, 3 closed (15% conversion) │
│  ├─ Hassan Khan:   18 assigned, 1 closed (5% conversion)  │
│  └─ Ayesha Ali:    12 assigned, 2 closed (16% conversion) │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

## Database Indexing Strategy

```
┌──────────────────────────────────────────────────────────────┐
│             DATABASE INDEXES                                 │
│                                                              │
│  LEADS COLLECTION:                                          │
│  ├─ assignedTo + createdAt (Agent's leads, sorted)         │
│  ├─ status + priority (Filter combinations)                 │
│  ├─ createdAt (Time-based queries)                         │
│  └─ source (Source tracking)                               │
│                                                              │
│  ACTIVITIES COLLECTION:                                     │
│  ├─ leadId + createdAt (Lead activity timeline)            │
│  ├─ userId + createdAt (User activity history)             │
│  └─ action + createdAt (Activity type tracking)            │
│                                                              │
│  FOLLOWUPS COLLECTION:                                      │
│  ├─ agentId + status (Agent's follow-ups)                  │
│  ├─ leadId (Lead's follow-ups)                             │
│  └─ scheduledDate (Chronological ordering)                 │
│                                                              │
│  BENEFITS:                                                  │
│  ├─ Fast queries                                            │
│  ├─ Reduced memory usage                                    │
│  ├─ Better disk I/O                                         │
│  └─ Improved sorting performance                           │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

## Rate Limiting Strategy

```
┌──────────────────────────────────────────────────────────────┐
│            RATE LIMITING IMPLEMENTATION                      │
│                                                              │
│  AGENT LIMITS:                                              │
│  ├─ 50 requests per minute                                 │
│  ├─ Window: Rolling 60-second window                        │
│  ├─ Tracking: By user ID                                   │
│  └─ Response: 429 Too Many Requests                        │
│                                                              │
│  ADMIN LIMITS:                                              │
│  ├─ 0 (unlimited) or configured higher                     │
│  ├─ Reason: Admins manage system                           │
│  ├─ Tracking: By user ID                                   │
│  └─ Response: No limit reached                             │
│                                                              │
│  UNAUTHENTICATED:                                           │
│  ├─ IP-based tracking                                       │
│  ├─ Default agent limits applied                           │
│  ├─ Prevents brute force                                    │
│  └─ Response: 429 if exceeded                              │
│                                                              │
│  EXAMPLE ERROR:                                             │
│  ├─ Status: 429                                             │
│  ├─ Message: "Too many requests"                            │
│  ├─ Retry-After: "45 seconds"                               │
│  └─ Action: Client waits and retries                        │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

---

**All diagrams represent the actual implemented architecture**
