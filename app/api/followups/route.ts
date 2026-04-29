import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/config/database';
import FollowUp from '@/models/FollowUp';
import Lead from '@/models/Lead';
import Activity from '@/models/Activity';
import { verifyToken } from '@/utils/jwt';
import { createFollowUpSchema } from '@/middleware/validation';
import { rateLimitMiddleware } from '@/middleware/rateLimit';

/**
 * POST /api/followups
 * Create a new follow-up reminder for a lead
 */
export async function POST(request: NextRequest) {
  try {
    const rateLimitError = rateLimitMiddleware(request);
    if (rateLimitError) return rateLimitError;

    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ message: 'Invalid token' }, { status: 401 });
    }

    const body = await request.json();
    const validated = createFollowUpSchema.parse(body);
    const leadId = body.leadId;

    await connectDB();

    // Validate lead exists
    const lead = await Lead.findById(leadId);
    if (!lead) {
      return NextResponse.json({ message: 'Lead not found' }, { status: 404 });
    }

    // Create follow-up
    const followUp = await FollowUp.create({
      leadId,
      agentId: decoded.userId,
      scheduledDate: new Date(validated.scheduledDate),
      notes: validated.notes,
    });

    // Update lead's next follow-up date
    lead.nextFollowUpDate = new Date(validated.scheduledDate);
    await lead.save();

    // Log activity
    await Activity.create({
      leadId,
      userId: decoded.userId,
      action: 'followup_set',
      description: `Follow-up scheduled for ${new Date(validated.scheduledDate).toLocaleDateString()}`,
    });

    return NextResponse.json(
      {
        message: 'Follow-up created successfully',
        followUp,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Create follow-up error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

/**
 * GET /api/followups
 * Get all follow-ups (filtered by agent if agent, all if admin)
 */
export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ message: 'Invalid token' }, { status: 401 });
    }

    await connectDB();

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    let query: any = {};

    // Agents only see their own follow-ups
    if (decoded.role === 'agent') {
      query.agentId = decoded.userId;
    }

    if (status) {
      query.status = status;
    }

    const followUps = await FollowUp.find(query)
      .populate('leadId', 'name email phoneNumber')
      .populate('agentId', 'name email')
      .sort({ scheduledDate: 1 });

    return NextResponse.json({ followUps });
  } catch (error: any) {
    console.error('Get follow-ups error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
