'use client';

import React, { useEffect, useState } from 'react';
import { analyticsAPI } from '@/lib/api';

interface DashboardStats {
  totalLeads: number;
  leadsbyStatus: Record<string, number>;
  leadsbyPriority: Record<string, number>;
  agentPerformance: any[];
  overdueFollowUps: number;
  totalFollowUps: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await analyticsAPI.getDashboardStats();
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading dashboard...</div>;
  }

  if (!stats) {
    return <div className="text-center py-8 text-red-600">Failed to load dashboard</div>;
  }

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-lg shadow">
          <p className="text-gray-600 text-sm font-medium">Total Leads</p>
          <p className="text-3xl font-bold mt-2">{stats.totalLeads}</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <p className="text-gray-600 text-sm font-medium">Follow-ups Overdue</p>
          <p className="text-3xl font-bold text-red-600 mt-2">{stats.overdueFollowUps}</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <p className="text-gray-600 text-sm font-medium">Total Follow-ups</p>
          <p className="text-3xl font-bold mt-2">{stats.totalFollowUps}</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <p className="text-gray-600 text-sm font-medium">High Priority Leads</p>
          <p className="text-3xl font-bold text-orange-600 mt-2">
            {stats.leadsbyPriority.high || 0}
          </p>
        </div>
      </div>

      {/* Status Distribution */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">Lead Distribution by Status</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {Object.entries(stats.leadsbyStatus).map(([status, count]) => (
            <div key={status} className="border border-gray-200 rounded p-4">
              <p className="text-gray-600 text-sm capitalize">{status.replace('-', ' ')}</p>
              <p className="text-2xl font-bold mt-2">{count}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Priority Distribution */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">Lead Distribution by Priority</h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="border border-red-200 bg-red-50 rounded p-4">
            <p className="text-red-700 text-sm font-medium">High Priority</p>
            <p className="text-2xl font-bold text-red-600 mt-2">{stats.leadsbyPriority.high || 0}</p>
          </div>
          <div className="border border-yellow-200 bg-yellow-50 rounded p-4">
            <p className="text-yellow-700 text-sm font-medium">Medium Priority</p>
            <p className="text-2xl font-bold text-yellow-600 mt-2">{stats.leadsbyPriority.medium || 0}</p>
          </div>
          <div className="border border-green-200 bg-green-50 rounded p-4">
            <p className="text-green-700 text-sm font-medium">Low Priority</p>
            <p className="text-2xl font-bold text-green-600 mt-2">{stats.leadsbyPriority.low || 0}</p>
          </div>
        </div>
      </div>

      {/* Agent Performance */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">Agent Performance</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-2 px-4 font-semibold">Agent Name</th>
                <th className="text-center py-2 px-4 font-semibold">Assigned Leads</th>
                <th className="text-center py-2 px-4 font-semibold">Closed Leads</th>
                <th className="text-center py-2 px-4 font-semibold">Conversion Rate</th>
              </tr>
            </thead>
            <tbody>
              {stats.agentPerformance.map((agent) => (
                <tr key={agent.agentId} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4">{agent.agentName}</td>
                  <td className="text-center py-3 px-4">{agent.assignedLeads}</td>
                  <td className="text-center py-3 px-4">{agent.closedLeads}</td>
                  <td className="text-center py-3 px-4">
                    <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                      {agent.conversionRate}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
