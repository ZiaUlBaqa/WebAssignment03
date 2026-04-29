/**
 * Analytics and statistics utilities
 */

export interface DashboardStats {
  totalLeads: number;
  leadsbyStatus: Record<string, number>;
  leadsbyPriority: Record<string, number>;
  agentPerformance: AgentStats[];
}

export interface AgentStats {
  agentId: string;
  agentName: string;
  assignedLeads: number;
  contactedLeads: number;
  closedLeads: number;
  conversionRate: number;
}

export function calculateConversionRate(total: number, closed: number): number {
  if (total === 0) return 0;
  return Math.round((closed / total) * 100);
}

export function prioritizeLeads(leads: any[]): any[] {
  return leads.sort((a, b) => {
    // Sort by priority (high, medium, low)
    const priorityOrder = { high: 1, medium: 2, low: 3 };
    if (priorityOrder[a.priority as keyof typeof priorityOrder] !== priorityOrder[b.priority as keyof typeof priorityOrder]) {
      return priorityOrder[a.priority as keyof typeof priorityOrder] - priorityOrder[b.priority as keyof typeof priorityOrder];
    }
    // Then by score
    return b.score - a.score;
  });
}

export function filterLeadsByDate(leads: any[], startDate: Date, endDate: Date): any[] {
  return leads.filter((lead) => {
    const leadDate = new Date(lead.createdAt);
    return leadDate >= startDate && leadDate <= endDate;
  });
}

export function getLeadDistribution(leads: any[]) {
  const distribution = {
    status: {} as Record<string, number>,
    priority: {} as Record<string, number>,
    source: {} as Record<string, number>,
  };

  leads.forEach((lead) => {
    // Status distribution
    distribution.status[lead.status] = (distribution.status[lead.status] || 0) + 1;

    // Priority distribution
    distribution.priority[lead.priority] = (distribution.priority[lead.priority] || 0) + 1;

    // Source distribution
    distribution.source[lead.source] = (distribution.source[lead.source] || 0) + 1;
  });

  return distribution;
}

export function calculateOverdueFollowUps(followUps: any[]): any[] {
  const now = new Date();
  return followUps.filter((followUp) => followUp.status === 'pending' && new Date(followUp.scheduledDate) < now);
}

export function getStaleLeads(leads: any[], staleDays: number = 30): any[] {
  const staleDate = new Date();
  staleDate.setDate(staleDate.getDate() - staleDays);

  return leads.filter((lead) => {
    const lastActivity = lead.lastActivityDate ? new Date(lead.lastActivityDate) : new Date(lead.createdAt);
    return lastActivity < staleDate && lead.status !== 'closed';
  });
}
