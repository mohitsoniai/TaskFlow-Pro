import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '../store/useAuthStore';
import { useTaskStore } from '../store/useTaskStore';

export const useSocket = (onNotificationReceived?: (notification: any) => void) => {
  const { user, isAuthenticated } = useAuthStore();
  const { fetchTasks, fetchDashboardStats } = useTaskStore();
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      return;
    }

    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    const socket = io(socketUrl, {
      transports: ['websocket'],
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Connected to WebSocket server:', socket.id);
      socket.emit('join_room', user.id);
    });

    // Realtime listeners
    socket.on('task_created', () => {
      fetchTasks();
      fetchDashboardStats();
    });

    socket.on('task_updated', () => {
      fetchTasks();
      fetchDashboardStats();
    });

    socket.on('task_deleted', () => {
      fetchTasks();
      fetchDashboardStats();
    });

    socket.on('stats_updated', () => {
      fetchDashboardStats();
    });

    // User-specific notification listener
    socket.on(`notification_${user.id}`, (notification: any) => {
      if (onNotificationReceived) {
        onNotificationReceived(notification);
      }
    });

    socket.on('disconnect', () => {
      console.log('Disconnected from WebSocket server');
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [isAuthenticated, user, fetchTasks, fetchDashboardStats, onNotificationReceived]);

  return socketRef.current;
};
