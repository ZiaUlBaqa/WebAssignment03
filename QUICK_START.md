# Quick Start Guide - Property Dealer CRM

## 🚀 Installation & Setup (5 minutes)

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Configure Environment Variables

Create `.env.local` file with these variables:

```env
# MongoDB Connection
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/property-crm

# JWT Configuration
JWT_SECRET=your-super-secret-key-min-32-characters-long

# NextAuth (required)
NEXTAUTH_SECRET=your-nextauth-secret-min-32-chars
NEXTAUTH_URL=http://localhost:3000

# Email Configuration (Gmail)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-google-app-password

# Environment
NODE_ENV=development
```

**Note**: Get Gmail App Password:
1. Enable 2FA on Google Account
2. Go to https://myaccount.google.com/apppasswords
3. Select Mail and Device
4. Copy the generated 16-character password

### Step 3: Start Development Server
```bash
npm run dev
```

Server runs at `http://localhost:3000`

### Step 4: Create Test Account

Visit `http://localhost:3000/register` and create an account:

**Admin Account:**
- Name: Admin User
- Email: admin@example.com
- Password: Admin@123
- Role: Admin

**Agent Account:**
- Name: Agent Ahmed
- Email: agent@example.com
- Password: Agent@123
- Role: Agent

## 📱 Testing the System

### Test Flow:
1. Login with admin account
2. Create a test lead
3. Assign to agent
4. Login with agent account
5. View assigned leads
6. Update lead status
7. Set follow-up reminder

## 📋 API Quick Reference

### Authentication
```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "Pass123",
    "role": "agent"
  }'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Pass123"
  }'
```

### Create Lead
```bash
curl -X POST http://localhost:3000/api/leads \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Fatima Khan",
    "email": "fatima@example.com",
    "phoneNumber": "03001234567",
    "propertyInterest": "3 Bedroom Apartment",
    "budget": 25000000,
    "source": "facebook",
    "city": "Islamabad"
  }'
```

### Get Leads
```bash
curl -X GET "http://localhost:3000/api/leads?page=1&limit=10" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Assign Lead
```bash
curl -X POST http://localhost:3000/api/leads/LEAD_ID/assign \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "agentId": "AGENT_USER_ID"
  }'
```

## 🐛 Troubleshooting

### MongoDB Connection Error
- Check MONGODB_URI format
- Ensure IP is whitelisted in MongoDB Atlas
- Verify credentials

### Email Not Sending
- Enable Gmail App Password
- Check SMTP credentials
- Verify email service is active

### JWT Token Issues
- Check JWT_SECRET in .env.local
- Ensure token is being sent in Authorization header
- Verify token format: "Bearer TOKEN"

### Rate Limiting Issues
- Agent limit: 50 requests/minute
- Admin limit: Unlimited
- Check X-RateLimit headers in response

## 📊 File Structure Reference

```
Web_DevAss03/
├── app/
│   ├── api/              # API endpoints
│   ├── components/       # Reusable components
│   ├── dashboard/        # Dashboard pages
│   ├── login/           # Login page
│   ├── register/        # Registration page
│   ├── globals.css      # Global styles
│   └── layout.tsx       # Root layout
├── config/
│   └── database.ts      # MongoDB connection
├── lib/
│   ├── api.ts           # API client
│   ├── socket.ts        # Socket.io client
│   └── socketServer.ts  # Socket.io server
├── middleware/
│   ├── auth.ts          # JWT middleware
│   ├── validation.ts    # Validation middleware
│   └── rateLimit.ts     # Rate limiting
├── models/
│   ├── User.ts          # User schema
│   ├── Lead.ts          # Lead schema
│   ├── Activity.ts      # Activity schema
│   └── FollowUp.ts      # Follow-up schema
├── utils/
│   ├── jwt.ts           # JWT utilities
│   ├── email.ts         # Email service
│   ├── whatsapp.ts      # WhatsApp utilities
│   └── analytics.ts     # Analytics calculations
├── .env.local           # Environment variables
├── package.json         # Dependencies
├── tsconfig.json        # TypeScript config
├── next.config.js       # Next.js config
└── README.md            # Documentation
```

## 💡 Key Features to Try

### 1. Lead Scoring
- Create leads with different budgets
- Watch priority change automatically
- High budgets → High priority

### 2. Activity Tracking
- View any lead
- See complete activity history
- Track all changes

### 3. Role-Based Access
- Login as admin → See all leads
- Login as agent → See only assigned leads
- Try to access other's leads → Access denied

### 4. Email Notifications
- Create lead → Admin gets email
- Assign lead → Agent gets email
- (Check SMTP_USER inbox)

### 5. Lead Assignment
- Admin assigns leads to agents
- Agents see assigned leads
- Reassignment updates activity log

## 📚 Documentation Files

- **README.md**: Comprehensive documentation
- **API_EXAMPLES.md**: Request/response examples
- **IMPLEMENTATION_GUIDE.md**: Architecture & implementation details
- **QUICK_START.md**: This file

## 🔗 Useful Links

- Next.js Docs: https://nextjs.org/docs
- MongoDB Docs: https://docs.mongodb.com
- Mongoose Docs: https://mongoosejs.com
- JWT Info: https://jwt.io
- Tailwind CSS: https://tailwindcss.com

## ✅ Checklist Before Demo

- [ ] MongoDB connected
- [ ] .env.local configured
- [ ] Dev server running (npm run dev)
- [ ] Test admin account created
- [ ] Test agent account created
- [ ] Can create lead
- [ ] Can assign lead
- [ ] Can view lead details
- [ ] Email service working
- [ ] Dashboard shows statistics

## 🆘 Need Help?

1. Check error messages in browser console
2. Check terminal output for server errors
3. Verify .env.local variables
4. Check MongoDB connection
5. Review API_EXAMPLES.md for correct formats

---

**Happy CRM-ing! 🎉**
