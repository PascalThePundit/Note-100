'use client';

import { useState, useEffect, useRef } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { io } from 'socket.io-client';

const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3001');

export default function SocialPage({ user, event }) {
  const [tab, setTab] = useState('feed');
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [spectator, setSpectator] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (tab === 'anonymous' && event) {
      socket.emit('joinRoom', { room: event.id, userId: user.id, department: user.department });
      socket.on('message', (msg) => setMessages((prev) => [...prev, msg]));
      socket.on('eventEnded', () => alert('Anonymous Night has ended.'));
      return () => {
        socket.off('message');
        socket.off('eventEnded');
      };
    }
  }, [tab, event, user.id, user.department]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (event && user.department !== event.department) setSpectator(true);
    else setSpectator(false);
  }, [event, user.department]);

  const handleSend = () => {
    if (!input.trim()) return;
    if (tab === 'anonymous' && event && !spectator) {
      socket.emit('sendMessage', {
        eventId: event.id,
        userId: user.id,
        content: input,
        room: event.id,
      });
    }
    setInput('');
  };

  return (
    <div className="container mx-auto p-4">
      <Tabs defaultValue="feed" value={tab} onValueChange={setTab} className="w-full">
        <TabsList>
          <TabsTrigger value="feed">Study Feed</TabsTrigger>
          <TabsTrigger value="anonymous">Anonymous Night</TabsTrigger>
        </TabsList>
        <TabsContent value="feed">
          {/* Study Feed posts UI here */}
          <Card>
            <CardHeader>
              <CardTitle>Study Feed</CardTitle>
            </CardHeader>
            <CardContent>
              {/* ...existing code for posts/comments... */}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="anonymous">
          <Card>
            <CardHeader>
              <CardTitle>Anonymous Night</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-96 overflow-y-auto border rounded p-4 mb-4">
                {messages.map((msg, idx) => (
                  <div key={idx} className="mb-2">
                    <span className="font-bold">{msg.author}</span>: {msg.content}
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={spectator ? 'Spectators cannot post' : 'Type your message...'}
                disabled={spectator}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              />
              <Button onClick={handleSend} disabled={spectator || !input.trim()} className="mt-2">
                Send
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
