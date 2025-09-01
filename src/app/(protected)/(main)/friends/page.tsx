"use client";

import React, { useState, useEffect } from "react";
import { useAppStore } from "@/store/useStore";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import { Search, UserPlus, Check, X, MessageSquare, Phone, Video } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@radix-ui/react-tabs";

export default function FriendsPage() {
  const [friends, setFriends] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [isAddFriendDialogOpen, setIsAddFriendDialogOpen] = useState(false);
  const [friendEmail, setFriendEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Filter friends based on search term and active tab
  const filteredFriends = friends.filter((friend) => {
    const matchesSearch =
      friend.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      friend.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (activeTab === "all") return matchesSearch;
    if (activeTab === "online") return matchesSearch && onlineUsers.includes(friend.id);
    if (activeTab === "pending") return matchesSearch && friend.status === "pending";
    
    return matchesSearch;
  });

  const handleAddFriend = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch("/api/friends", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: friendEmail }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to add friend");
      }

      if (data.invited) {
        toast({
          title: "Invitation Sent",
          description: `We've sent an invitation to ${friendEmail}`,
          variant: "success",
        });
      } else {
        toast({
          title: "Friend Request Sent",
          description: `Friend request sent to ${data.friend.name}`,
          variant: "success",
        });
      }

      setFriendEmail("");
      setIsAddFriendDialogOpen(false);
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Something went wrong",
        variant: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFriendAction = async (friendId: string, action: "accept" | "reject" | "remove") => {
    try {
      if (action === "remove") {
        await fetch(`/api/friends/${friendId}`, {
          method: "DELETE",
        });
        
        toast({
          title: "Friend Removed",
          description: "Friend has been removed from your list",
          variant: "success",
        });
      } else {
        await fetch(`/api/friends/${friendId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status: action === "accept" ? "accepted" : "rejected" }),
        });
        
        toast({
          title: action === "accept" ? "Friend Request Accepted" : "Friend Request Rejected",
          description: action === "accept" 
            ? "You are now friends!" 
            : "Friend request has been rejected",
          variant: "success",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to process friend request",
        variant: "error",
      });
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Friends</h1>
        <Button onClick={() => setIsAddFriendDialogOpen(true)}>
          <UserPlus className="h-4 w-4 mr-2" />
          Add Friend
        </Button>
      </div>

      {/* Search and filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search friends..."
            className="pl-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full sm:w-auto">
          <TabsList className="grid grid-cols-3 w-full sm:w-[400px]">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="online">Online</TabsTrigger>
            <TabsTrigger value="pending">Pending</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Friends list */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        {filteredFriends.length > 0 ? (
          <div className="divide-y">
            {filteredFriends.map((friend) => {
              const isOnline = onlineUsers.includes(friend.id);
              const isPending = friend.status === "pending";
              
              return (
                <div
                  key={friend.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                >
                  <div className="flex items-center space-x-3">
                    <div className="relative">
                      <Avatar>
                        <AvatarImage src={friend.avatar} alt={friend.name} />
                        <AvatarFallback name={friend.name} />
                      </Avatar>
                      {isOnline && !isPending && (
                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></span>
                      )}
                    </div>
                    <div>
                      <p className="font-medium">{friend.name}</p>
                      <p className="text-sm text-gray-500">
                        {isPending
                          ? "Pending request"
                          : isOnline
                          ? "Online"
                          : "Offline"}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex space-x-2 ml-auto">
                    {isPending ? (
                      <>
                        <Button
                          size="sm"
                          onClick={() => handleFriendAction(friend.id, "accept")}
                        >
                          <Check className="h-4 w-4 mr-1" />
                          Accept
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleFriendAction(friend.id, "reject")}
                        >
                          <X className="h-4 w-4 mr-1" />
                          Reject
                        </Button>
                      </>
                    ) : (
                      <>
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
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-red-500 hover:text-red-600 hover:bg-red-50"
                          onClick={() => handleFriendAction(friend.id, "remove")}
                        >
                          Remove
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-8 text-center">
            <p className="text-gray-500">
              {activeTab === "all"
                ? "No friends found"
                : activeTab === "online"
                ? "No friends online"
                : "No pending friend requests"}
            </p>
            {activeTab === "all" && (
              <Button
                className="mt-4 text-gray-800"
                onClick={() => setIsAddFriendDialogOpen(true)}
              >
                <UserPlus className="h-4 w-4 mr-2 text-gray-800" />
                Add Friend
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Add friend dialog */}
      <Dialog open={isAddFriendDialogOpen} onOpenChange={setIsAddFriendDialogOpen}>
        <DialogContent className="text-black">
          <DialogHeader>
            <DialogTitle className="text-black">Add a Friend</DialogTitle>
            <DialogDescription>
              Enter your friend's email address to send them a friend request.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddFriend} className="space-y-4">
            <Input
              placeholder="friend@example.com"
              type="email"
              value={friendEmail}
              onChange={(e) => setFriendEmail(e.target.value)}
              required
            />
            <div className="flex justify-end space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAddFriendDialogOpen(false)}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button className="text-gray-800" type="submit" disabled={isLoading || !friendEmail}>
                {isLoading && (
                  <svg
                    className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="#000000"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                )}
                Send Request
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
} 