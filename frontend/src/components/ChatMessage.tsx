import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Check, FileText } from 'lucide-react';
import { useState } from 'react';
import type { QueryMessage, SourceChunk } from '../hooks/useQuery';

interface ChatMessageProps {
  message: QueryMessage;
  isNew?: boolean;
}

function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -5 }}
      className="flex items-center gap-2 px-4 py-3"
    >
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#534AB7] to-[#1D9E75] flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
        AI
      </div>
      <div className="glass rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1">
        <div className="w-2 h-2 rounded-full bg-[#534AB7] typing-dot" />
        <div className="w-2 h-2 rounded-full bg-[#534AB7] typing-dot" />
        <div className="w-2 h-2 rounded-full bg-[#534AB7] typing-dot" />
      </div>
    </motion.div>
  );
}

function SourceChip({ chunk }: { chunk: SourceChunk }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <motion.button
      onClick={() => setExpanded(!expanded)}
      className="group relative"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <div
        className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-all"
        style={{
          background: 'rgba(29,158,117,0.08)',
          borderColor: 'rgba(29,158,117,0.3)',
          color: '#26C48F',
        }}
      >
        <FileText size={10} />
        <span>{chunk.filename}</span>
        <span className="opacity-60">p.{chunk.page_number}</span>
        <span
          className="ml-1 px-1 rounded text-[10px]"
          style={{ background: 'rgba(29,158,117,0.15)' }}
        >
          {Math.round(chunk.score * 100)}%
        </span>
      </div>
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, y: 4, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.95 }}
            className="absolute bottom-full left-0 mb-2 w-72 p-3 rounded-lg z-50 text-left"
            style={{
              background: '#16161f',
              border: '1px solid rgba(29,158,117,0.3)',
              boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
            }}
          >
            <p className="text-[11px] font-semibold text-[#26C48F] mb-1">
              {chunk.filename} — Page {chunk.page_number}
            </p>
            <p className="text-[11px] text-[#8B8BA7] leading-relaxed line-clamp-5">
              {chunk.text}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

export function ChatMessage({ message, isNew = false }: ChatMessageProps) {
  const [copied, setCopied] = useState(false);
  const isUser = message.type === 'user';

  const handleCopy = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={isNew ? { opacity: 0, y: 20 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className={`flex gap-3 px-4 py-2 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
    >
      {/* Avatar */}
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
          isUser
            ? 'bg-gradient-to-br from-[#534AB7] to-[#7B6FD4] text-white'
            : 'bg-gradient-to-br from-[#534AB7] to-[#1D9E75] text-white'
        }`}
      >
        {isUser ? 'U' : 'AI'}
      </div>

      {/* Bubble */}
      <div className={`flex flex-col gap-2 max-w-[75%] ${isUser ? 'items-end' : 'items-start'}`}>
        <motion.div
          className={`relative group rounded-2xl px-4 py-3 ${
            isUser
              ? 'rounded-tr-sm text-white'
              : 'rounded-tl-sm'
          }`}
          style={
            isUser
              ? { background: 'linear-gradient(135deg, #534AB7, #3D3589)' }
              : { background: '#16161f', border: '1px solid #1e1e2e' }
          }
        >
          {/* Copy button for AI messages */}
          {!isUser && (
            <button
              onClick={handleCopy}
              className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-white/5"
            >
              {copied ? (
                <Check size={12} className="text-[#1D9E75]" />
              ) : (
                <Copy size={12} className="text-[#8B8BA7]" />
              )}
            </button>
          )}

          <div
            className={`text-sm leading-relaxed chat-content pr-5 ${
              isUser ? 'text-white' : 'text-[#F0F0FF]'
            }`}
            dangerouslySetInnerHTML={
              !isUser
                ? { __html: formatMarkdown(message.content) }
                : undefined
            }
          >
            {isUser ? message.content : undefined}
          </div>
        </motion.div>

        {/* Source chips */}
        {message.sources && message.sources.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex flex-wrap gap-1.5"
          >
            {message.sources.map((src, i) => (
              <SourceChip key={i} chunk={src} />
            ))}
          </motion.div>
        )}

        {/* Meta row for AI messages */}
        {!isUser && message.latency_ms && (
          <div className="flex items-center gap-3 text-[10px] text-[#4A4A6A]">
            <span>⚡ {message.latency_ms.toFixed(0)}ms</span>
            {message.faithfulness_score !== undefined && (
              <span>
                🎯 Faith:{' '}
                <span
                  style={{
                    color:
                      message.faithfulness_score > 0.7
                        ? '#1D9E75'
                        : message.faithfulness_score > 0.4
                        ? '#F59E0B'
                        : '#EF4444',
                  }}
                >
                  {(message.faithfulness_score * 100).toFixed(0)}%
                </span>
              </span>
            )}
            <span className="text-[#4A4A6A]">
              {message.timestamp.toLocaleTimeString()}
            </span>
          </div>
        )}
      </div>
    </motion.div>
  );
}

// Minimal markdown formatter
function formatMarkdown(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^# (.+)$/gm, '<h1>$1</h1>')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>[\s\S]+?<\/li>)/g, '<ul>$1</ul>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/^(?!<[hul])(.+)$/gm, '<p>$1</p>')
    .replace(/<p><\/p>/g, '');
}

export { TypingIndicator };
