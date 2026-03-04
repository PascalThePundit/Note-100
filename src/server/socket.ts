import { Server } from 'socket.io';
import { NextApiResponse } from 'next';
import { Server as NetServer } from 'http';
import prisma from '@/lib/prisma';

export const config = {
  api: {
    bodyParser: false,
  },
};

interface Message {
  content: string;
  roomId: string;
  isAnonymous: boolean;
}

export default async function SocketHandler(req: any, res: NextApiResponse) {
  if (!res.socket.server.io) {
    const httpServer: NetServer = res.socket.server as any;
    const io = new Server(httpServer, {
      path: '/api/chat/socket',
      addTrailingSlash: false,
    });

    io.on('connection', (socket) => {
      const { roomId, userId, department } = socket.handshake.query;

      if (!roomId || !userId || !department) {
        socket.disconnect();
        return;
      }

      // Join the room
      socket.join(roomId as string);

      socket.on('message', async (message: Message) => {
        try {
          // Verify user's department access
          const room = await prisma.chatRoom.findUnique({
            where: { id: message.roomId },
            include: { participants: true },
          });

          if (!room) return;
          if (room.department !== department) return;

          // Create message in database
          const newMessage = await prisma.message.create({
            data: {
              content: message.content,
              senderId: message.isAnonymous ? null : userId as string,
              chatRoomId: message.roomId,
              isAnonymous: message.isAnonymous,
            },
            include: {
              sender: {
                select: {
                  name: true,
                },
              },
            },
          });

          // Broadcast to room
          io.to(message.roomId).emit('message', {
            id: newMessage.id,
            content: newMessage.content,
            senderId: message.isAnonymous ? null : newMessage.senderId,
            senderName: message.isAnonymous ? 'Anonymous User' : newMessage.sender?.name,
            isAnonymous: newMessage.isAnonymous,
            createdAt: newMessage.createdAt,
          });
        } catch (error) {
          console.error('Socket message error:', error);
        }
      });

      socket.on('disconnect', () => {
        socket.leave(roomId as string);
      });
    });

    res.socket.server.io = io;
  }

  res.end();
}