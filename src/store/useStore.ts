import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { ChatMessage, CallData } from '@/types/socket';

interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  isOnline?: boolean;
  lastOnline?: string;
}

interface Friend extends User {
  status: 'pending' | 'accepted' | 'rejected';
}

interface CallState {
  isInCall: boolean;
  callType: 'audio' | 'video' | null;
  callWith: string | null;
  isIncoming: boolean;
}

interface AppState {
  // User related
  currentUser: User | null;
  friends: Friend[];
  onlineUsers: string[];
  
  // Chat related
  activeChat: string | null;
  messages: Record<string, ChatMessage[]>;
  typingUsers: Record<string, boolean>;
  unreadMessages: Record<string, number>;
  
  // Call related
  callState: CallState;
  
  // Actions
  setCurrentUser: (user: User | null) => void;
  setFriends: (friends: Friend[]) => void;
  addFriend: (friend: Friend) => void;
  updateFriendStatus: (friendId: string, status: 'pending' | 'accepted' | 'rejected') => void;
  removeFriend: (friendId: string) => void;
  
  setOnlineUsers: (userIds: string[]) => void;
  updateUserStatus: (userId: string, isOnline: boolean) => void;
  
  setActiveChat: (userId: string | null) => void;
  addMessage: (message: ChatMessage) => void;
  markMessagesAsRead: (userId: string) => void;
  setTypingStatus: (userId: string, isTyping: boolean) => void;
  
  startCall: (userId: string, callType: 'audio' | 'video', isIncoming: boolean) => void;
  endCall: () => void;
}

// Create the store with persist middleware
export const useAppStore = create<AppState>()(
  devtools(
    persist(
      (set) => ({
        // Initial state
        currentUser: null,
        friends: [],
        onlineUsers: [],
        activeChat: null,
        messages: {},
        typingUsers: {},
        unreadMessages: {},
        callState: {
          isInCall: false,
          callType: null,
          callWith: null,
          isIncoming: false,
        },
        
        // User actions
        setCurrentUser: (user) => set({ currentUser: user }),
        
        setFriends: (friends) => set({ friends }),
        
        addFriend: (friend) => set((state) => ({
          friends: [...state.friends, friend]
        })),
        
        updateFriendStatus: (friendId, status) => set((state) => ({
          friends: state.friends.map(friend => 
            friend.id === friendId ? { ...friend, status } : friend
          )
        })),
        
        removeFriend: (friendId) => set((state) => ({
          friends: state.friends.filter(friend => friend.id !== friendId)
        })),
        
        // Online status actions
        setOnlineUsers: (userIds) => set({ onlineUsers: userIds }),
        
        updateUserStatus: (userId, isOnline) => set((state) => ({
          onlineUsers: isOnline 
            ? [...state.onlineUsers, userId] 
            : state.onlineUsers.filter(id => id !== userId),
          friends: state.friends.map(friend => 
            friend.id === userId ? { ...friend, isOnline } : friend
          )
        })),
        
        // Chat actions
        setActiveChat: (userId) => set({ activeChat: userId }),
        
        addMessage: (message) => set((state) => {
          const { senderId, receiverId } = message;
          const chatId = state.currentUser?.id === senderId ? receiverId : senderId;
          
          // Initialize messages array if it doesn't exist
          const existingMessages = state.messages[chatId] || [];
          
          // Update unread count if this is an incoming message and not the active chat
          const unreadCount = state.currentUser?.id !== senderId && state.activeChat !== chatId 
            ? (state.unreadMessages[chatId] || 0) + 1 
            : state.unreadMessages[chatId] || 0;
          
          return {
            messages: {
              ...state.messages,
              [chatId]: [...existingMessages, message]
            },
            unreadMessages: {
              ...state.unreadMessages,
              [chatId]: unreadCount
            }
          };
        }),
        
        markMessagesAsRead: (userId) => set((state) => ({
          unreadMessages: {
            ...state.unreadMessages,
            [userId]: 0
          },
          messages: {
            ...state.messages,
            [userId]: (state.messages[userId] || []).map(msg => 
              msg.senderId === userId && !msg.read ? { ...msg, read: true } : msg
            )
          }
        })),
        
        setTypingStatus: (userId, isTyping) => set((state) => ({
          typingUsers: {
            ...state.typingUsers,
            [userId]: isTyping
          }
        })),
        
        // Call actions
        startCall: (userId, callType, isIncoming) => set({
          callState: {
            isInCall: true,
            callType,
            callWith: userId,
            isIncoming
          }
        }),
        
        endCall: () => set({
          callState: {
            isInCall: false,
            callType: null,
            callWith: null,
            isIncoming: false
          }
        })
      }),
      {
        name: 'chat-app-storage',
        partialize: (state) => ({
          // Only persist these fields
          currentUser: state.currentUser,
          friends: state.friends,
          messages: state.messages,
          unreadMessages: state.unreadMessages
        })
      }
    )
  )
); 