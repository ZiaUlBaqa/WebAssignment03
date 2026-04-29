import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/config/database';
import FollowUp from '@/models/FollowUp';
import Activity from '@/models/Activity';
import { verifyToken } from '@/utils/jwt';
import { rateLimitMiddleware } from '@/middleware/rateLimit';

/**
 * PATCH /api/followups/[id]/complete
 * Mark a follow-up as completed
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    await connectDB();

    const followUp = await FollowUp.findById(params.id);
    if (!followUp) {
      return NextResponse.json({ message: 'Follow-up not found' }, { status: 404 });
    }

    // Update status
    followUp.status = 'completed';
    await followUp.save();

    // Log activity
    await Activity.create({
      leadId: followUp.leadId,
      userId: decoded.userId,
      action: 'contact_attempted',
      description: 'Follow-up completed',
    });

    return NextResponse.json({
      message: 'Follow-up marked as completed',
      followUp,
    });
  } catch (error: any) {
    console.error('Complete follow-up error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
