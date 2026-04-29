import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/config/database';
import Lead from '@/models/Lead';
import Activity from '@/models/Activity';
import User from '@/models/User';
import { updateLeadSchema, assignLeadSchema } from '@/middleware/validation';
import { rateLimitMiddleware } from '@/middleware/rateLimit';
import { verifyToken } from '@/utils/jwt';
import { sendEmail, generateLeadAssignmentEmailTemplate } from '@/utils/email';

/**
 * GET /api/leads/[id]
 * Get a single lead
 */
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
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

    const lead = await Lead.findById(params.id)
      .populate('assignedTo', 'name email')
      .lean();

    if (!lead) {
      return NextResponse.json({ message: 'Lead not found' }, { status: 404 });
    }

    // Check authorization (admin can see all, agents only their assigned)
    const user = await User.findById(decoded.userId);
    if (user?.role === 'agent' && lead.assignedTo?.toString() !== user._id.toString()) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
    }

    // Get activity log
    const activities = await Activity.find({ leadId: params.id })
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    return NextResponse.json({
      lead,
      activities,
    });
  } catch (error: any) {
    console.error('Get lead error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

/**
 * PUT /api/leads/[id]
 * Update a lead
 */
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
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
    const validated = updateLeadSchema.parse(body);

    await connectDB();

    const lead = await Lead.findById(params.id);
    if (!lead) {
      return NextResponse.json({ message: 'Lead not found' }, { status: 404 });
    }

    // Track changes for activity log
    const changes = [];
    for (const [key, value] of Object.entries(validated)) {
      if (lead[key as keyof typeof lead] !== value) {
        changes.push({
          field: key,
          oldValue: lead[key as keyof typeof lead],
          newValue: value,
        });
      }
    }

    // Update lead
    const updatedLead = await Lead.findByIdAndUpdate(params.id, validated, { new: true })
      .populate('assignedTo', 'name email');

    // Create activity log
    await Activity.create({
      leadId: params.id,
      userId: decoded.userId,
      action: 'status_changed',
      description: `Lead updated`,
      changes,
    });

    return NextResponse.json({
      message: 'Lead updated successfully',
      lead: updatedLead,
    });
  } catch (error: any) {
    console.error('Update lead error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

/**
 * DELETE /api/leads/[id]
 * Delete a lead
 */
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ message: 'Invalid token' }, { status: 401 });
    }

    // Only admins can delete
    const user = await User.findById(decoded.userId);
    if (user?.role !== 'admin') {
      return NextResponse.json({ message: 'Only admins can delete leads' }, { status: 403 });
    }

    await connectDB();

    const lead = await Lead.findByIdAndDelete(params.id);
    if (!lead) {
      return NextResponse.json({ message: 'Lead not found' }, { status: 404 });
    }

    // Log deletion
    await Activity.create({
      leadId: params.id,
      userId: decoded.userId,
      action: 'deleted',
      description: `Lead deleted: ${lead.name}`,
    });

    return NextResponse.json({ message: 'Lead deleted successfully' });
  } catch (error: any) {
    console.error('Delete lead error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
