const registerWatchParty = require('../socket/watchParty');

const createSocket = (id) => {
    const handlers = {};
    const socket = {
        id,
        data: {},
        handlers,
        joined: new Set(),
        on: jest.fn((event, handler) => { handlers[event] = handler; }),
        join: jest.fn((roomCode) => { socket.joined.add(roomCode); }),
        leave: jest.fn((roomCode) => { socket.joined.delete(roomCode); }),
        to: jest.fn(() => ({ emit: jest.fn() }))
    };
    return socket;
};

describe('watch party socket rooms', () => {
    test('creates private rooms and synchronizes playback only for room members', () => {
        const io = { to: jest.fn(() => ({ emit: jest.fn() })) };
        const host = createSocket('host');
        const guest = createSocket('guest');
        const outsider = createSocket('outsider');
        registerWatchParty(io, host);
        registerWatchParty(io, guest);
        registerWatchParty(io, outsider);

        let room;
        host.handlers['create-room']({ hostName: 'Host', videoUrl: 'https://example.com/movie' }, (response) => {
            room = response;
        });
        expect(room.success).toBe(true);

        let joined;
        guest.handlers['join-room']({ roomCode: room.roomCode, userName: 'Guest' }, (response) => {
            joined = response;
        });
        expect(joined.users).toHaveLength(2);
        expect(joined.videoState.videoUrl).toBe('https://example.com/movie');

        guest.handlers['sync-video']({
            roomCode: room.roomCode,
            action: 'seek',
            currentTime: 42
        });
        expect(guest.to).toHaveBeenCalledWith(room.roomCode);

        outsider.handlers['sync-video']({
            roomCode: room.roomCode,
            action: 'pause',
            currentTime: 42
        });
        expect(outsider.to).not.toHaveBeenCalled();
    });

    test('does not trust client-supplied chat names and rejects unknown invite codes', () => {
        const io = { to: jest.fn(() => ({ emit: jest.fn() })) };
        const host = createSocket('host');
        registerWatchParty(io, host);

        let room;
        host.handlers['create-room']({ hostName: 'Trusted name' }, (response) => {
            room = response;
        });
        host.handlers['send-message']({
            roomCode: room.roomCode,
            userName: 'Impersonator',
            message: 'Hello'
        });
        expect(io.to).toHaveBeenCalledWith(room.roomCode);
        expect(io.to.mock.results[0].value.emit).toHaveBeenCalledWith(
            'receive-message',
            expect.objectContaining({ userName: 'Trusted name', message: 'Hello' })
        );

        let rejected;
        host.handlers['join-room']({ roomCode: 'NOT-A-ROOM', userName: 'Guest' }, (response) => {
            rejected = response;
        });
        expect(rejected.success).toBe(false);
    });
});
