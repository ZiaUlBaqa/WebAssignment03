# Pre-Demo & Pre-Submission Checklist

## 📋 Setup & Configuration

- [ ] All dependencies installed: `npm install`
- [ ] `.env.local` file created with all required variables
- [ ] MongoDB URI configured and connection tested
- [ ] JWT_SECRET set (minimum 32 characters)
- [ ] NEXTAUTH_SECRET set (minimum 32 characters)
- [ ] SMTP credentials configured for email
- [ ] Gmail App Password obtained (if using Gmail)
- [ ] Development server runs without errors: `npm run dev`
- [ ] No console errors when starting server

## 🗄️ Database Setup

- [ ] MongoDB Atlas account created
- [ ] Database cluster created
- [ ] Network access whitelisted
- [ ] Database name: property-crm
- [ ] Collections created automatically (first insert)
- [ ] Indexes created (auto-created by Mongoose)
- [ ] Connection string copied correctly

## 🔐 Authentication Testing

- [ ] User registration works
- [ ] User login works
- [ ] Password hashing verified (not plain text)
- [ ] JWT token generated on login
- [ ] Token stored in localStorage
- [ ] Token used in API requests
- [ ] Logout clears token
- [ ] Invalid credentials rejected
- [ ] Token expiration handled

## 👥 Role-Based Access Control

- [ ] Admin can create leads
- [ ] Admin can view all leads
- [ ] Admin can assign leads
- [ ] Admin can delete leads
- [ ] Admin can view analytics
- [ ] Agent can view assigned leads only
- [ ] Agent cannot view other agents' leads
- [ ] Agent cannot delete leads
- [ ] Unauthorized access returns 403

## 📊 Lead Management

- [ ] Can create new lead
- [ ] All lead fields saved correctly
- [ ] Lead scoring calculated automatically
- [ ] Lead priority assigned correctly
- [ ] Can view single lead
- [ ] Can list all leads (with pagination)
- [ ] Can filter by status
- [ ] Can filter by priority
- [ ] Can update lead details
- [ ] Can delete lead (admin only)
- [ ] Activity logged on each change

## 🎯 Lead Scoring

- [ ] Budget > 20M = High priority (50+ points)
- [ ] Budget 10-20M = Medium priority (30+ points)
- [ ] Budget < 10M = Low priority (10+ points)
- [ ] Source Facebook = +15 points
- [ ] Source Website = +20 points
- [ ] Source Referral = +25 points
- [ ] Source Walk-in = +10 points
- [ ] Score calculation consistent
- [ ] Score capped at 100

## 👨‍💼 Lead Assignment

- [ ] Admin can assign lead to agent
- [ ] Lead appears in agent's list
- [ ] Email sent to agent on assignment
- [ ] Activity logged for assignment
- [ ] Can reassign lead
- [ ] Previous assignee recorded
- [ ] Agent can view only assigned leads
- [ ] Lead status tracked

## 📧 Email Notifications

- [ ] Email configuration working
- [ ] New lead alert sent to admins
- [ ] Lead assignment email sent to agent
- [ ] Follow-up reminder email works
- [ ] Email templates render correctly
- [ ] HTML formatting looks good
- [ ] CTA buttons included
- [ ] Sender address correct

## 📱 WhatsApp Integration

- [ ] WhatsApp URL generated correctly
- [ ] Phone number formatted properly
- [ ] Pakistan country code added (92)
- [ ] International format supported
- [ ] Click-to-chat works in UI
- [ ] Optional message pre-filled correctly
- [ ] Multiple phone formats handled

## 📊 Activity Tracking

- [ ] Activity created on lead creation
- [ ] Activity created on lead update
- [ ] Activity created on assignment
- [ ] User who made change recorded
- [ ] Timestamp accurate
- [ ] Field changes tracked (old → new)
- [ ] Activity visible in lead detail
- [ ] Activity chronologically sorted

## ⏰ Follow-up Management

- [ ] Can create follow-up reminder
- [ ] Scheduled date saved
- [ ] Agent assigned correctly
- [ ] Status tracking works (pending/completed)
- [ ] Can mark as completed
- [ ] Overdue detection works
- [ ] Lead's nextFollowUpDate updated
- [ ] Activity logged

## 📈 Analytics Dashboard

- [ ] Dashboard accessible (admin only)
- [ ] Total leads count accurate
- [ ] Status distribution calculated
- [ ] Priority distribution calculated
- [ ] Source distribution calculated
- [ ] Agent performance metrics shown
- [ ] Conversion rates calculated
- [ ] Overdue follow-ups count correct
- [ ] Dashboard updates in real-time

## 🛡️ Security & Rate Limiting

- [ ] Passwords hashed (bcryptjs)
- [ ] Passwords never logged
- [ ] Rate limiting works for agents (50/min)
- [ ] Rate limiting works for admins (unlimited)
- [ ] 429 error on rate limit exceeded
- [ ] Rate limit error message clear
- [ ] Input validation on all endpoints
- [ ] SQL injection prevented
- [ ] XSS protected
- [ ] CSRF token not needed (JWT)

## 🔍 Validation & Error Handling

- [ ] Required fields validated
- [ ] Email format validated
- [ ] Phone number validated
- [ ] Budget validation (positive)
- [ ] Date format validated
- [ ] Invalid data rejected with 400
- [ ] Error messages meaningful
- [ ] Error messages don't expose system info
- [ ] All error cases handled

## 🎨 UI & UX

- [ ] Login page styled
- [ ] Registration page styled
- [ ] Landing page styled
- [ ] Responsive design works
- [ ] Mobile view tested
- [ ] Buttons functional
- [ ] Forms work
- [ ] Loading states shown
- [ ] Error messages displayed

## 📚 Documentation

- [ ] README.md comprehensive
- [ ] QUICK_START.md clear
- [ ] API_EXAMPLES.md complete
- [ ] IMPLEMENTATION_GUIDE.md detailed
- [ ] Code comments adequate
- [ ] Function comments present
- [ ] Type definitions clear
- [ ] Examples provided

## 🧪 Testing Scenarios

### Scenario 1: New Lead Creation
- [ ] Admin creates lead
- [ ] Lead appears in database
- [ ] Score calculated
- [ ] Priority assigned
- [ ] Email sent to admins
- [ ] Activity logged
- [ ] Lead visible in list

### Scenario 2: Lead Assignment
- [ ] Admin assigns to agent
- [ ] Lead appears in agent's dashboard
- [ ] Email sent to agent
- [ ] Activity recorded
- [ ] Can reassign
- [ ] Old assignment tracked

### Scenario 3: Agent Workflow
- [ ] Agent logs in
- [ ] Sees assigned leads only
- [ ] Can view lead details
- [ ] Can update status
- [ ] Can set follow-up
- [ ] Cannot delete leads
- [ ] Cannot assign leads

### Scenario 4: Follow-up Management
- [ ] Agent sets follow-up date
- [ ] Follow-up appears in list
- [ ] Agent marks as completed
- [ ] Activity logged
- [ ] Overdue detection works

### Scenario 5: Authentication
- [ ] New user registers
- [ ] Login works
- [ ] Token generated
- [ ] Logout works
- [ ] Invalid login rejected
- [ ] Expired token handled

## 📋 Code Quality

- [ ] TypeScript no errors
- [ ] No console.error without handling
- [ ] No console.log in production code
- [ ] No unused variables
- [ ] No unused imports
- [ ] Consistent naming conventions
- [ ] Functions have documentation
- [ ] Error handling complete
- [ ] Edge cases handled

## 🚀 Build & Deployment

- [ ] `npm run build` completes successfully
- [ ] No build errors
- [ ] Build output minimal
- [ ] `npm run dev` starts without issues
- [ ] No warnings in output
- [ ] Ready for Vercel deployment
- [ ] Environment variables ready
- [ ] MongoDB connection string ready

## 📝 Demo Preparation

- [ ] Understand complete architecture
- [ ] Can explain authentication flow
- [ ] Can explain lead scoring logic
- [ ] Can explain database design
- [ ] Can explain middleware
- [ ] Know all API endpoints
- [ ] Have test data ready
- [ ] Know troubleshooting steps
- [ ] Have talking points prepared

## 🎤 Demo Script

### Opening (30 seconds)
- "This is a CRM system for property dealers in Pakistan"
- "Manages leads from multiple sources"
- "Assigns leads to agents and tracks activity"

### Architecture (1 minute)
- Show database schema
- Explain API layer
- Discuss middleware
- Mention Socket.io ready

### Lead Scoring (30 seconds)
- Show lead creation
- Explain automatic scoring
- Demonstrate priority assignment

### Authentication (30 seconds)
- Show login process
- Explain JWT token
- Demonstrate RBAC

### Features Demo (3-4 minutes)
- Create lead
- Assign to agent
- View as agent
- Update status
- View activity
- Set follow-up
- Check analytics

### Technical (2 minutes)
- Explain middleware layers
- Show validation
- Discuss database relationships
- Explain rate limiting

### Q&A (remaining time)
- Be ready for technical questions
- Know the code
- Can explain decisions

## ⚠️ Common Issues to Check

- [ ] MongoDB connection timeout → Check IP whitelist
- [ ] Email not sending → Verify SMTP credentials
- [ ] JWT errors → Check JWT_SECRET
- [ ] Rate limiting blocking → Clear localStorage/restart
- [ ] Middleware not working → Check middleware order
- [ ] Validation failing → Check schema
- [ ] CORS errors → Check headers
- [ ] Socket connection issues → Check environment

## 📞 Support Commands

```bash
# Check if dev server running
npm run dev

# Check for TypeScript errors
npm run build

# Check for linting issues
npm run lint

# Kill process on port 3000
npx kill-port 3000

# Check MongoDB connection
# Visit MongoDB Atlas dashboard
```

## ✨ Final Checks (Before Submission)

- [ ] All files properly formatted
- [ ] No sensitive data in code
- [ ] .env.local file is NOT committed
- [ ] .gitignore includes .env.local
- [ ] package.json has all dependencies
- [ ] tsconfig.json configured
- [ ] next.config.js present
- [ ] README.md complete
- [ ] Code is ~80%+ original
- [ ] Architecture is well-organized
- [ ] All features working
- [ ] No console errors

---

## 🎯 Success Criteria

- ✅ System runs without errors
- ✅ All endpoints working
- ✅ Authentication system functional
- ✅ Database persistence works
- ✅ Email notifications sent
- ✅ Lead scoring accurate
- ✅ RBAC enforced
- ✅ Activity tracked
- ✅ Rate limiting works
- ✅ Input validation working
- ✅ Documentation complete
- ✅ Code is original and quality

**Ready for demo when all items are checked ✓**
