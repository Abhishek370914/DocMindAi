import { useState, useCallback, useEffect } from 'react';
import { documentsAPI } from '../api/client';
import toast from 'react-hot-toast';

export interface Document {
  id: string;
  filename: string;
  file_type: string;
  chunk_count: number;
  file_size: number;
  upload_time: string;
}

export function useDocuments() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [uploading, setUploading] = useState(false);

  const fetchDocuments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await documentsAPI.list();
      setDocuments(res.data);
    } catch (err: any) {
      console.error('Failed to fetch documents', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const uploadDocument = useCallback(async (file: File): Promise<Document | null> => {
    setUploading(true);
    setUploadProgress(0);

    const toastId = toast.loading(`Uploading ${file.name}...`);

    try {
      const res = await documentsAPI.upload(file, (pct) => {
        setUploadProgress(pct);
      });

      const newDoc: Document = {
        id: res.data.id,
        filename: res.data.filename,
        file_type: res.data.file_type,
        chunk_count: res.data.chunk_count,
        file_size: res.data.file_size,
        upload_time: res.data.upload_time,
      };

      setDocuments((prev) => [newDoc, ...prev]);
      toast.success(`✅ "${file.name}" indexed with ${res.data.chunk_count} chunks`, {
        id: toastId,
        duration: 5000,
      });

      return newDoc;
    } catch (err: any) {
      const detail = err.response?.data?.detail || err.message || 'Upload failed';
      toast.error(`❌ ${detail}`, { id: toastId, duration: 6000 });
      return null;
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  }, []);

  const deleteDocument = useCallback(async (id: string, filename: string) => {
    try {
      await documentsAPI.delete(id);
      setDocuments((prev) => prev.filter((d) => d.id !== id));
      toast.success(`Deleted "${filename}"`);
    } catch (err: any) {
      toast.error('Failed to delete document');
    }
  }, []);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  return {
    documents,
    loading,
    uploading,
    uploadProgress,
    uploadDocument,
    deleteDocument,
    refetch: fetchDocuments,
  };
}
