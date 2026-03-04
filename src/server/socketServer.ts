import { Server } from 'socket.io';
import { prisma } from '@/lib/prisma';

const io = new Server({
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

io.on('connection', (socket) => {
  // General chat
  socket.on('send_message', async (data) => {
    // data: { content, senderId, roomId, anonymous }
    const { content, senderId, roomId, anonymous } = data;
    await prisma.message.create({
      data: {
        content,
        senderId,
        roomId,
        anonymous: !!anonymous,
      },
    });
    io.to(roomId || 'general').emit('receive_message', {
      content,
      sender: anonymous ? 'ANONYMOUS USER' : senderId,
      createdAt: new Date().toISOString(),
    });
  });

  // Department/faculty chat join
  socket.on('joinRoom', async ({ room, userId }) => {
    socket.join(room);
    // Send recent messages for the room
    const messages = await prisma.message.findMany({ where: { roomId: room }, orderBy: { createdAt: 'asc' }, take: 100 });
    socket.emit('recentMessages', messages.map(m => ({ content: m.content, sender: m.anonymous ? 'ANONYMOUS USER' : m.senderId, createdAt: m.createdAt })));
  });

  // Anonymous Night logic
  socket.on('sendAnonymousMessage', async (data) => {
    const event = await prisma.anonymousNight.findUnique({ where: { id: data.eventId } });
    if (!event || event.status !== 'live') return;
    const user = await prisma.user.findUnique({ where: { id: data.userId } });
    const isSpectator = user?.department !== event.department && user?.faculty !== event.faculty;
    if (isSpectator) return; // spectators cannot send

    await prisma.message.create({
      data: {
        content: data.message,
        senderId: data.userId,
        roomId: data.eventId,
        anonymous: true,
      },
    });
    io.to(data.eventId).emit('newMessage', { content: data.message, sender: 'ANONYMOUS USER', createdAt: new Date().toISOString() });
  });

  socket.on('leaveRoom', ({ room }) => {
    socket.leave(room);
  });

  // Moderation: delete message
  socket.on('deleteMessage', async ({ messageId, roomId, moderator }) => {
    await prisma.message.delete({ where: { id: messageId } });
    await prisma.moderationLog.create({ data: { action: 'delete', moderator, targetId: messageId } });
    io.to(roomId).emit('deleteMessage', { messageId });
  });

  // End Anonymous Night
  socket.on('endAnonymousNight', async ({ eventId, moderator }) => {
    await prisma.anonymousNight.update({ where: { id: eventId }, data: { status: 'ended' } });
    await prisma.moderationLog.create({ data: { action: 'end_event', moderator, targetId: eventId } });
    io.to(eventId).emit('eventEnded');
  });

  // Notifications
  socket.on('notification', (data) => {
    io.emit('notification', data);
  });
});

export default io;
