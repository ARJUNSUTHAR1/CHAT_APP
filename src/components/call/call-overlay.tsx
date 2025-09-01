"use client";

import React, { useRef, useEffect } from "react";
import { useAppStore } from "@/store/useStore";
import { useWebRTC } from "@/hooks/useWebRTC";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Mic, MicOff, Video as VideoIcon, VideoOff, PhoneOff } from "lucide-react";

export function CallOverlay() {
  const { callState, endCall, friends } = useAppStore();
  const [isMuted, setIsMuted] = React.useState(false);
  const [isVideoOff, setIsVideoOff] = React.useState(false);
  
  // Get friend details
  const friend = friends.find(f => f.id === callState.callWith);
  
  // Initialize WebRTC
  const { 
    localStream,
    remoteStream,
    localVideoRef,
    remoteVideoRef,
    connectionStatus,
    error,
    cleanupCall
  } = useWebRTC({
    isInitiator: !callState.isIncoming,
    remoteUserId: callState.callWith || undefined,
    callType: callState.callType || undefined
  });

  // Handle mute toggle
  const toggleMute = () => {
    if (localStream) {
      const audioTracks = localStream.getAudioTracks();
      audioTracks.forEach(track => {
        track.enabled = !track.enabled;
      });
      setIsMuted(!isMuted);
    }
  };

  // Handle video toggle
  const toggleVideo = () => {
    if (localStream) {
      const videoTracks = localStream.getVideoTracks();
      videoTracks.forEach(track => {
        track.enabled = !track.enabled;
      });
      setIsVideoOff(!isVideoOff);
    }
  };

  // Handle call end
  const handleEndCall = () => {
    cleanupCall();
    endCall();
  };

  // Handle escape key to end call
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleEndCall();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-75 flex items-center justify-center">
      <div className="relative w-full max-w-4xl h-full max-h-[80vh] rounded-lg overflow-hidden flex flex-col">
        {/* Call status */}
        <div className="absolute top-4 left-4 z-10 bg-black bg-opacity-50 rounded-full px-4 py-2 text-white">
          {connectionStatus === "connecting" ? (
            <span className="flex items-center">
              <span className="w-2 h-2 bg-yellow-400 rounded-full mr-2 animate-pulse"></span>
              Connecting...
            </span>
          ) : connectionStatus === "connected" ? (
            <span className="flex items-center">
              <span className="w-2 h-2 bg-green-400 rounded-full mr-2"></span>
              Connected
            </span>
          ) : (
            <span className="flex items-center">
              <span className="w-2 h-2 bg-red-400 rounded-full mr-2"></span>
              Disconnected
            </span>
          )}
        </div>
        
        {/* Error message */}
        {error && (
          <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-10 bg-red-600 text-white px-4 py-2 rounded-full">
            {error}
          </div>
        )}
        
        {/* Main video area */}
        <div className="relative flex-1 bg-gray-900">
          {/* Remote video (full screen) */}
          {remoteStream && callState.callType === "video" ? (
            <video
              ref={remoteVideoRef}
              autoPlay
              playsInline
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Avatar className="w-32 h-32">
                <AvatarImage src={friend?.avatar} alt={friend?.name} />
                <AvatarFallback name={friend?.name || ""} />
              </Avatar>
            </div>
          )}
          
          {/* Local video (picture-in-picture) */}
          {localStream && callState.callType === "video" && !isVideoOff && (
            <div className="absolute bottom-4 right-4 w-48 h-36 rounded-lg overflow-hidden border-2 border-white">
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
            </div>
          )}
        </div>
        
        {/* Call controls */}
        <div className="bg-gray-900 p-4 flex justify-center space-x-4">
          <Button
            onClick={toggleMute}
            size="icon"
            variant={isMuted ? "destructive" : "secondary"}
            className="rounded-full h-12 w-12"
          >
            {isMuted ? <MicOff /> : <Mic />}
          </Button>
          
          {callState.callType === "video" && (
            <Button
              onClick={toggleVideo}
              size="icon"
              variant={isVideoOff ? "destructive" : "secondary"}
              className="rounded-full h-12 w-12"
            >
              {isVideoOff ? <VideoOff /> : <VideoIcon />}
            </Button>
          )}
          
          <Button
            onClick={handleEndCall}
            size="icon"
            variant="destructive"
            className="rounded-full h-12 w-12"
          >
            <PhoneOff />
          </Button>
        </div>
      </div>
    </div>
  );
} 