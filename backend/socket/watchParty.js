const crypto = require('crypto');

const rooms = new Map();
const MAX_PARTICIPANTS = 20;
const MAX_MESSAGE_LENGTH = 500;

const normalizeName = (name) => typeof name === 'string' ? name.trim().slice(0, 40) : '';
const normalizeRoomCode = (code) => typeof code === 'string' ? code.trim().toUpperCase() : '';
const isValidVideoUrl = (value) => {
    if (typeof value !== 'string' || value.length > 2048) return false;
    if (!value) return true;
    try {
        return ['http:', 'https:'].includes(new URL(value).protocol);
    } catch {
        return false;
    }
};

const makeRoomCode = () => {
    let code;
    do {
        code = crypto.randomBytes(5).toString('base64url').slice(0, 8).toUpperCase();
    } while (rooms.has(code));
    return code;
};

const roomUsers = (room) => [...room.users.values()];

const getVideoSnapshot = (room) => ({
    ...room.videoState,
    currentTime: room.videoState.action === 'play'
        ? room.videoState.currentTime + (Date.now() - room.videoState.updatedAt) / 1000
        : room.videoState.currentTime
});

const leaveRoom = (io, socket) => {
    const roomCode = socket.data.watchPartyRoom;
    if (!roomCode) return;

    const room = rooms.get(roomCode);
    socket.data.watchPartyRoom = null;
    socket.leave(roomCode);
    if (!room) return;

    room.users.delete(socket.id);
    if (room.users.size === 0) {
        rooms.delete(roomCode);
        io.to(roomCode).emit('room-closed');
        return;
    }

    if (room.hostId === socket.id) {
        room.hostId = room.users.keys().next().value;
        room.users.get(room.hostId).isHost = true;
    }
    io.to(roomCode).emit('user-left', { users: roomUsers(room) });
};

const registerWatchParty = (io, socket) => {
    socket.on('create-room', ({ hostName, videoUrl } = {}, acknowledge = () => {}) => {
        const name = normalizeName(hostName);
        if (!name) return acknowledge({ success: false, message: 'Enter your name to create a room.' });
        if (!isValidVideoUrl(videoUrl || '')) {
            return acknowledge({ success: false, message: 'Enter a valid HTTP or HTTPS video URL.' });
        }

        leaveRoom(io, socket);
        const roomCode = makeRoomCode();
        const user = { id: socket.id, name, isHost: true };
        const room = {
            hostId: socket.id,
            users: new Map([[socket.id, user]]),
            videoState: {
                videoUrl: videoUrl || '',
                action: 'pause',
                currentTime: 0,
                updatedAt: Date.now()
            }
        };
        rooms.set(roomCode, room);
        socket.join(roomCode);
        socket.data.watchPartyRoom = roomCode;
        acknowledge({ success: true, roomCode, users: roomUsers(room), videoState: getVideoSnapshot(room) });

    });

    socket.on('join-room', ({ roomCode: requestedCode, userName } = {}, acknowledge = () => {}) => {
        const roomCode = normalizeRoomCode(requestedCode);
        const name = normalizeName(userName);
        const room = rooms.get(roomCode);
        if (!name) return acknowledge({ success: false, message: 'Enter your name to join a room.' });
        if (!room) return acknowledge({ success: false, message: 'Room not found. Check the invite code.' });
        if (room.users.size >= MAX_PARTICIPANTS) {
            return acknowledge({ success: false, message: 'This room is full.' });
        }
        if (socket.data.watchPartyRoom === roomCode) {
            return acknowledge({
                success: true,
                roomCode,
                users: roomUsers(room),
                videoState: getVideoSnapshot(room)
            });
        }

        leaveRoom(io, socket);
        room.users.set(socket.id, { id: socket.id, name, isHost: false });
        socket.join(roomCode);
        socket.data.watchPartyRoom = roomCode;
        acknowledge({
            success: true,
            roomCode,
            users: roomUsers(room),
            videoState: getVideoSnapshot(room)
        });
        socket.to(roomCode).emit('user-joined', { users: roomUsers(room) });
    });

    socket.on('sync-video', ({ roomCode: requestedCode, action, currentTime, videoUrl } = {}) => {
        const roomCode = normalizeRoomCode(requestedCode);
        const room = rooms.get(roomCode);
        if (!room || socket.data.watchPartyRoom !== roomCode) return;
        if (!['play', 'pause', 'seek', 'change-video'].includes(action)) return;

        if (action === 'change-video') {
            if (!isValidVideoUrl(videoUrl) || !videoUrl) return;
            room.videoState.videoUrl = videoUrl;
            room.videoState.currentTime = 0;
        }
        if (['play', 'pause', 'seek'].includes(action)) {
            if (!Number.isFinite(currentTime) || currentTime < 0) return;
            room.videoState.currentTime = currentTime;
        }
        room.videoState.action = action === 'change-video' ? 'pause' : action;
        room.videoState.updatedAt = Date.now();
        socket.to(roomCode).emit('video-synced', getVideoSnapshot(room));
    });

    socket.on('send-message', ({ roomCode: requestedCode, message } = {}) => {
        const roomCode = normalizeRoomCode(requestedCode);
        const room = rooms.get(roomCode);
        const user = room && room.users.get(socket.id);
        const text = typeof message === 'string' ? message.trim().slice(0, MAX_MESSAGE_LENGTH) : '';
        if (!room || !user || socket.data.watchPartyRoom !== roomCode || !text) return;

        io.to(roomCode).emit('receive-message', {
            id: crypto.randomUUID(),
            userName: user.name,
            message: text,
            createdAt: new Date().toISOString()
        });
    });

    socket.on('leave-room', () => leaveRoom(io, socket));
    socket.on('disconnect', () => leaveRoom(io, socket));
};

module.exports = registerWatchParty;
