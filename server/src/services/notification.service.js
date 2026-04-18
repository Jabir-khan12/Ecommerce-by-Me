const Notification = require('../models/Notification');

let io = null;
const userSockets = new Map(); // userId -> Set of socketIds

/**
 * Initialize Socket.IO with the HTTP server
 */
const initializeSocket = (server, clientUrl) => {
  const { Server } = require('socket.io');

  io = new Server(server, {
    cors: {
      origin: clientUrl,
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // User registers their userId after connecting
    socket.on('register', (userId) => {
      if (!userSockets.has(userId)) {
        userSockets.set(userId, new Set());
      }
      userSockets.get(userId).add(socket.id);
      socket.userId = userId;
      console.log(`👤 User ${userId} registered on socket ${socket.id}`);
    });

    // Join admin room
    socket.on('joinAdmin', () => {
      socket.join('admins');
      console.log(`🔑 Socket ${socket.id} joined admin room`);
    });

    socket.on('disconnect', () => {
      if (socket.userId && userSockets.has(socket.userId)) {
        userSockets.get(socket.userId).delete(socket.id);
        if (userSockets.get(socket.userId).size === 0) {
          userSockets.delete(socket.userId);
        }
      }
      console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

/**
 * Emit event to a specific user
 */
const emitToUser = async (userId, event, data) => {
  const sockets = userSockets.get(userId.toString());
  if (sockets && io) {
    sockets.forEach((socketId) => {
      io.to(socketId).emit(event, data);
    });
  }

  // Also save notification to DB
  try {
    await Notification.create({
      user: userId,
      type: data.type || 'general',
      title: data.title || 'Notification',
      message: data.message || '',
      data: data.payload || {},
    });
  } catch (error) {
    console.error('Failed to save notification:', error.message);
  }
};

/**
 * Emit event to all admins
 */
const emitToAdmins = (event, data) => {
  if (io) {
    io.to('admins').emit(event, data);
  }
};

/**
 * Get the Socket.IO instance
 */
const getIO = () => io;

module.exports = {
  initializeSocket,
  emitToUser,
  emitToAdmins,
  getIO,
};
