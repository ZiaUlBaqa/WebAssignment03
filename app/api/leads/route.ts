import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/config/database';
import Lead from '@/models/Lead';
import Activity from '@/models/Activity';
import User from '@/models/User';
import { createLeadSchema } from '@/middleware/validation';
import { rateLimitMiddleware } from '@/middleware/rateLimit';
import { verifyToken } from '@/utils/jwt';
import { sendEmail, generateNewLeadEmailTemplate } from '@/utils/email';

/**
 * POST /api/leads
 * Create a new lead
 */
export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimitError = rateLimitMiddleware(request);
    if (rateLimitError) return rateLimitError;

    // Authentication
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ message: 'Invalid token' }, { status: 401 });
    }

    const body = await request.json();

    // Validation
    const validated = createLeadSchema.parse(body);

    await connectDB();

    // Create lead
    const lead = await Lead.create({
      name: validated.name,
      email: validated.email,
      phoneNumber: validated.phoneNumber,
      propertyInterest: validated.propertyInterest,
      budget: validated.budget,
      source: validated.source || 'other',
      city: validated.city,
      propertyType: validated.propertyType,
      notes: validated.notes,
    });

    // Create activity log
    await Activity.create({
      leadId: lead._id,
      userId: decoded.userId,
      action: 'created',
      description: `New lead created: ${lead.name}`,
    });

    // Send email notification to admins
    const admins = await User.find({ role: 'admin' });
    const emailTemplate = generateNewLeadEmailTemplate(lead.name, lead.propertyInterest, lead.budget);

    for (const admin of admins) {
      await sendEmail({
        to: admin.email,
        subject: `New Lead Alert: ${lead.name}`,
        html: emailTemplate,
      });
    }

    return NextResponse.json(
      {
        message: 'Lead created successfully',
        lead: {
          id: lead._id,
          name: lead.name,
          email: lead.email,
          phoneNumber: lead.phoneNumber,
          propertyInterest: lead.propertyInterest,
          budget: lead.budget,
          priority: lead.priority,
          score: lead.score,
          status: lead.status,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Create lead error:', error);
    if (error.name === 'ValidationError') {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

/**
 * GET /api/leads
 * Get all leads (admin) or assigned leads (agent)
 */
export async function GET(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimitError = rateLimitMiddleware(request);
    if (rateLimitError) return rateLimitError;

    // Authentication
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ message: 'Invalid token' }, { status: 401 });
    }

    await connectDB();

    const user = await User.findById(decoded.userId);
    if (!user) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const priority = searchParams.get('priority');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    // Build filter query
    let query: any = {};

    if (user.role === 'agent') {
      query.assignedTo = user._id;
    }

    if (status) query.status = status;
    if (priority) query.priority = priority;

    // Execute query with pagination
    const skip = (page - 1) * limit;
    const leads = await Lead.find(query).populate('assignedTo', 'name email').skip(skip).limit(limit).sort({ createdAt: -1 });

    const total = await Lead.countDocuments(query);

    return NextResponse.json({
      leads,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
        limit,
      },
    });
  } catch (error: any) {
    console.error('Get leads error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
