'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Laptop, Smartphone, Clock, XCircle } from 'lucide-react';

interface Device {
  id: string;
  deviceInfo: string;
  lastActivity: string;
  isCurrentDevice: boolean;
}

export default function DeviceManager() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [revoking, setRevoking] = useState<string | null>(null);

  useEffect(() => {
    fetchDevices();
  }, []);

  const fetchDevices = async () => {
    try {
      const response = await fetch('/api/auth/devices');
      if (!response.ok) throw new Error('Failed to fetch devices');
      const data = await response.json();
      setDevices(data.devices);
    } catch (error) {
      console.error('Failed to fetch devices:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRevoke = async (deviceId: string) => {
    setRevoking(deviceId);
    try {
      const response = await fetch('/api/auth/devices/revoke', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deviceId }),
      });

      if (!response.ok) throw new Error('Failed to revoke access');
      await fetchDevices();
    } catch (error) {
      console.error('Failed to revoke access:', error);
    } finally {
      setRevoking(null);
    }
  };

  const handleRevokeAll = async () => {
    try {
      const response = await fetch('/api/auth/devices/revoke-all', {
        method: 'POST',
      });

      if (!response.ok) throw new Error('Failed to revoke all sessions');
      
      // Redirect to login after revoking all sessions
      window.location.href = '/login';
    } catch (error) {
      console.error('Failed to revoke all sessions:', error);
    }
  };

  const getDeviceIcon = (deviceInfo: string) => {
    return deviceInfo.toLowerCase().includes('mobile') ? (
      <Smartphone className="h-5 w-5" />
    ) : (
      <Laptop className="h-5 w-5" />
    );
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Device Manager</CardTitle>
        <Button
          variant="destructive"
          onClick={handleRevokeAll}
          className="bg-red-600 hover:bg-red-700"
        >
          Revoke All Access
        </Button>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex justify-center p-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black" />
          </div>
        ) : (
          <div className="space-y-4">
            {devices.map((device) => (
              <div
                key={device.id}
                className="flex items-center justify-between p-4 border rounded-lg"
              >
                <div className="flex items-center gap-4">
                  {getDeviceIcon(device.deviceInfo)}
                  <div>
                    <p className="font-medium">
                      {device.isCurrentDevice ? 'Current Device' : 'Other Device'}
                      {device.isCurrentDevice && (
                        <span className="ml-2 text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                          Active
                        </span>
                      )}
                    </p>
                    <p className="text-sm text-gray-500">{device.deviceInfo}</p>
                    <div className="flex items-center gap-1 text-xs text-gray-400 mt-1">
                      <Clock className="h-3 w-3" />
                      <span>Last activity: {new Date(device.lastActivity).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
                {!device.isCurrentDevice && (
                  <Button
                    variant="ghost"
                    onClick={() => handleRevoke(device.id)}
                    disabled={revoking === device.id}
                  >
                    {revoking === device.id ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-600" />
                    )}
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}