import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export const initializeSocket = (): Socket => {
  if (socket) {
    return socket;
  }

  socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3000', {
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    reconnectionAttempts: 5,
  });

  socket.on('connect', () => {
    console.log('Socket connected:', socket?.id);
  });

  socket.on('disconnect', () => {
    console.log('Socket disconnected');
  });

  return socket;
};

export const getSocket = (): Socket | null => {
  return socket;
};

export const emitLeadUpdate = (leadData: any) => {
  if (socket) {
    socket.emit('lead:update', leadData);
  }
};

export const emitLeadAssignment = (assignmentData: any) => {
  if (socket) {
    socket.emit('lead:assigned', assignmentData);
  }
};

export const subscribeToLeadUpdates = (callback: (data: any) => void) => {
  const sock = initializeSocket();
  sock.on('lead:updated', callback);
};

export const subscribeToLeadAssignments = (callback: (data: any) => void) => {
  const sock = initializeSocket();
  sock.on('lead:assigned', callback);
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
