import { useEffect, useRef, useState, useCallback } from 'react';
import SimplePeer from 'simple-peer';
import { useSocket } from './useSocket';
import { useAppStore } from '@/store/useStore';

interface UseWebRTCProps {
  isInitiator?: boolean;
  remoteUserId?: string;
  callType?: 'audio' | 'video';
}

export const useWebRTC = ({ isInitiator = false, remoteUserId, callType = 'video' }: UseWebRTCProps = {}) => {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');
  const [error, setError] = useState<string | null>(null);
  
  const peerRef = useRef<SimplePeer.Instance | null>(null);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  
  const { sendSignal } = useSocket();
  const { callState, endCall } = useAppStore();

  // Initialize media devices and create peer connection
  const initializeCall = useCallback(async () => {
    try {
      setConnectionStatus('connecting');
      
      // Get media stream based on call type
      const constraints = {
        audio: true,
        video: callType === 'video' ? { width: 1280, height: 720 } : false,
      };
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      setLocalStream(stream);
      
      // Attach local stream to video element
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
      
      // Create peer connection if we have a remote user ID
      if (remoteUserId) {
        createPeerConnection(stream);
      }
    } catch (err) {
      console.error('Failed to get local stream', err);
      setError('Could not access camera/microphone. Please check permissions.');
      endCall();
    }
  }, [callType, remoteUserId, endCall]);

  // Create the peer connection
  const createPeerConnection = useCallback((stream: MediaStream) => {
    try {
      const peer = new SimplePeer({
        initiator: isInitiator,
        trickle: true,
        stream,
      });

      // Handle signals (ICE candidates, offers, answers)
      peer.on('signal', (data) => {
        if (remoteUserId) {
          sendSignal(remoteUserId, data);
        }
      });

      // Handle successful connection
      peer.on('connect', () => {
        setConnectionStatus('connected');
        console.log('Peer connection established');
      });

      // Handle incoming stream
      peer.on('stream', (incomingStream) => {
        setRemoteStream(incomingStream);
        
        // Attach remote stream to video element
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = incomingStream;
        }
      });

      // Handle errors
      peer.on('error', (err) => {
        console.error('Peer connection error:', err);
        setError('Connection error. Please try again.');
        endCall();
      });

      // Handle close
      peer.on('close', () => {
        console.log('Peer connection closed');
        setConnectionStatus('disconnected');
        cleanupCall();
      });

      peerRef.current = peer;
    } catch (err) {
      console.error('Failed to create peer connection', err);
      setError('Failed to establish connection. Please try again.');
      endCall();
    }
  }, [isInitiator, remoteUserId, sendSignal, endCall]);

  // Handle incoming WebRTC signals
  const handleIncomingSignal = useCallback((signal: any) => {
    if (peerRef.current) {
      peerRef.current.signal(signal);
    }
  }, []);

  // Clean up call resources
  const cleanupCall = useCallback(() => {
    if (localStream) {
      localStream.getTracks().forEach(track => track.stop());
      setLocalStream(null);
    }
    
    if (peerRef.current) {
      peerRef.current.destroy();
      peerRef.current = null;
    }
    
    setRemoteStream(null);
    setConnectionStatus('disconnected');
    setError(null);
  }, [localStream]);

  // Initialize call when component mounts
  useEffect(() => {
    if (callState.isInCall && remoteUserId) {
      initializeCall();
    }
    
    return () => {
      cleanupCall();
    };
  }, [callState.isInCall, remoteUserId, initializeCall, cleanupCall]);

  return {
    localStream,
    remoteStream,
    connectionStatus,
    error,
    localVideoRef,
    remoteVideoRef,
    handleIncomingSignal,
    cleanupCall,
  };
}; 