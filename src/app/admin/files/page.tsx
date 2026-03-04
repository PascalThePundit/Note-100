'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { CheckCircle, XCircle, Trash2, Download, Eye } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface FileItem {
  id: string;
  type: 'note' | 'past-question';
  title: string;
  courseCode: string;
  faculty: string;
  department: string;
  fileUrl: string;
  fileSize: number;
  fileType: string;
  originalName: string;
  approved: boolean;
  uploader: {
    name: string;
    email: string;
    department?: string;
    faculty?: string;
  };
  createdAt: string;
}

export default function AdminFilesPage() {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({
    type: 'all',
    status: 'pending',
    page: 1,
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchFiles();
  }, [filter]);

  const fetchFiles = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        userId: 'admin-user-id', // This should come from auth context
        type: filter.type,
        status: filter.status,
        page: filter.page.toString(),
        limit: '20',
      });

      const response = await fetch(`/api/admin/files?${params}`);
      const data = await response.json();

      if (data.success) {
        setFiles(data.files);
      } else {
        toast({
          title: 'Error',
          description: data.error,
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch files',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleModerate = async (fileId: string, fileType: string, action: 'approve' | 'reject') => {
    try {
      const response = await fetch('/api/admin/files', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'admin-user-id', // This should come from auth context
          fileId,
          fileType,
          action,
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast({
          title: 'Success',
          description: `File ${action}d successfully`,
        });
        fetchFiles(); // Refresh the list
      } else {
        toast({
          title: 'Error',
          description: data.error,
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Moderation failed',
        variant: 'destructive',
      });
    }
  };

  const handleDelete = async (fileId: string, fileType: string) => {
    if (!confirm('Are you sure you want to delete this file?')) return;

    try {
      const params = new URLSearchParams({
        userId: 'admin-user-id', // This should come from auth context
        fileId,
        fileType,
      });

      const response = await fetch(`/api/admin/files?${params}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (data.success) {
        toast({
          title: 'Success',
          description: 'File deleted successfully',
        });
        fetchFiles(); // Refresh the list
      } else {
        toast({
          title: 'Error',
          description: data.error,
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Deletion failed',
        variant: 'destructive',
      });
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">File Management</h1>
        <p className="text-muted-foreground">Moderate and manage uploaded files</p>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent className="flex gap-4">
          <Select value={filter.type} onValueChange={(value) => setFilter({...filter, type: value})}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="File Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Files</SelectItem>
              <SelectItem value="note">Notes</SelectItem>
              <SelectItem value="past-question">Past Questions</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filter.status} onValueChange={(value) => setFilter({...filter, status: value})}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Files Table */}
      <Card>
        <CardHeader>
          <CardTitle>Files ({files.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">Loading...</div>
          ) : files.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No files found</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Course</TableHead>
                  <TableHead>Uploader</TableHead>
                  <TableHead>Size</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {files.map((file) => (
                  <TableRow key={file.id}>
                    <TableCell>
                      <Badge variant={file.type === 'note' ? 'default' : 'secondary'}>
                        {file.type === 'note' ? 'Note' : 'Past Question'}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium">{file.title}</TableCell>
                    <TableCell>{file.courseCode}</TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{file.uploader.name}</div>
                        <div className="text-sm text-muted-foreground">{file.uploader.email}</div>
                      </div>
                    </TableCell>
                    <TableCell>{formatFileSize(file.fileSize)}</TableCell>
                    <TableCell>
                      <Badge variant={file.approved ? 'default' : 'destructive'}>
                        {file.approved ? 'Approved' : 'Pending'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        {!file.approved && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleModerate(file.id, file.type, 'approve')}
                            >
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleModerate(file.id, file.type, 'reject')}
                            >
                              <XCircle className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => window.open(file.fileUrl, '_blank')}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDelete(file.id, file.type)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}