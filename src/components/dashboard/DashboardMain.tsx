'use client';

import { useState } from 'react';
import AdminPanel from '@/components/dashboard/AdminPanel';
import FacultyPanel from '@/components/dashboard/FacultyPanel';
import CourseRepPanel from '@/components/dashboard/CourseRepPanel';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function DashboardMain({ user }) {
  const [tab, setTab] = useState('dashboard');

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-900 text-white flex flex-col">
        <div className="p-6 text-2xl font-bold">Note100 Admin</div>
        <nav className="flex-1">
          <ul className="space-y-2">
            <li><button className={tab==='dashboard' ? 'font-bold' : ''} onClick={()=>setTab('dashboard')}>Dashboard</button></li>
            <li><button className={tab==='users' ? 'font-bold' : ''} onClick={()=>setTab('users')}>Users</button></li>
            <li><button className={tab==='notes' ? 'font-bold' : ''} onClick={()=>setTab('notes')}>Notes</button></li>
            <li><button className={tab==='messages' ? 'font-bold' : ''} onClick={()=>setTab('messages')}>Messages</button></li>
            <li><button className={tab==='payments' ? 'font-bold' : ''} onClick={()=>setTab('payments')}>Payments</button></li>
            <li><button className={tab==='settings' ? 'font-bold' : ''} onClick={()=>setTab('settings')}>Settings</button></li>
          </ul>
        </nav>
      </aside>
      {/* Main Content */}
      <main className="flex-1 p-8 bg-gray-50">
        {user.role === 'admin' && <AdminPanel tab={tab} user={user} />}
        {user.role === 'faculty_head' && <FacultyPanel tab={tab} user={user} />}
        {user.role === 'course_rep' && <CourseRepPanel tab={tab} user={user} />}
        {user.role === 'student' && (
          <Card>
            <CardHeader>
              <CardTitle>Unauthorized</CardTitle>
            </CardHeader>
            <CardContent>
              You do not have access to this dashboard.
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
