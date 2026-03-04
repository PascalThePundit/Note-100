'use client';


import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface VohoMessage {
  role: 'user' | 'ai';
  content: string;
}

interface VohoUser {
  id: string;
  subscription?: string;
}

export default function VohoPage({ user }: { user: VohoUser }) {
  const [messages, setMessages] = useState<VohoMessage[]>([]);
  const [input, setInput] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const res = await fetch('/api/voho', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: input, userId: user.id }),
    });
    const data = await res.json();
  setMessages((prev) => [...prev, { role: 'user' as const, content: input }, { role: 'ai' as const, content: data.reply }].slice(-10));
    setInput('');
  };

  const handleAnalyze = async () => {
    setAnalyzing(true);
    const res = await fetch('/api/voho', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'analyze', userId: user.id, course: 'YourCourseCode' }),
    });
    const data = await res.json();
  setMessages((prev) => [...prev, { role: 'ai' as const, content: data.reply }].slice(-10));
    setAnalyzing(false);
  };

  const handleClear = () => setMessages([]);

  return (
    <div className="container mx-auto p-4">
      <Card>
        <CardHeader>
          <CardTitle>Voho AI Assistant</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-96 overflow-y-auto border rounded p-4 mb-4">
            {messages.map((msg, idx) => (
              <div key={idx} className={`mb-2 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                <span className={`inline-block px-2 py-1 rounded ${msg.role === 'user' ? 'bg-black text-white' : 'bg-gray-200'}`}>{msg.content}</span>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Voho anything..."
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          />
          <div className="flex gap-2 mt-2">
            <Button onClick={handleSend} disabled={!input.trim()}>Send</Button>
            <Button onClick={handleAnalyze} disabled={analyzing}>Analyze Past Questions</Button>
            <Button onClick={handleClear}>Clear Chat</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
