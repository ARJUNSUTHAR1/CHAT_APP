import { useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAppStore } from '@/store/useStore';
import { v4 as uuidv4 } from 'uuid';
import { ChatMessage } from '@/types/socket';
import { throttle } from '@/lib/utils';

export const useSocket = () => {
  const socket = useRef<Socket | null>(null);
  const {
    currentUser,
    updateUserStatus,
    setOnlineUsers,
    addMessage,
    setTypingStatus,
    startCall,
    endCall,
    callState
  } = useAppStore();

  // Initialize socket connection
  useEffect(() => {
    if (!socket.current && currentUser) {
      // Connect to socket server
      socket.current = io({
        path: '/api/socket',
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
      });

      // Authenticate with user ID
      socket.current.on('connect', () => {
        console.log('Socket connected');
        socket.current?.emit('authenticate', currentUser.id);
      });

      // Handle online users
      socket.current.on('online_users', (userIds: string[]) => {
        setOnlineUsers(userIds);
      });

      // Handle user status updates
      socket.current.on('user_status', ({ userId, status }: { userId: string, status: 'online' | 'offline' }) => {
        updateUserStatus(userId, status === 'online');
      });

      // Handle private messages
      socket.current.on('private_message', ({ from, message, timestamp }) => {
        const newMessage: ChatMessage = {
          id: uuidv4(),
          senderId: from,
          receiverId: currentUser.id,
          content: message,
          timestamp,
          read: false,
        };
        addMessage(newMessage);
      });

      // Handle typing indicators
      socket.current.on('typing', ({ from, isTyping }) => {
        setTypingStatus(from, isTyping);
      });

      // Handle call requests
      socket.current.on('call_request', ({ from, callType }) => {
        startCall(from, callType, true);
      });

      // Handle call responses
      socket.current.on('call_response', ({ from, accepted }) => {
        if (!accepted) {
          endCall();
        }
      });

      // Handle WebRTC signaling
      socket.current.on('webrtc_signal', ({ from, signal }) => {
        // This will be handled by the WebRTC hook
        console.log('Received WebRTC signal from', from);
      });

      // Handle disconnection
      socket.current.on('disconnect', () => {
        console.log('Socket disconnected');
      });
    }

    // Cleanup on unmount
    return () => {
      if (socket.current) {
        socket.current.disconnect();
        socket.current = null;
      }
    };
  }, [currentUser]);

  // Send a private message
  const sendMessage = useCallback((to: string, message: string) => {
    if (socket.current && currentUser) {
      const timestamp = new Date().toISOString();
      
      // Send to server
      socket.current.emit('private_message', { to, message });
      
      // Add to local state
      const newMessage: ChatMessage = {
        id: uuidv4(),
        senderId: currentUser.id,
        receiverId: to,
        content: message,
        timestamp,
        read: true,
      };
      addMessage(newMessage);
      
      return newMessage;
    }
  }, [socket, currentUser, addMessage]);

  // Send typing indicator with throttling
  const sendTyping = useCallback(throttle((to: string, isTyping: boolean) => {
    if (socket.current) {
      socket.current.emit('typing', { to, isTyping });
    }
  }, 500), [socket]);

  // Initiate a call
  const initiateCall = useCallback((to: string, callType: 'audio' | 'video') => {
    if (socket.current) {
      socket.current.emit('call_request', { to, callType });
      startCall(to, callType, false);
    }
  }, [socket, startCall]);

  // Respond to a call
  const respondToCall = useCallback((to: string, accepted: boolean) => {
    if (socket.current) {
      socket.current.emit('call_response', { to, accepted });
      if (!accepted) {
        endCall();
      }
    }
  }, [socket, endCall]);

  // Send WebRTC signaling data
  const sendSignal = useCallback((to: string, signal: any) => {
    if (socket.current) {
      socket.current.emit('webrtc_signal', { to, signal });
    }
  }, [socket]);

  return {
    sendMessage,
    sendTyping,
    initiateCall,
    respondToCall,
    sendSignal,
    isConnected: !!socket.current?.connected,
  };
}; 