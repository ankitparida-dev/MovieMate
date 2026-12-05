import React, { useEffect, useRef, useState } from 'react';
import ReactPlayer from 'react-player';
import toast from 'react-hot-toast';
import { useWatchParty } from '../hooks/useWatchParty';
import styles from './WatchParty.module.css';

const WatchParty = () => {
  const {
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
  } = useWatchParty();
  const inviteCode = new URLSearchParams(window.location.search).get('watchParty') || '';
  const [inputCode, setInputCode] = useState(inviteCode.toUpperCase());
  const [userName, setUserName] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [playing, setPlaying] = useState(false);
  const playerRef = useRef(null);
  const chatBoxRef = useRef(null);

  useEffect(() => {
    if (!videoState) return;

    isRemoteAction.current = true;
    if (videoState.videoUrl !== undefined) setVideoUrl(videoState.videoUrl);
    setPlaying(videoState.action === 'play');
    if (['play', 'pause', 'seek', 'change-video'].includes(videoState.action)) {
      if (playerRef.current) playerRef.current.currentTime = videoState.currentTime || 0;
    }

    const timer = window.setTimeout(() => { isRemoteAction.current = false; }, 700);
    return () => window.clearTimeout(timer);
  }, [videoState, isRemoteAction]);

  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
    }
  }, [messages]);

  const currentTime = () => Number(playerRef.current?.currentTime || 0);

  const handlePlay = () => {
    if (isRemoteAction.current) return;
    syncVideo('play', currentTime());
    setPlaying(true);
  };

  const handlePause = () => {
    if (isRemoteAction.current) return;
    syncVideo('pause', currentTime());
    setPlaying(false);
  };

  const handleSeek = (event) => {
    if (!isRemoteAction.current) {
      syncVideo('seek', Number(event.currentTarget.currentTime || 0));
    }
  };

  const handlePlayerReady = () => {
    if (videoState && playerRef.current) {
      playerRef.current.currentTime = videoState.currentTime || 0;
    }
  };

  const handleSetVideo = (event) => {
    event.preventDefault();
    const nextUrl = videoUrl.trim();
    if (!nextUrl) return;
    try {
      const parsedUrl = new URL(nextUrl);
      if (!['http:', 'https:'].includes(parsedUrl.protocol)) throw new Error('Unsupported URL');
    } catch {
      toast.error('Enter a valid video URL.');
      return;
    }
    if (!ReactPlayer.canPlay(nextUrl)) {
      toast.error('This video source is not supported by the player.');
      return;
    }
    setPlaying(false);
    syncVideo('change-video', 0, nextUrl);
    if (playerRef.current) playerRef.current.currentTime = 0;
  };

  const handleCreateRoom = () => {
    if (videoUrl.trim()) {
      try {
        const parsedUrl = new URL(videoUrl.trim());
        if (!['http:', 'https:'].includes(parsedUrl.protocol) || !ReactPlayer.canPlay(videoUrl.trim())) {
          throw new Error('Unsupported video URL');
        }
      } catch {
        toast.error('Enter a supported video URL or leave the field blank.');
        return;
      }
    }
    createRoom(userName.trim(), videoUrl.trim());
  };

  const handleCopyInvite = async () => {
    try {
      const inviteUrl = new URL(window.location.href);
      inviteUrl.searchParams.set('watchParty', roomCode);
      await navigator.clipboard.writeText(inviteUrl.toString());
      toast.success('Invite link copied.');
    } catch {
      toast.error('Could not copy the invite link. Share the room code instead.');
    }
  };

  const handleChatSubmit = (event) => {
    event.preventDefault();
    if (!chatInput.trim()) return;
    sendMessage(chatInput);
    setChatInput('');
  };

  if (!roomCode) {
    return (
      <main className={styles.lobbyContainer}>
        <h2>🍿 Create or join a private watch party</h2>
        <p>Share the invite code with friends to watch and chat together.</p>
        {error && <div className={styles.errorMessage} role="alert">{error}</div>}

        <label className={styles.inputGroup}>
          <span>Your name</span>
          <input
            placeholder="Enter your name"
            value={userName}
            maxLength={40}
            onChange={(event) => setUserName(event.target.value)}
          />
        </label>

        <label className={styles.inputGroup}>
          <span>Video URL (optional)</span>
          <input
            placeholder="Paste a YouTube or supported video URL"
            value={videoUrl}
            onChange={(event) => setVideoUrl(event.target.value)}
          />
        </label>

        <div className={styles.actionButtons}>
          <button onClick={handleCreateRoom} disabled={!userName.trim()}>
            Create private room
          </button>
          <span className={styles.divider}>OR JOIN A FRIEND</span>
          <div className={styles.joinGroup}>
            <input
              aria-label="Room invite code"
              placeholder="Enter room code"
              value={inputCode}
              maxLength={8}
              onChange={(event) => setInputCode(event.target.value.toUpperCase())}
            />
            <button onClick={() => joinRoom(inputCode, userName.trim())} disabled={!userName.trim() || !inputCode.trim()}>
              Join room
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.watchPartyLayout}>
      <section className={styles.videoSection}>
        <header className={styles.roomHeader}>
          <div>
            <h2>Watch party <span>{roomCode}</span></h2>
            <p>Invite friends with this private room code.</p>
          </div>
          <div className={styles.roomActions}>
            <button type="button" onClick={handleCopyInvite}>Copy invite</button>
            <button type="button" className={styles.leaveButton} onClick={leaveRoom}>Leave room</button>
          </div>
        </header>

        <form className={styles.videoUrlForm} onSubmit={handleSetVideo}>
          <input
            type="url"
            value={videoUrl}
            onChange={(event) => setVideoUrl(event.target.value)}
            placeholder="Paste a YouTube or supported video URL"
            aria-label="Video URL"
          />
          <button type="submit" disabled={!videoUrl.trim()}>Set video for everyone</button>
        </form>

        <div className={styles.playerWrapper}>
          {videoUrl ? (
            <ReactPlayer
              ref={playerRef}
              src={videoUrl}
              playing={playing}
              controls
              width="100%"
              height="100%"
              onPlay={handlePlay}
              onPause={handlePause}
              onSeeking={handleSeek}
              onReady={handlePlayerReady}
            />
          ) : (
            <div className={styles.playerEmptyState}>Add a video URL above to start watching together.</div>
          )}
        </div>
      </section>

      <aside className={styles.sidebar}>
        <section className={styles.participants}>
          <h3>Participants <span>({users.length})</span></h3>
          <ul>
            {users.map((user) => (
              <li key={user.id}>
                <span className={styles.onlineDot} />
                {user.name}
                {user.isHost && <span className={styles.hostBadge}>Host</span>}
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.chatSection}>
          <h3>Live chat</h3>
          <div className={styles.chatBox} ref={chatBoxRef} aria-live="polite">
            {messages.map((message) => (
              <div key={message.id} className={styles.chatMessage}>
                <strong>{message.userName}</strong>
                <p>{message.message}</p>
              </div>
            ))}
            {messages.length === 0 && <p className={styles.chatEmptyState}>Say hello to your friends.</p>}
          </div>
          <form className={styles.chatInputGroup} onSubmit={handleChatSubmit}>
            <input
              value={chatInput}
              maxLength={500}
              onChange={(event) => setChatInput(event.target.value)}
              placeholder="Type a message..."
              aria-label="Chat message"
            />
            <button type="submit" disabled={!chatInput.trim()}>Send</button>
          </form>
        </section>
      </aside>
    </main>
  );
};

export default WatchParty;
