import { io } from 'socket.io-client';

let socket = null;

export const initSocket = () => {
  if (!socket) {
    socket = io('/', {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10,
      reconnectionDelay: 2000,
      timeout: 10000
    });

    socket.on('connect', () => {
      console.log(`[Socket.IO] Connected to backend real-time stream (ID: ${socket.id})`);
    });

    socket.on('connect_error', (err) => {
      console.warn('[Socket.IO] Connection error:', err.message);
    });

    socket.on('disconnect', (reason) => {
      console.log('[Socket.IO] Disconnected:', reason);
    });
  }

  return socket;
};

export const getSocket = () => {
  if (!socket) return initSocket();
  return socket;
};

export const emitHardwarePacket = (rawPacket) => {
  const s = getSocket();
  if (s && s.connected) {
    s.emit('hardware:raw_packet', { rawPacket });
  }
};
