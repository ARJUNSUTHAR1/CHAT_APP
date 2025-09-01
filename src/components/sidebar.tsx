"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useAppStore } from "@/store/useStore";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  MessageSquare,
  Phone,
  Video,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
} from "lucide-react";

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname();
  const { currentUser } = useAppStore();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const handleSignOut = async () => {
    await signOut({ callbackUrl: "/auth/signin" });
  };

  const navItems = [
    {
      label: "Chats",
      href: "/chats",
      icon: <MessageSquare className="h-5 w-5" />,
    },
    // {
    //   label: "Calls",
    //   href: "/calls",
    //   icon: <Phone className="h-5 w-5" />,
    // },
    // {
    //   label: "Video",
    //   href: "/video",
    //   icon: <Video className="h-5 w-5" />,
    // },
    // {
    //   label: "Friends",
    //   href: "/friends",
    //   icon: <Users className="h-5 w-5" />,
    // },
    // {
    //   label: "Settings",
    //   href: "/settings",
    //   icon: <Settings className="h-5 w-5" />,
    // },
  ];

  return (
    <>
      {/* Mobile menu toggle button */}
      <button
        className="fixed top-4 left-4 z-40 md:hidden bg-white p-2 rounded-md shadow-md"
        onClick={toggleMobileMenu}
      >
        {isMobileMenuOpen ? (
          <X className="h-6 w-6" />
        ) : (
          <Menu className="h-6 w-6" />
        )}
      </button>

      {/* Sidebar */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-30 w-64 bg-white border-r border-gray-200 flex flex-col transition-transform duration-300 ease-in-out transform",
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0",
          className
        )}
      >
        {/* Logo */}
        <div className="p-4 border-b border-gray-200">
          <Link href="/" className="flex items-center space-x-2">
            <div className="bg-gradient-to-r from-gray-800 to-gray-400 w-8 h-8 rounded-md flex items-center justify-center text-white font-bold">
              C
            </div>
            <span className="text-xl font-semibold text-black">Chat & Call</span>
          </Link>
        </div>

        {/* User profile */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <Avatar>
              <AvatarImage src={currentUser?.avatar} alt={currentUser?.name} />
              <AvatarFallback name={currentUser?.name} />
            </Avatar>
            <div>
              <p className="font-medium text-black">{currentUser?.name}</p>
              <p className="text-sm text-gray-500">{currentUser?.email}</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={closeMobileMenu}
              className={cn(
                "flex items-center space-x-3 px-3 py-2 rounded-md transition-colors",
                pathname === item.href || pathname.startsWith(`${item.href}/`)
                  ? "text-white bg-gradient-to-r from-gray-800 to-gray-400"
                  : "text-gray-700 hover:bg-gray-100"
              )}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* Sign out button */}
        <div className="p-4 border-t border-gray-200">
          <Button
            variant="ghost"
            className="w-full justify-start text-gray-700 hover:bg-gray-100 hover:text-gray-900"
            onClick={handleSignOut}
          >
            <LogOut className="h-5 w-5 mr-3" />
            Sign out
          </Button>
        </div>
      </div>
    </>
  );
} 