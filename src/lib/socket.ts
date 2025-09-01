import { Server as NetServer } from 'http';
import { NextApiRequest } from 'next';
import { Server as ServerIO } from 'socket.io';
import { NextApiResponseServerIO } from '@/types/socket';

export const config = {
  api: {
    bodyParser: false,
  },
};

// Socket.io connection handler
export const initSocketServer = (req: NextApiRequest, res: NextApiResponseServerIO) => {
  if (!res.socket.server.io) {
    const path = '/api/socket';
    const httpServer: NetServer = res.socket.server as any;
    const io = new ServerIO(httpServer, {
      path,
      addTrailingSlash: false,
      cors: {
        origin: process.env.NEXTAUTH_URL || 'http://localhost:3000',
        methods: ['GET', 'POST'],
        credentials: true,
      },
    });

    // Store online users
    const onlineUsers = new Map();

    io.on('connection', (socket) => {
      console.log(`User connected: ${socket.id}`);

      // User authentication
      socket.on('authenticate', (userId) => {
        if (userId) {
          onlineUsers.set(userId, socket.id);
          socket.data.userId = userId;
          
          // Broadcast user online status
          io.emit('user_status', { userId, status: 'online' });
          
          // Send the list of online users to the newly connected user
          const onlineUsersList = Array.from(onlineUsers.keys());
          socket.emit('online_users', onlineUsersList);
        }
      });

      // Private messaging
      socket.on('private_message', ({ to, message }) => {
        const recipientSocketId = onlineUsers.get(to);
        
        if (recipientSocketId) {
          io.to(recipientSocketId).emit('private_message', {
            from: socket.data.userId,
            message,
            timestamp: new Date().toISOString(),
          });
        }
      });

      // Typing indicator
      socket.on('typing', ({ to, isTyping }) => {
        const recipientSocketId = onlineUsers.get(to);
        
        if (recipientSocketId) {
          io.to(recipientSocketId).emit('typing', {
            from: socket.data.userId,
            isTyping,
          });
        }
      });

      // Call signaling
      socket.on('call_request', ({ to, callType }) => {
        const recipientSocketId = onlineUsers.get(to);
        
        if (recipientSocketId) {
          io.to(recipientSocketId).emit('call_request', {
            from: socket.data.userId,
            callType,
          });
        }
      });

      socket.on('call_response', ({ to, accepted }) => {
        const recipientSocketId = onlineUsers.get(to);
        
        if (recipientSocketId) {
          io.to(recipientSocketId).emit('call_response', {
            from: socket.data.userId,
            accepted,
          });
        }
      });

      // WebRTC signaling
      socket.on('webrtc_signal', ({ to, signal }) => {
        const recipientSocketId = onlineUsers.get(to);
        
        if (recipientSocketId) {
          io.to(recipientSocketId).emit('webrtc_signal', {
            from: socket.data.userId,
            signal,
          });
        }
      });

      // Handle disconnection
      socket.on('disconnect', () => {
        const userId = socket.data.userId;
        
        if (userId) {
          onlineUsers.delete(userId);
          io.emit('user_status', { userId, status: 'offline' });
        }
        
        console.log(`User disconnected: ${socket.id}`);
      });
    });

    res.socket.server.io = io;
  }

  res.end();
}; 