import { io } from 'socket.io-client';

let socket = null;

export function connectSocket(token) {
  disconnectSocket();
  socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', {
    auth: { token },
    transports: ['websocket', 'polling']
  });

  const triggerRefresh = () => {
    window.dispatchEvent(new Event('sahulat:refresh'));
  };

  socket.on('dashboard:update', triggerRefresh);
  socket.on('booking:new', triggerRefresh);
  socket.on('booking:updated', triggerRefresh);
  socket.on('notification:new', triggerRefresh);

  return socket;
}

export const getSocket = () => socket;

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}