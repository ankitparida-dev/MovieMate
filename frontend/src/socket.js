import { io } from 'socket.io-client';
import { SOCKET_BASE_URL } from './api/baseUrl';

const socket = io(SOCKET_BASE_URL, {
  transports: ['websocket', 'polling'],
  withCredentials: true
});

export default socket;