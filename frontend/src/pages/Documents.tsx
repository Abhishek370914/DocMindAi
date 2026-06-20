import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  CloudUpload,
  FileText,
  Trash2,
  Brain,
  ArrowLeft,
  File,
  CheckCircle,
} from 'lucide-react';
import { useDocuments } from '../hooks/useDocuments';
import { Toaster } from 'react-hot-toast';

// Simple dropzone using native HTML (no react-dropzone needed)
function UploadZone({
  onDrop,
  uploading,
  progress,
}: {
  onDrop: (files: File[]) => void;
  uploading: boolean;
  progress: number;
}) {
  const [dragging, setDragging] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(true);
  };
  const handleDragLeave = () => setDragging(false);
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const files = Array.from(e.dataTransfer.files);
    onDrop(files);
  };
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      onDrop(Array.from(e.target.files));
      e.target.value = '';
    }
  };

  return (
    <motion.div
      className="relative"
      animate={dragging ? { scale: 1.02 } : { scale: 1 }}
      transition={{ duration: 0.15 }}
    >
      <input
        type="file"
        id="file-upload"
        accept=".pdf,.docx"
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
        onChange={handleChange}
        disabled={uploading}
        multiple
      />
      <div
        className={`relative border-2 border-dashed rounded-3xl p-16 text-center transition-all duration-300 ${
          dragging ? 'upload-active' : ''
        }`}
        style={{
          borderColor: dragging ? '#534AB7' : 'rgba(83,74,183,0.3)',
          background: dragging
            ? 'rgba(83,74,183,0.05)'
            : 'rgba(22,22,31,0.5)',
        }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <motion.div
          className="flex flex-col items-center gap-4"
          animate={dragging ? { y: -4 } : { y: 0 }}
        >
          <motion.div
            className="w-20 h-20 rounded-2xl flex items-center justify-center"
            style={{ background: 'rgba(83,74,183,0.12)' }}
            animate={
              uploading
                ? { scale: [1, 1.05, 1], opacity: [1, 0.7, 1] }
                : dragging
                ? { scale: 1.1 }
                : { scale: 1 }
            }
            transition={uploading ? { duration: 1.5, repeat: Infinity } : { duration: 0.15 }}
          >
            <CloudUpload
              className="w-10 h-10"
              style={{ color: '#534AB7' }}
            />
          </motion.div>

          {uploading ? (
            <div className="w-full max-w-xs">
              <p className="text-sm font-semibold mb-3 text-[#F0F0FF]">
                Indexing document…
              </p>
              <div
                className="h-2 rounded-full overflow-hidden"
                style={{ background: '#1e1e2e' }}
              >
                <motion.div
                  className="h-full rounded-full progress-bar"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress || 10}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
              <p className="text-xs text-[#4A4A6A] mt-2">{progress}% uploaded</p>
            </div>
          ) : (
            <>
              <div>
                <p className="text-lg font-bold text-[#F0F0FF]">
                  {dragging ? 'Drop files here!' : 'Drag & drop your files'}
                </p>
                <p className="text-sm text-[#8B8BA7] mt-1">
                  or{' '}
                  <label
                    htmlFor="file-upload"
                    className="cursor-pointer underline decoration-dotted"
                    style={{ color: '#7B6FD4' }}
                  >
                    click to browse
                  </label>
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className="px-3 py-1 rounded-full text-xs font-semibold"
                  style={{
                    background: 'rgba(83,74,183,0.1)',
                    color: '#7B6FD4',
                    border: '1px solid rgba(83,74,183,0.2)',
                  }}
                >
                  PDF
                </span>
                <span
                  className="px-3 py-1 rounded-full text-xs font-semibold"
                  style={{
                    background: 'rgba(29,158,117,0.1)',
                    color: '#1D9E75',
                    border: '1px solid rgba(29,158,117,0.2)',
                  }}
                >
                  DOCX
                </span>
                <span className="text-xs text-[#4A4A6A]">Max 50MB</span>
              </div>
            </>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function Documents() {
  const { documents, loading, uploading, uploadProgress, uploadDocument, deleteDocument } =
    useDocuments();

  const handleDrop = async (files: File[]) => {
    for (const file of files) {
      await uploadDocument(file);
    }
  };

  return (
    <div className="min-h-screen" style={{ background: '#0a0a0f' }}>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#16161f',
            color: '#F0F0FF',
            border: '1px solid #1e1e2e',
          },
        }}
      />

      {/* Top bar */}
      <div
        className="sticky top-0 z-40 px-6 py-4 border-b flex items-center gap-4"
        style={{
          background: 'rgba(10,10,15,0.9)',
          backdropFilter: 'blur(20px)',
          borderColor: '#1e1e2e',
        }}
      >
        <Link to="/dashboard">
          <motion.button
            className="flex items-center gap-2 text-sm text-[#8B8BA7] hover:text-white transition-colors"
            whileHover={{ x: -3 }}
          >
            <ArrowLeft size={16} />
            Dashboard
          </motion.button>
        </Link>
        <div className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-[#534AB7]" />
          <span className="font-bold">Documents</span>
        </div>
        <div className="ml-auto">
          <span
            className="px-3 py-1 rounded-full text-xs font-semibold"
            style={{
              background: 'rgba(29,158,117,0.1)',
              color: '#1D9E75',
              border: '1px solid rgba(29,158,117,0.2)',
            }}
          >
            {documents.length} indexed
          </span>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-10">
        {/* Upload zone */}
        <motion.section
          className="mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h2 className="text-xl font-bold mb-6">Upload Documents</h2>
          <UploadZone
            onDrop={handleDrop}
            uploading={uploading}
            progress={uploadProgress}
          />
        </motion.section>

        {/* Document list */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold">Your Documents</h2>
            <span className="text-sm text-[#4A4A6A]">{documents.length} total</span>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-32 rounded-2xl animate-pulse"
                  style={{ background: '#16161f' }}
                />
              ))}
            </div>
          ) : documents.length === 0 ? (
            <motion.div
              className="text-center py-20"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <File className="w-12 h-12 mx-auto mb-4 text-[#1e1e2e]" />
              <p className="text-[#4A4A6A]">No documents yet. Upload your first file above.</p>
            </motion.div>
          ) : (
            <AnimatePresence mode="popLayout">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {documents.map((doc, i) => (
                  <motion.div
                    key={doc.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: i * 0.05 }}
                    className="group relative p-5 rounded-2xl border transition-all cursor-default"
                    style={{ background: '#16161f', borderColor: '#1e1e2e' }}
                    whileHover={{
                      y: -4,
                      borderColor: 'rgba(83,74,183,0.4)',
                      boxShadow: '0 12px 40px rgba(0,0,0,0.4)',
                    }}
                  >
                    {/* File type badge */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                          style={{
                            background:
                              doc.file_type === 'pdf'
                                ? 'rgba(239,68,68,0.1)'
                                : 'rgba(59,130,246,0.1)',
                          }}
                        >
                          <FileText
                            size={18}
                            style={{
                              color: doc.file_type === 'pdf' ? '#EF4444' : '#3B82F6',
                            }}
                          />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[#F0F0FF] leading-tight line-clamp-1">
                            {doc.filename}
                          </p>
                          <span
                            className="text-[10px] uppercase font-bold tracking-wider"
                            style={{
                              color: doc.file_type === 'pdf' ? '#EF4444' : '#3B82F6',
                            }}
                          >
                            {doc.file_type}
                          </span>
                        </div>
                      </div>
                      <motion.button
                        onClick={() => deleteDocument(doc.id, doc.filename)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity p-2 rounded-lg"
                        style={{ background: 'rgba(239,68,68,0.08)', color: '#EF4444' }}
                        whileHover={{ background: 'rgba(239,68,68,0.15)', scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                      >
                        <Trash2 size={14} />
                      </motion.button>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-2 pt-3 border-t" style={{ borderColor: '#1e1e2e' }}>
                      <div>
                        <p className="text-[10px] text-[#4A4A6A] mb-0.5">Chunks</p>
                        <p className="text-sm font-bold text-[#534AB7]">{doc.chunk_count}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-[#4A4A6A] mb-0.5">Size</p>
                        <p className="text-sm font-bold text-[#F0F0FF]">
                          {formatBytes(doc.file_size)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-[#4A4A6A] mb-0.5">Uploaded</p>
                        <p className="text-[11px] font-medium text-[#8B8BA7]">
                          {doc.upload_time ? formatDate(doc.upload_time) : '—'}
                        </p>
                      </div>
                    </div>

                    {/* Indexed badge */}
                    <div
                      className="absolute top-3 right-12 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 px-2 py-0.5 rounded-full"
                      style={{
                        background: 'rgba(29,158,117,0.1)',
                        border: '1px solid rgba(29,158,117,0.2)',
                      }}
                    >
                      <CheckCircle size={10} className="text-[#1D9E75]" />
                      <span className="text-[9px] font-bold text-[#1D9E75]">INDEXED</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </AnimatePresence>
          )}
        </section>
      </div>
    </div>
  );
}
