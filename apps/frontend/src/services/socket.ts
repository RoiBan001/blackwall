import { io } from 'socket.io-client';

export const socket = io('/', {
  path: '/socket.io',
  autoConnect: false,
  auth: { token: localStorage.getItem('bw_token') },
});
