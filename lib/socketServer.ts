// Socket.io server implementation for real-time updates
// This file should be integrated into your Next.js server or run as a separate service

import { Server as SocketIOServer, Socket } from 'socket.io';
import { verifyToken } from '@/utils/jwt';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  userRole?: string;
}

let io: SocketIOServer;
const connectedUsers = new Map<string, string>(); // userId -> socketId

export function initializeSocketServer(server: any) {
  io = new SocketIOServer(server, {
    cors: {
      origin: process.env.NEXTAUTH_URL || 'http://localhost:3000',
      credentials: true,
    },
  });

  // Middleware for authentication
  io.use((socket: AuthenticatedSocket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication failed'));
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return next(new Error('Invalid token'));
    }

    socket.userId = decoded.userId;
    socket.userRole = decoded.role;
    next();
  });

  // Connection event
  io.on('connection', (socket: AuthenticatedSocket) => {
    console.log(`User connected: ${socket.userId}`);
    connectedUsers.set(socket.userId!, socket.id);

    // Join room based on role
    if (socket.userRole === 'admin') {
      socket.join('admins');
    }
    socket.join(`user-${socket.userId}`);

    // Disconnect event
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.userId}`);
      connectedUsers.delete(socket.userId!);
    });

    // Lead update event
    socket.on('lead:update', (data) => {
      // Broadcast to relevant users
      io.to('admins').emit('lead:updated', {
        leadId: data.leadId,
        changes: data.changes,
        updatedBy: socket.userId,
        timestamp: new Date(),
      });

      if (data.assignedAgentId) {
        io.to(`user-${data.assignedAgentId}`).emit('lead:updated', {
          leadId: data.leadId,
          changes: data.changes,
          timestamp: new Date(),
        });
      }
    });

    // Lead assignment event
    socket.on('lead:assigned', (data) => {
      io.to('admins').emit('lead:assigned', {
        leadId: data.leadId,
        agentId: data.agentId,
        leadName: data.leadName,
        timestamp: new Date(),
      });

      io.to(`user-${data.agentId}`).emit('lead:assigned', {
        leadId: data.leadId,
        leadName: data.leadName,
        message: `New lead assigned: ${data.leadName}`,
        timestamp: new Date(),
      });
    });

    // Follow-up reminder event
    socket.on('followup:due', (data) => {
      io.to(`user-${data.agentId}`).emit('followup:reminder', {
        followUpId: data.followUpId,
        leadName: data.leadName,
        scheduledDate: data.scheduledDate,
        message: `Follow-up reminder: ${data.leadName}`,
        timestamp: new Date(),
      });
    });

    // Error handling
    socket.on('error', (error) => {
      console.error(`Socket error for ${socket.userId}:`, error);
    });
  });

  return io;
}

export function getIO() {
  return io;
}

export function notifyLeadCreated(leadName: string, leadId: string) {
  if (io) {
    io.to('admins').emit('lead:created', {
      leadId,
      leadName,
      message: `New lead created: ${leadName}`,
      timestamp: new Date(),
    });
  }
}

export function notifyLeadAssigned(leadId: string, agentId: string, leadName: string) {
  if (io) {
    io.to('admins').emit('lead:assigned', {
      leadId,
      agentId,
      leadName,
      timestamp: new Date(),
    });

    io.to(`user-${agentId}`).emit('lead:assigned', {
      leadId,
      leadName,
      message: `New lead assigned: ${leadName}`,
      timestamp: new Date(),
    });
  }
}

export function notifyFollowUpReminder(agentId: string, leadName: string, followUpId: string) {
  if (io) {
    io.to(`user-${agentId}`).emit('followup:reminder', {
      followUpId,
      leadName,
      message: `Follow-up reminder for: ${leadName}`,
      timestamp: new Date(),
    });
  }
}
