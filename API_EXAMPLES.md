# CRM System - API Response Examples

## Authentication Endpoints

### POST /api/auth/register

**Success Response (201)**
```json
{
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "Ahmed Ali",
    "email": "ahmed@example.com",
    "role": "agent"
  }
}
```

**Error Response (400)**
```json
{
  "errors": [
    {
      "path": "email",
      "message": "Invalid email"
    }
  ]
}
```

### POST /api/auth/login

**Success Response (200)**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "Ahmed Ali",
    "email": "ahmed@example.com",
    "role": "agent"
  }
}
```

**Error Response (401)**
```json
{
  "message": "Invalid email or password"
}
```

## Lead Endpoints

### POST /api/leads

**Request**
```json
{
  "name": "Fatima Khan",
  "email": "fatima@example.com",
  "phoneNumber": "03001234567",
  "propertyInterest": "3 Bedroom Apartment",
  "budget": 25000000,
  "source": "facebook",
  "city": "Islamabad",
  "propertyType": "Apartment",
  "notes": "Looking for modern apartment near Bahria Town"
}
```

**Success Response (201)**
```json
{
  "message": "Lead created successfully",
  "lead": {
    "id": "507f1f77bcf86cd799439012",
    "name": "Fatima Khan",
    "email": "fatima@example.com",
    "phoneNumber": "03001234567",
    "propertyInterest": "3 Bedroom Apartment",
    "budget": 25000000,
    "priority": "high",
    "score": 90,
    "status": "new"
  }
}
```

### GET /api/leads?status=new&priority=high&page=1&limit=10

**Success Response (200)**
```json
{
  "leads": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "name": "Fatima Khan",
      "email": "fatima@example.com",
      "phoneNumber": "03001234567",
      "propertyInterest": "3 Bedroom Apartment",
      "budget": 25000000,
      "status": "new",
      "priority": "high",
      "score": 90,
      "assignedTo": {
        "_id": "507f1f77bcf86cd799439001",
        "name": "Agent Ahmed",
        "email": "agent@example.com"
      },
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ],
  "pagination": {
    "total": 5,
    "page": 1,
    "pages": 1,
    "limit": 10
  }
}
```

### GET /api/leads/507f1f77bcf86cd799439012

**Success Response (200)**
```json
{
  "lead": {
    "_id": "507f1f77bcf86cd799439012",
    "name": "Fatima Khan",
    "email": "fatima@example.com",
    "phoneNumber": "03001234567",
    "propertyInterest": "3 Bedroom Apartment",
    "budget": 25000000,
    "status": "new",
    "priority": "high",
    "score": 90,
    "notes": "Looking for modern apartment",
    "assignedTo": {
      "_id": "507f1f77bcf86cd799439001",
      "name": "Agent Ahmed",
      "email": "agent@example.com"
    },
    "lastActivityDate": "2024-01-15T11:00:00Z",
    "createdAt": "2024-01-15T10:30:00Z"
  },
  "activities": [
    {
      "_id": "507f1f77bcf86cd799439020",
      "action": "created",
      "description": "New lead created: Fatima Khan",
      "userId": {
        "name": "Admin User",
        "email": "admin@example.com"
      },
      "createdAt": "2024-01-15T10:30:00Z"
    },
    {
      "_id": "507f1f77bcf86cd799439021",
      "action": "assigned",
      "description": "Lead assigned to Agent Ahmed",
      "userId": {
        "name": "Admin User",
        "email": "admin@example.com"
      },
      "createdAt": "2024-01-15T10:35:00Z"
    }
  ]
}
```

### PUT /api/leads/507f1f77bcf86cd799439012

**Request**
```json
{
  "status": "contacted",
  "notes": "Called client, interested in viewing properties"
}
```

**Success Response (200)**
```json
{
  "message": "Lead updated successfully",
  "lead": {
    "_id": "507f1f77bcf86cd799439012",
    "status": "contacted",
    "notes": "Called client, interested in viewing properties",
    "lastActivityDate": "2024-01-15T11:30:00Z"
  }
}
```

### POST /api/leads/507f1f77bcf86cd799439012/assign

**Request**
```json
{
  "agentId": "507f1f77bcf86cd799439001"
}
```

**Success Response (200)**
```json
{
  "message": "Lead assigned successfully",
  "lead": {
    "_id": "507f1f77bcf86cd799439012",
    "assignedTo": "507f1f77bcf86cd799439001",
    "lastActivityDate": "2024-01-15T11:45:00Z"
  }
}
```

## Follow-up Endpoints

### POST /api/followups

**Request**
```json
{
  "leadId": "507f1f77bcf86cd799439012",
  "scheduledDate": "2024-01-20T14:30:00Z",
  "notes": "Follow up after property viewing"
}
```

**Success Response (201)**
```json
{
  "message": "Follow-up created successfully",
  "followUp": {
    "_id": "507f1f77bcf86cd799439030",
    "leadId": "507f1f77bcf86cd799439012",
    "agentId": "507f1f77bcf86cd799439001",
    "scheduledDate": "2024-01-20T14:30:00Z",
    "status": "pending",
    "notes": "Follow up after property viewing",
    "createdAt": "2024-01-15T12:00:00Z"
  }
}
```

### GET /api/followups?status=pending

**Success Response (200)**
```json
{
  "followUps": [
    {
      "_id": "507f1f77bcf86cd799439030",
      "leadId": {
        "_id": "507f1f77bcf86cd799439012",
        "name": "Fatima Khan",
        "email": "fatima@example.com",
        "phoneNumber": "03001234567"
      },
      "agentId": {
        "_id": "507f1f77bcf86cd799439001",
        "name": "Agent Ahmed",
        "email": "agent@example.com"
      },
      "scheduledDate": "2024-01-20T14:30:00Z",
      "status": "pending",
      "notes": "Follow up after property viewing",
      "createdAt": "2024-01-15T12:00:00Z"
    }
  ]
}
```

### PATCH /api/followups/507f1f77bcf86cd799439030/complete

**Success Response (200)**
```json
{
  "message": "Follow-up marked as completed",
  "followUp": {
    "_id": "507f1f77bcf86cd799439030",
    "status": "completed",
    "updatedAt": "2024-01-20T15:00:00Z"
  }
}
```

## Analytics Endpoints

### GET /api/analytics/dashboard

**Success Response (200)**
```json
{
  "totalLeads": 45,
  "leadsbyStatus": {
    "new": 12,
    "contacted": 18,
    "in-progress": 10,
    "qualified": 3,
    "closed": 2,
    "rejected": 0
  },
  "leadsbyPriority": {
    "high": 8,
    "medium": 22,
    "low": 15
  },
  "leadsbySource": {
    "facebook": 15,
    "walk-in": 12,
    "website": 10,
    "referral": 6,
    "other": 2
  },
  "agentPerformance": [
    {
      "agentId": "507f1f77bcf86cd799439001",
      "agentName": "Ahmed Ali",
      "assignedLeads": 15,
      "closedLeads": 2,
      "conversionRate": 13
    },
    {
      "agentId": "507f1f77bcf86cd799439002",
      "agentName": "Fatima Khan",
      "assignedLeads": 20,
      "closedLeads": 3,
      "conversionRate": 15
    }
  ],
  "overdueFollowUps": 3,
  "totalFollowUps": 18
}
```

## Error Responses

### 401 Unauthorized
```json
{
  "message": "Unauthorized"
}
```

### 403 Forbidden
```json
{
  "message": "Only admins can delete leads"
}
```

### 404 Not Found
```json
{
  "message": "Lead not found"
}
```

### 429 Too Many Requests
```json
{
  "message": "Too many requests. Please try again later.",
  "retryAfter": 45
}
```

### 500 Internal Server Error
```json
{
  "message": "Internal server error"
}
```
