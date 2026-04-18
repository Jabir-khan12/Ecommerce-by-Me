import { useEffect, useRef, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { io } from 'socket.io-client';
import { useAuth } from './useAuth';

let socket = null;

export const useSocket = () => {
  const { user, isAuthenticated } = useAuth();
  const dispatch = useDispatch();
  const socketRef = useRef(null);

  useEffect(() => {
    if (isAuthenticated && user) {
      socket = io(window.location.origin, {
        withCredentials: true,
      });

      socket.on('connect', () => {
        socket.emit('join', user._id);
      });

      socketRef.current = socket;

      return () => {
        socket.disconnect();
        socket = null;
      };
    }
  }, [isAuthenticated, user]);

  const onEvent = useCallback((event, callback) => {
    if (socketRef.current) {
      socketRef.current.on(event, callback);
      return () => socketRef.current?.off(event, callback);
    }
  }, []);

  return { socket: socketRef.current, onEvent };
};

export const getSocket = () => socket;
