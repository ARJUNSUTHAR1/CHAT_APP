"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAppStore } from "@/store/useStore";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { MessageSquare, Phone, Video, Users, ArrowRight } from "lucide-react";

interface FriendWithStatus {
  id: string;
  name: string;
  avatar_url?: string;
  isOnline?: boolean;
}

export default function Dashboard() {
  const { currentUser, friends, onlineUsers } = useAppStore();
  const [recentFriends, setRecentFriends] = useState<FriendWithStatus[]>([]);

  useEffect(() => {
    // In a real app, you would fetch this data from the server
    // For now, we'll just use the friends from the store
    const onlineFriends = friends
      .filter((friend) => friend.status === "accepted")
      .map((friend) => ({
        ...friend,
        isOnline: onlineUsers.includes(friend.id),
      }))
      .slice(0, 5);

    setRecentFriends(onlineFriends);
  }, [friends, onlineUsers]);

  const quickActions = [
    {
      title: "Start a Chat",
      description: "Send messages to your friends",
      icon: <MessageSquare className="h-6 w-6" />,
      href: "/chats",
      color: "bg-blue-100 text-blue-700",
    },
    {
      title: "Make a Call",
      description: "Voice call with your friends",
      icon: <Phone className="h-6 w-6" />,
      href: "/calls",
      color: "bg-green-100 text-green-700",
    },
    {
      title: "Video Chat",
      description: "Face-to-face conversations",
      icon: <Video className="h-6 w-6" />,
      href: "/video",
      color: "bg-purple-100 text-purple-700",
    },
    {
      title: "Find Friends",
      description: "Connect with new people",
      icon: <Users className="h-6 w-6" />,
      href: "/friends",
      color: "bg-amber-100 text-amber-700",
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome section */}
      <section className="bg-gradient-to-r from-gray-600 to-gray-300 rounded-lg p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">
          Welcome back, {currentUser?.name}!
        </h1>
        <p className="opacity-90">
          Stay connected with your friends through chat, audio, and video calls.
        </p>
      </section>

      {/* Quick actions */}
      <section>
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <Link
              key={action.title}
              href={action.href}
              className="bg-white rounded-lg p-4 border border-gray-200 hover:border-primary-300 hover:shadow-md transition-all"
            >
              <div
                className={`${action.color} w-12 h-12 rounded-full flex items-center justify-center mb-3`}
              >
                {action.icon}
              </div>
              <h3 className="font-medium">{action.title}</h3>
              <p className="text-sm text-gray-500 mt-1">{action.description}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Online friends */}
      <section>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Online Friends</h2>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/friends" className="flex items-center">
              View all <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 divide-y">
          {recentFriends.length > 0 ? (
            recentFriends.map((friend) => (
              <div
                key={friend.id}
                className="p-4 flex items-center justify-between"
              >
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <Avatar>
                      <AvatarImage src={friend.avatar_url} alt={friend.name} />
                      <AvatarFallback name={friend.name} />
                    </Avatar>
                    {friend.isOnline && (
                      <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></span>
                    )}
                  </div>
                  <div>
                    <p className="font-medium">{friend.name}</p>
                    <p className="text-sm text-gray-500">
                      {friend.isOnline ? "Online" : "Offline"}
                    </p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="rounded-full text-gray-500 hover:text-gray-900 hover:bg-primary-50"
                  >
                    <MessageSquare className="h-5 w-5" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="rounded-full text-gray-500 hover:text-gray-900 hover:bg-primary-50"
                  >
                    <Phone className="h-5 w-5" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="rounded-full text-gray-500 hover:text-gray-900 hover:bg-primary-50"
                  >
                    <Video className="h-5 w-5" />
                  </Button>
                </div>
              </div>
            ))
          ) : (
            <div className="p-8 text-center">
              <p className="text-gray-500">No friends online at the moment</p>
              <Button asChild className="mt-4">
                <Link href="/friends">Find Friends</Link>
              </Button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
} 