'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import SocialFeed from '@/components/shared/SocialFeed';
import ChatRoom from '@/components/shared/ChatRoom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface Props {
  user: {
    id: string;
    department: string;
    role: string;
  };
}

export default function SocialMode({ user }: Props) {
  const [activeRoom, setActiveRoom] = useState<string | null>(null);

  const handleCreateAnonymousNight = async () => {
    if (user.role !== 'COURSEREP' && user.role !== 'FACULTYHEAD' && user.role !== 'DEVELOPER') {
      return;
    }

    try {
      const response = await fetch('/api/social/rooms/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Anonymous Night Session',
          department: user.department,
          isAnonymous: true,
          duration: 2 * 60 * 60 * 1000, // 2 hours in milliseconds
        }),
      });

      if (!response.ok) throw new Error('Failed to create anonymous session');

      const room = await response.json();
      setActiveRoom(room.id);
    } catch (error) {
      console.error('Create anonymous night error:', error);
    }
  };

  return (
    <div className="container mx-auto p-4">
      <Tabs defaultValue="feed" className="w-full">
        <TabsList>
          <TabsTrigger value="feed">Social Feed</TabsTrigger>
          <TabsTrigger value="chat">Chat Rooms</TabsTrigger>
          <TabsTrigger value="anonymous">Anonymous Nights</TabsTrigger>
        </TabsList>

        <TabsContent value="feed">
          <SocialFeed />
        </TabsContent>

        <TabsContent value="chat">
          <div className="grid gap-6">
            {activeRoom && (
              <ChatRoom
                roomId={activeRoom}
                isAnonymous={false}
                currentUserId={user.id}
                department={user.department}
              />
            )}
          </div>
        </TabsContent>

        <TabsContent value="anonymous">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Anonymous Night Sessions</CardTitle>
                {(user.role === 'COURSEREP' || user.role === 'FACULTYHEAD' || user.role === 'DEVELOPER') && (
                  <Button onClick={handleCreateAnonymousNight}>
                    Create New Session
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {activeRoom && (
                <ChatRoom
                  roomId={activeRoom}
                  isAnonymous={true}
                  currentUserId={user.id}
                  department={user.department}
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}