'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { io, Socket } from 'socket.io-client';
import { motion, AnimatePresence } from 'framer-motion';
import { Send } from 'lucide-react';

interface Message {
  id: string;
  content: string;
  senderId?: string;
  senderName: string;
  isAnonymous: boolean;
  createdAt: string;
}

interface ChatRoomProps {
  roomId: string;
  isAnonymous: boolean;
  currentUserId: string;
  department: string;
}

export default function ChatRoom({ roomId, isAnonymous, currentUserId, department }: ChatRoomProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [socket, setSocket] = useState<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initialize socket connection
    const socketIo = io('/api/chat', {
      path: '/api/chat/socket',
      query: {
        roomId,
        userId: currentUserId,
        department
      }
    });

    setSocket(socketIo);

    // Load existing messages
    fetch(`/api/chat/${roomId}/messages`)
      .then(res => res.json())
      .then(data => setMessages(data));

    return () => {
      socketIo.disconnect();
    };
  }, [roomId, currentUserId, department]);

  useEffect(() => {
    if (!socket) return;

    // Listen for new messages
    socket.on('message', (message: Message) => {
      setMessages(prev => [...prev, message]);
    });

    return () => {
      socket.off('message');
    };
  }, [socket]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!newMessage.trim() || !socket) return;

    try {
      socket.emit('message', {
        content: newMessage,
        roomId,
        isAnonymous
      });

      setNewMessage('');
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  return (
    <Card className="h-[600px] flex flex-col">
      <CardHeader>
        <CardTitle>
          {isAnonymous ? 'Anonymous Chat' : 'Chat Room'}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col">
        <ScrollArea className="flex-1 pr-4">
          <AnimatePresence>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`flex ${
                  message.senderId === currentUserId ? 'justify-end' : 'justify-start'
                } mb-4`}
              >
                <div
                  className={`max-w-[80%] rounded-lg p-3 ${
                    message.senderId === currentUserId
                      ? 'bg-black text-white'
                      : 'bg-gray-100'
                  }`}
                >
                  {!isAnonymous && (
                    <p className="text-xs opacity-70 mb-1">
                      {message.senderName}
                    </p>
                  )}
                  <p>{message.content}</p>
                  <p className="text-xs opacity-50 mt-1">
                    {new Date(message.createdAt).toLocaleTimeString()}
                  </p>
                </div>
              </motion.div>
            ))}
            <div ref={messagesEndRef} />
          </AnimatePresence>
        </ScrollArea>
        <div className="flex gap-2 mt-4">
          <Input
            placeholder="Type a message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          />
          <Button onClick={handleSend} disabled={!newMessage.trim()}>
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}