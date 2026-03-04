'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { User, Smartphone, CreditCard, Settings, CheckCircle, AlertCircle } from 'lucide-react'
import { motion } from 'framer-motion'
import { useAuth } from '@/hooks/useAuth'

interface UserProfile {
  id: string
  name: string
  email: string
  role: string
  department: string
  faculty: string
  subscriptionType: string
  subscriptionEnd: string | null
  aiCredits: number
  deviceId: string | null
  deviceLocked: boolean
}

interface Device {
  id: string
  name: string
  lastActive: string
}

export default function ProfilePage() {
  const { user, isAuthenticated } = useAuth()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [devices, setDevices] = useState<Device[]>([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [updateStatus, setUpdateStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState('')

  const [editForm, setEditForm] = useState({
    name: '',
    department: '',
    faculty: ''
  })

  useEffect(() => {
    if (isAuthenticated) {
      fetchProfile()
      fetchDevices()
    }
  }, [isAuthenticated])

  const fetchProfile = async () => {
    try {
      const response = await fetch('/api/auth/profile')
      if (response.ok) {
        const data = await response.json()
        setProfile(data.profile)
        setEditForm({
          name: data.profile.name || '',
          department: data.profile.department || '',
          faculty: data.profile.faculty || ''
        })
      }
    } catch (error) {
      console.error('Failed to fetch profile:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchDevices = async () => {
    try {
      const response = await fetch('/api/auth/devices')
      if (response.ok) {
        const data = await response.json()
        setDevices(data.devices)
      }
    } catch (error) {
      console.error('Failed to fetch devices:', error)
    }
  }

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setUpdating(true)
    setUpdateStatus('idle')
    setErrorMessage('')

    try {
      const response = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm)
      })

      if (response.ok) {
        setUpdateStatus('success')
        fetchProfile() // Refresh profile data
      } else {
        const error = await response.json()
        setErrorMessage(error.error || 'Update failed')
        setUpdateStatus('error')
      }
    } catch (error) {
      setErrorMessage('Network error occurred')
      setUpdateStatus('error')
    } finally {
      setUpdating(false)
    }
  }

  const handleRevokeDevice = async (deviceId: string) => {
    try {
      const response = await fetch('/api/auth/devices/revoke', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deviceId })
      })

      if (response.ok) {
        fetchDevices()
      }
    } catch (error) {
      console.error('Failed to revoke device:', error)
    }
  }

  const handleRevokeAllDevices = async () => {
    try {
      const response = await fetch('/api/auth/devices/revoke-all', {
        method: 'POST'
      })

      if (response.ok) {
        fetchDevices()
      }
    } catch (error) {
      console.error('Failed to revoke all devices:', error)
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto p-4">
        <Card>
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-semibold mb-2">Authentication Required</h2>
            <p className="text-gray-600">Please sign in to view your profile.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="container mx-auto p-4">
        <Card className="animate-pulse">
          <CardContent className="p-6">
            <div className="h-6 bg-gray-200 rounded mb-4"></div>
            <div className="h-4 bg-gray-200 rounded mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-4 max-w-4xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-3xl font-bold mb-2">Profile Settings</h1>
        <p className="text-gray-600">Manage your account and preferences</p>
      </motion.div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="profile" className="flex items-center gap-2">
            <User className="w-4 h-4" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="devices" className="flex items-center gap-2">
            <Smartphone className="w-4 h-4" />
            Devices
          </TabsTrigger>
          <TabsTrigger value="subscription" className="flex items-center gap-2">
            <CreditCard className="w-4 h-4" />
            Subscription
          </TabsTrigger>
          <TabsTrigger value="settings" className="flex items-center gap-2">
            <Settings className="w-4 h-4" />
            Settings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Personal Information</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleUpdateProfile} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name</Label>
                      <Input
                        id="name"
                        value={editForm.name}
                        onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="Enter your full name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        value={profile?.email || ''}
                        disabled
                        className="bg-gray-50"
                      />
                      <p className="text-xs text-gray-500">Email cannot be changed</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="faculty">Faculty</Label>
                      <Select
                        value={editForm.faculty}
                        onValueChange={(value) => setEditForm(prev => ({ ...prev, faculty: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select faculty" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Science">Science</SelectItem>
                          <SelectItem value="Engineering">Engineering</SelectItem>
                          <SelectItem value="Arts">Arts</SelectItem>
                          <SelectItem value="Social Sciences">Social Sciences</SelectItem>
                          <SelectItem value="Medicine">Medicine</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="department">Department</Label>
                      <Input
                        id="department"
                        value={editForm.department}
                        onChange={(e) => setEditForm(prev => ({ ...prev, department: e.target.value }))}
                        placeholder="Enter your department"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <Badge variant="secondary">{profile?.role}</Badge>
                    <span className="text-sm text-gray-600">Role</span>
                  </div>

                  {updateStatus === 'success' && (
                    <Alert className="border-green-200 bg-green-50">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <AlertDescription className="text-green-800">
                        Profile updated successfully!
                      </AlertDescription>
                    </Alert>
                  )}

                  {updateStatus === 'error' && (
                    <Alert className="border-red-200 bg-red-50">
                      <AlertCircle className="h-4 w-4 text-red-600" />
                      <AlertDescription className="text-red-800">
                        {errorMessage}
                      </AlertDescription>
                    </Alert>
                  )}

                  <Button type="submit" disabled={updating}>
                    {updating ? 'Updating...' : 'Update Profile'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="devices">
          <Card>
            <CardHeader>
              <CardTitle>Device Management</CardTitle>
              <p className="text-sm text-gray-600">
                Manage devices that have access to your account
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {devices.map((device) => (
                  <div key={device.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">{device.name}</p>
                      <p className="text-sm text-gray-600">
                        Last active: {new Date(device.lastActive).toLocaleString()}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleRevokeDevice(device.id)}
                    >
                      Revoke Access
                    </Button>
                  </div>
                ))}

                {devices.length > 1 && (
                  <div className="pt-4 border-t">
                    <Button
                      variant="destructive"
                      onClick={handleRevokeAllDevices}
                    >
                      Revoke All Other Devices
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="subscription">
          <Card>
            <CardHeader>
              <CardTitle>Subscription Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Current Plan:</span>
                  <Badge variant={profile?.subscriptionType === 'PRIME' ? 'default' : 'secondary'}>
                    {profile?.subscriptionType || 'STANDARD'}
                  </Badge>
                </div>

                {profile?.subscriptionEnd && (
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Expires:</span>
                    <span>{new Date(profile.subscriptionEnd).toLocaleDateString()}</span>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <span className="font-medium">AI Credits:</span>
                  <span>{profile?.aiCredits || 0}</span>
                </div>

                <Button className="w-full">
                  Manage Subscription
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle>Account Settings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Device Lock</p>
                    <p className="text-sm text-gray-600">
                      Require device verification for login
                    </p>
                  </div>
                  <Badge variant={profile?.deviceLocked ? 'default' : 'secondary'}>
                    {profile?.deviceLocked ? 'Enabled' : 'Disabled'}
                  </Badge>
                </div>

                <Button variant="outline" className="w-full">
                  Change Password
                </Button>

                <Button variant="destructive" className="w-full">
                  Delete Account
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}