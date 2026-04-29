import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/config/database';
import Lead from '@/models/Lead';
import User from '@/models/User';
import FollowUp from '@/models/FollowUp';
import { verifyToken } from '@/utils/jwt';
import { rateLimitMiddleware } from '@/middleware/rateLimit';
import { getLeadDistribution, calculateOverdueFollowUps } from '@/utils/analytics';

/**
 * GET /api/analytics/dashboard
 * Get dashboard statistics for admin
 */
export async function GET(request: NextRequest) {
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

    // Only admins can view dashboard analytics
    const user = await User.findById(decoded.userId);
    if (user?.role !== 'admin') {
      return NextResponse.json({ message: 'Only admins can view dashboard' }, { status: 403 });
    }

    await connectDB();

    // Get all leads
    const leads = await Lead.find({}).populate('assignedTo', 'name email');

    // Get distribution
    const distribution = getLeadDistribution(leads);

    // Get follow-ups
    const followUps = await FollowUp.find({}).populate('agentId', 'name email');
    const overdueFollowUps = calculateOverdueFollowUps(followUps);

    // Get agent performance
    const agents = await User.find({ role: 'agent' });
    const agentPerformance = await Promise.all(
      agents.map(async (agent) => {
        const assignedLeads = await Lead.countDocuments({ assignedTo: agent._id });
        const closedLeads = await Lead.countDocuments({
          assignedTo: agent._id,
          status: 'closed',
        });

        return {
          agentId: agent._id,
          agentName: agent.name,
          assignedLeads,
          closedLeads,
          conversionRate:
            assignedLeads > 0 ? Math.round((closedLeads / assignedLeads) * 100) : 0,
        };
      })
    );

    return NextResponse.json({
      totalLeads: leads.length,
      leadsbyStatus: distribution.status,
      leadsbyPriority: distribution.priority,
      leadsbySource: distribution.source,
      agentPerformance,
      overdueFollowUps: overdueFollowUps.length,
      totalFollowUps: followUps.length,
    });
  } catch (error: any) {
    console.error('Dashboard analytics error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
