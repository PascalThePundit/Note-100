'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Logo } from "@/components/ui/Logo"
import { DbORM } from '@/SarahDB-Client/db'
import { SDBEIsFound } from '@/SarahDB-Client/SarahDB-Extenstion'
import VohoChat from '@/components/shared/VohoChat'
import VohoPredictions from '@/components/shared/VohoPredictions'

interface Note {
  id: string
  name: string
  content: string
  timestamp: string
  datestamp: string
  lecturer: string
  is_premium: string
  textbook: string
  manual: string
  courseCode: string
}

interface User {
  id: string
  email: string
  name: string
  is_premium_account: string
}

export default function Dashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [notes, setNotes] = useState<Note[]>([])
  const [user, setUser] = useState<User | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [newNote, setNewNote] = useState({
    name: '',
    content: '',
    lecturer: '',
    is_premium: 'No'
  })
  const dbORM = new DbORM()

  useEffect(() => {
    if (status === 'loading') return

    if (!session) {
      router.push('/onboarding/login')
      return
    }

    const fetchData = async () => {
      const allNotes = await dbORM.getAll('Notes') as Record<string, Note>
      setNotes(Object.values(allNotes))

      // Set user from session
      setUser({
        id: session.user.id,
        email: session.user.email || '',
        name: session.user.name || '',
        is_premium_account: session.user.subscriptionType === 'PRIME' ? 'True' : 'False'
      })
      setIsAdmin(session.user.role === 'DEVELOPER' || session.user.email === 'admin@note100.com')
    }

    fetchData()
  }, [session, status, router])

  const handlePayment = () => {
    router.push('/premium')
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setNewNote(prev => ({ ...prev, [name]: value }))
  }

  const handleSwitchChange = (checked: boolean) => {
    setNewNote(prev => ({ ...prev, is_premium: checked ? 'Yes' : 'No' }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const timestamp = new Date().toLocaleTimeString()
    const datestamp = new Date().toISOString().split('T')[0]
    const noteData = {
      ...newNote,
      timestamp,
      datestamp,
      textbook: 'Nil',
      manual: 'Nil'
    }
    await dbORM.addEntry('Notes', noteData)
    const updatedNotes = await dbORM.getAll('Notes') as Record<string, Note>
    setNotes(Object.values(updatedNotes))
    setNewNote({ name: '', content: '', lecturer: '', is_premium: 'No' })
  }

  const [mode, setMode] = useState<'study' | 'social'>('study');

  return (
    <div className="container mx-auto p-4">
      <header className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <Logo />
          <h1 className="text-2xl font-bold">Welcome to Note100, {user?.name}</h1>
          <div className="flex bg-gray-100 rounded-full p-1">
            <button
              className={`px-4 py-2 rounded-full transition-colors ${
                mode === 'study'
                  ? 'bg-black text-white'
                  : 'text-gray-600 hover:text-black'
              }`}
              onClick={() => setMode('study')}
            >
              Study Mode
            </button>
            <button
              className={`px-4 py-2 rounded-full transition-colors ${
                mode === 'social'
                  ? 'bg-black text-white'
                  : 'text-gray-600 hover:text-black'
              }`}
              onClick={() => setMode('social')}
            >
              Social Mode
            </button>
          </div>
        </div>
        {user?.is_premium_account !== 'True' && (
          <Button onClick={handlePayment}>Upgrade to Premium</Button>
        )}
      </header>

      {mode === 'study' ? (
        <Tabs defaultValue="all" className="w-full">
          <TabsList>
            <TabsTrigger value="all">All Notes</TabsTrigger>
            <TabsTrigger value="premium">Premium Notes</TabsTrigger>
            <TabsTrigger value="predictions">AI Predictions</TabsTrigger>
          </TabsList>
        <TabsContent value="all">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {notes.map((note) => (
              <Card key={note.id} className={note.is_premium === 'Yes' && user?.is_premium_account !== 'True' ? 'opacity-50' : ''}>
                <CardHeader>
                  <CardTitle>{note.name}</CardTitle>
                  <CardDescription>{note.lecturer}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p>{note.is_premium === 'Yes' && user?.is_premium_account !== 'True' ? 'Premium Content' : note.content}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
        <TabsContent value="premium">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {notes.filter(note => note.is_premium === 'Yes').map((note) => (
              <Card key={note.id} className={user?.is_premium_account !== 'True' ? 'opacity-50' : ''}>
                <CardHeader>
                  <CardTitle>{note.name}</CardTitle>
                  <CardDescription>{note.lecturer}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p>{user?.is_premium_account === 'True' ? note.content : 'Premium Content'}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
        <TabsContent value="predictions">
          {user?.is_premium_account === 'True' ? (
            <div className="grid gap-6">
              {notes.map((note) => (
                <VohoPredictions key={note.id} courseCode={note.courseCode} />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-6 text-center">
                <h3 className="text-xl font-semibold mb-2">Upgrade to Prime</h3>
                <p className="text-gray-600 mb-4">
                  Get access to AI-powered exam predictions and more with Note 100 Prime.
                </p>
                <Button onClick={handlePayment}>Upgrade Now</Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
      ) : (
        <SocialMode 
          user={{
            id: user?.id ?? '',
            department: user?.department ?? '',
            role: user?.role ?? 'STUDENT',
          }}
        />
      )}

      {mode === 'study' && user?.is_premium_account === 'True' && <VohoChat />}
      
      {isAdmin && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Admin: Add New Note</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input 
                placeholder="Note Title" 
                name="name" 
                value={newNote.name} 
                onChange={handleInputChange} 
                required 
              />
              <Input 
                placeholder="Lecturer" 
                name="lecturer" 
                value={newNote.lecturer} 
                onChange={handleInputChange} 
                required 
              />
              <Textarea 
                placeholder="Note Content" 
                name="content" 
                value={newNote.content} 
                onChange={handleInputChange} 
                required 
              />
              <div className="flex items-center space-x-2">
                <Switch 
                  id="premium-mode" 
                  checked={newNote.is_premium === 'Yes'}
                  onCheckedChange={handleSwitchChange}
                />
                <Label htmlFor="premium-mode">Premium Note</Label>
              </div>
              <Button type="submit">Add Note</Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  )
}