import { useCallback, useEffect, useRef, useState } from 'react';
import socket from '../socket';

export const useWatchParty = () => {
  const [roomCode, setRoomCode] = useState(null);
  const [users, setUsers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [videoState, setVideoState] = useState(null);
  const [error, setError] = useState('');
  const isRemoteAction = useRef(false);
  const roomCodeRef = useRef(null);

  useEffect(() => {
    if (!socket.connected) socket.connect();

    const handleMessage = (message) => setMessages((previous) => [...previous, message]);
    const handleUsersChanged = ({ users: nextUsers }) => setUsers(nextUsers);
    const handleVideoSynced = (nextVideoState) => setVideoState(nextVideoState);
    const handleRoomClosed = () => {
      roomCodeRef.current = null;
      setRoomCode(null);
      setUsers([]);
      setMessages([]);
      setVideoState(null);
      setError('The room has closed because everyone left.');
    };

    socket.on('receive-message', handleMessage);
    socket.on('user-joined', handleUsersChanged);
    socket.on('user-left', handleUsersChanged);
    socket.on('video-synced', handleVideoSynced);
    socket.on('room-closed', handleRoomClosed);

    return () => {
      socket.off('receive-message', handleMessage);
      socket.off('user-joined', handleUsersChanged);
      socket.off('user-left', handleUsersChanged);
      socket.off('video-synced', handleVideoSynced);
      socket.off('room-closed', handleRoomClosed);
      if (roomCodeRef.current) socket.emit('leave-room');
    };
  }, []);

  const applyRoom = useCallback((response) => {
    if (!response?.success) {
      setError(response?.message || 'Could not join the watch party.');
      return false;
    }

    setError('');
    roomCodeRef.current = response.roomCode;
    setRoomCode(response.roomCode);
    setUsers(response.users || []);
    setVideoState(response.videoState || null);
    setMessages(Array.isArray(response.messages) ? response.messages : []);
    return true;
  }, []);

  const createRoom = useCallback((hostName, videoUrl) => {
    setError('');
    socket.emit('create-room', { hostName, videoUrl }, applyRoom);
  }, [applyRoom]);

  const joinRoom = useCallback((code, userName) => {
    setError('');
    socket.emit('join-room', { roomCode: code, userName }, applyRoom);
  }, [applyRoom]);

  const syncVideo = useCallback((action, currentTime = 0, videoUrl) => {
    if (!isRemoteAction.current && roomCode) {
      socket.emit('sync-video', { roomCode, action, currentTime, videoUrl });
      if (action === 'change-video') {
        setVideoState({ videoUrl, action, currentTime: 0, updatedAt: Date.now() });
      }
    }
  }, [roomCode]);

  const sendMessage = useCallback((message) => {
    if (roomCode && message.trim()) {
      socket.emit('send-message', { roomCode, message });
    }
  }, [roomCode]);

  const leaveRoom = useCallback(() => {
    if (roomCode) socket.emit('leave-room');
    roomCodeRef.current = null;
    setRoomCode(null);
    setUsers([]);
    setMessages([]);
    setVideoState(null);
    setError('');
  }, [roomCode]);

  return {
    roomCode,
    users,
    messages,
    videoState,
    error,
    createRoom,
    joinRoom,
    syncVideo,
    sendMessage,
    leaveRoom,
    isRemoteAction
  };
};
