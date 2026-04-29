import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/config/database';
import Lead from '@/models/Lead';
import Activity from '@/models/Activity';
import User from '@/models/User';
import { assignLeadSchema } from '@/middleware/validation';
import { rateLimitMiddleware } from '@/middleware/rateLimit';
import { verifyToken } from '@/utils/jwt';
import { sendEmail, generateLeadAssignmentEmailTemplate } from '@/utils/email';

/**
 * POST /api/leads/[id]/assign
 * Assign or reassign a lead to an agent
 */
export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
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

    // Only admins can assign leads
    const user = await User.findById(decoded.userId);
    if (user?.role !== 'admin') {
      return NextResponse.json({ message: 'Only admins can assign leads' }, { status: 403 });
    }

    const body = await request.json();
    const validated = assignLeadSchema.parse(body);

    await connectDB();

    // Validate agent exists
    const agent = await User.findById(validated.agentId);
    if (!agent || agent.role !== 'agent') {
      return NextResponse.json({ message: 'Agent not found' }, { status: 404 });
    }

    // Get lead
    const lead = await Lead.findById(params.id);
    if (!lead) {
      return NextResponse.json({ message: 'Lead not found' }, { status: 404 });
    }

    const previousAssignee = lead.assignedTo;

    // Update lead
    lead.assignedTo = agent._id;
    lead.lastActivityDate = new Date();
    await lead.save();

    // Create activity log
    const action = previousAssignee ? 'reassigned' : 'assigned';
    const description = previousAssignee
      ? `Lead reassigned to ${agent.name}`
      : `Lead assigned to ${agent.name}`;

    await Activity.create({
      leadId: params.id,
      userId: decoded.userId,
      action,
      description,
      changes: [
        {
          field: 'assignedTo',
          oldValue: previousAssignee,
          newValue: agent._id,
        },
      ],
    });

    // Send email to agent
    const emailTemplate = generateLeadAssignmentEmailTemplate(agent.name, lead.name, lead.propertyInterest);
    await sendEmail({
      to: agent.email,
      subject: `New Lead Assignment: ${lead.name}`,
      html: emailTemplate,
    });

    return NextResponse.json({
      message: 'Lead assigned successfully',
      lead,
    });
  } catch (error: any) {
    console.error('Assign lead error:', error);
    if (error.name === 'ValidationError') {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
