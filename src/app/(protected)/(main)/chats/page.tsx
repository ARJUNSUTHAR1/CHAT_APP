"use client";

import React, { useState, useEffect } from "react";
import { useAppStore } from "@/store/useStore";
import { useSocket } from "@/hooks/useSocket";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDate } from "@/lib/utils";
import { Search, Send, Smile, Paperclip, Phone, Video, MessageSquare } from "lucide-react";

export default function ChatsPage() {
  // const { 
  //   currentUser, 
  //   friends, 
  //   activeChat, 
  //   setActiveChat, 
  //   messages,
  //   typingUsers,
  //   onlineUsers,
  //   markMessagesAsRead
  // } = useAppStore();
  
  const { sendMessage, sendTyping } = useSocket();
  const [friends, setFriends] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [activeFriend, setActiveFriend] = useState(null);
  const [messages, setMessages] = useState({});
  const [typingUsers, setTypingUsers] = useState({});
  const [markMessagesAsRead, setMarkMessagesAsRead] = useState({});
  
  const [messageInput, setMessageInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  // Filter friends based on search term
  

  // Mark messages as read when changing active chat
  useEffect(() => {
   const fetchFriends = async () => {
    const response = await fetch("/api/users");
    const data = await response.json();
    setFriends(data);
   }
   fetchFriends();
  }, []);

  // const filteredFriends = friends.filter(friend => 
  //     friend.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
  //     friend.email.toLowerCase().includes(searchTerm.toLowerCase())
  //   );

  // Get the active friend
  // const activeFriend = friends.find(friend => friend.id === activeChat);

  // Handle sending a message
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!messageInput.trim() || !activeChat) return;
    
    sendMessage(activeChat, messageInput);
    setMessageInput("");
  };

  // Handle typing indicator
  const handleTyping = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMessageInput(e.target.value);
    
    if (activeChat) {
      sendTyping(activeChat, e.target.value.length > 0);
    }
  };

  return (
    <div className="h-[calc(100vh-2rem)] flex flex-col">
      <h1 className="text-2xl font-bold mb-4">Chats</h1>
      
      <div className="flex flex-1 gap-4 overflow-hidden">
        {/* Sidebar with friends list */}
        <div className="w-full max-w-xs border border-gray-200 rounded-lg bg-white overflow-hidden flex flex-col">
          {/* Search */}
          <div className="p-3 border-b border-gray-200">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search conversations..."
                className="pl-9"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          
          {/* Friends list */}
          <div className="flex-1 overflow-y-auto">
            {friends.length > 0 ? (
              friends.map((friend) => {
                const isActive = activeChat === friend.id;
                const isOnline = onlineUsers.includes(friend.id);
                const unreadCount = 0; // Replace with actual unread count
                
                return (
                  <button
                    key={friend.id}
                    className={`w-full text-left p-3 border-b border-gray-100 flex items-center space-x-3 hover:bg-gray-50 transition-colors ${
                      isActive ? "bg-primary-50" : ""
                    }`}
                    onClick={() => {setActiveChat(friend.id)
                      setActiveFriend(friend)
                    }}
                  >
                    <div className="relative">
                      <Avatar>
                        <AvatarImage src={friend.avatar} alt={friend.name} />
                        <AvatarFallback name={friend.name} />
                      </Avatar>
                      {isOnline && (
                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center">
                        <p className="font-medium truncate">{friend.name}</p>
                        <span className="text-xs text-gray-500">12:34 PM</span>
                      </div>
                      <p className="text-sm text-gray-500 truncate">
                        {typingUsers[friend.id] ? (
                          <span className="text-gray-900">Typing...</span>
                        ) : (
                          "Last message here..."
                        )}
                      </p>
                    </div>
                    {unreadCount > 0 && (
                      <span className="bg-primary-600 text-white text-xs rounded-full h-5 min-w-[20px] flex items-center justify-center">
                        {unreadCount}
                      </span>
                    )}
                  </button>
                );
              })
            ) : (
              <div className="p-4 text-center text-gray-500">
                No conversations found
              </div>
            )}
          </div>
        </div>
        
        {/* Chat area */}
        {activeChat && activeFriend ? (
          <div className="flex-1 border border-gray-200 rounded-lg bg-white overflow-hidden flex flex-col">
            {/* Chat header */}
            <div className="p-4 border-b border-gray-200 flex justify-between items-center">
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <Avatar>
                    <AvatarImage src={activeFriend.avatar} alt={activeFriend.name} />
                    <AvatarFallback name={activeFriend.name} />
                  </Avatar>
                  {onlineUsers.includes(activeFriend.id) && (
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></span>
                  )}
                </div>
                <div>
                  <p className="font-medium">{activeFriend.name}</p>
                  <p className="text-sm text-gray-500">
                    {onlineUsers.includes(activeFriend.id) ? "Online" : "Offline"}
                  </p>
                </div>
              </div>
              <div className="flex space-x-2">
                <Button size="icon" variant="ghost" className="rounded-full">
                  <Phone className="h-5 w-5" />
                </Button>
                <Button size="icon" variant="ghost" className="rounded-full">
                  <Video className="h-5 w-5" />
                </Button>
              </div>
            </div>
            
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages[activeChat]?.length > 0 ? (
                messages[activeChat].map((message) => {
                  const isOwnMessage = message.senderId === currentUser?.id;
                  
                  return (
                    <div
                      key={message.id}
                      className={`flex ${isOwnMessage ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[70%] rounded-lg p-3 ${
                          isOwnMessage
                            ? "bg-primary-600 text-white"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        <p>{message.content}</p>
                        <p className={`text-xs mt-1 ${isOwnMessage ? "text-primary-100" : "text-gray-500"}`}>
                          {formatDate(message.timestamp)}
                        </p>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="h-full flex items-center justify-center">
                  <p className="text-gray-500">No messages yet. Start a conversation!</p>
                </div>
              )}
              
              {typingUsers[activeChat] && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 rounded-lg p-3 max-w-[70%]">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: "0ms" }}></div>
                      <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: "150ms" }}></div>
                      <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: "300ms" }}></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            {/* Message input */}
            <div className="p-3 border-t border-gray-200">
              <form onSubmit={handleSendMessage} className="flex space-x-2">
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="rounded-full text-gray-500"
                >
                  <Paperclip className="h-5 w-5" />
                </Button>
                <Input
                  placeholder="Type a message..."
                  className="flex-1"
                  value={messageInput}
                  onChange={handleTyping}
                />
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="rounded-full text-gray-500"
                >
                  <Smile className="h-5 w-5" />
                </Button>
                <Button type="submit" size="icon" className="rounded-full" disabled={!messageInput.trim()}>
                  <Send className="h-5 w-5" />
                </Button>
              </form>
            </div>
          </div>
        ) : (
          <div className="flex-1 border border-gray-200 rounded-lg bg-white flex items-center justify-center">
            <div className="text-center p-6">
              <div className="bg-primary-100 rounded-full p-4 inline-flex mb-4">
                <MessageSquare className="h-8 w-8 text-black" />
              </div>
              <h2 className="text-xl font-semibold mb-2 text-black">Select a conversation</h2>
              <p className="text-gray-500 max-w-md mx-auto">
                Choose a friend from the list to start chatting or continue a conversation.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
} 