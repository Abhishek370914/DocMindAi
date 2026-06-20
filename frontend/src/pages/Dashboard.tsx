import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import {
  Brain,
  MessageSquare,
  FileText,
  BarChart3,
  LogOut,
  Send,
  ChevronRight,
  ChevronLeft,
  Shield,
  Zap,
  Hash,
} from 'lucide-react';
import { ChatMessage, TypingIndicator } from '../components/ChatMessage';
import { useQuery } from '../hooks/useQuery';
import { useDocuments } from '../hooks/useDocuments';


export default function Dashboard() {
  const [input, setInput] = useState('');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeNav, setActiveNav] = useState('chat');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const { messages, loading, sendQuery } = useQuery();
  const { documents } = useDocuments();

  const user = JSON.parse(localStorage.getItem('documind_user') || '{}');

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const q = input;
    setInput('');
    await sendQuery(q);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('documind_token');
    localStorage.removeItem('documind_user');
    navigate('/');
  };

  const navItems = [
    { id: 'chat', icon: <MessageSquare size={18} />, label: 'Chat', to: '/dashboard' },
    { id: 'documents', icon: <FileText size={18} />, label: 'Documents', to: '/documents' },
    { id: 'analytics', icon: <BarChart3 size={18} />, label: 'Analytics', to: '/analytics' },
  ];

  // Mock stats (replace with real analytics in production)
  const avgLatency = messages
    .filter((m) => m.type === 'ai' && m.latency_ms)
    .reduce((acc, m, _, arr) => acc + (m.latency_ms || 0) / arr.length, 0);
  const avgFaithfulness = messages
    .filter((m) => m.type === 'ai' && m.faithfulness_score !== undefined)
    .reduce((acc, m, _, arr) => acc + ((m.faithfulness_score || 0) * 100) / arr.length, 0);

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#0a0a0f' }}>
      {/* ── Sidebar ─────────────────────────────────────────────────── */}
      <motion.aside
        animate={{ width: sidebarCollapsed ? 64 : 220 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="relative flex flex-col h-full border-r overflow-hidden flex-shrink-0"
        style={{ background: '#111118', borderColor: '#1e1e2e' }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-5 border-b" style={{ borderColor: '#1e1e2e' }}>
          <div
            className="w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #534AB7, #1D9E75)' }}
          >
            <Brain className="w-5 h-5 text-white" />
          </div>
          <AnimatePresence mode="wait">
            {!sidebarCollapsed && (
              <motion.span
                className="font-bold text-sm whitespace-nowrap overflow-hidden"
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.2 }}
              >
                DocuMind AI
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        {/* Nav items */}
        <nav className="flex-1 py-4 px-2 space-y-1">
          {navItems.map((item) => (
            <Link to={item.to} key={item.id} onClick={() => setActiveNav(item.id)}>
              <motion.div
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all"
                style={{
                  background: activeNav === item.id ? 'rgba(83,74,183,0.15)' : 'transparent',
                  color: activeNav === item.id ? '#7B6FD4' : '#4A4A6A',
                  borderLeft:
                    activeNav === item.id ? '2px solid #534AB7' : '2px solid transparent',
                }}
                whileHover={{
                  background: 'rgba(83,74,183,0.08)',
                  color: '#8B8BA7',
                }}
              >
                <span className="flex-shrink-0">{item.icon}</span>
                <AnimatePresence mode="wait">
                  {!sidebarCollapsed && (
                    <motion.span
                      className="text-sm font-medium whitespace-nowrap overflow-hidden"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.15 }}
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.div>
            </Link>
          ))}
        </nav>

        {/* Index Status Card */}
        <AnimatePresence>
          {!sidebarCollapsed && (
            <motion.div
              className="mx-3 mb-3 p-3 rounded-xl border"
              style={{ background: 'rgba(29,158,117,0.06)', borderColor: 'rgba(29,158,117,0.2)' }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#1D9E75]">Index Status</span>
                <span className="text-xs text-[#4A4A6A]">{documents.length} docs</span>
              </div>
              <div className="h-1.5 rounded-full overflow-hidden" style={{ background: '#1e1e2e' }}>
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: 'linear-gradient(90deg, #1D9E75, #26C48F)' }}
                  initial={{ width: 0 }}
                  animate={{ width: documents.length > 0 ? '100%' : '5%' }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                />
              </div>
              <p className="text-[10px] mt-1.5 text-[#4A4A6A]">
                {documents.length > 0 ? 'FAISS index ready' : 'Upload documents to begin'}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Logout */}
        <div className="px-2 pb-4 border-t pt-3" style={{ borderColor: '#1e1e2e' }}>
          <motion.button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all"
            style={{ color: '#4A4A6A' }}
            whileHover={{ background: 'rgba(239,68,68,0.08)', color: '#EF4444' }}
          >
            <LogOut size={18} className="flex-shrink-0" />
            {!sidebarCollapsed && (
              <span className="text-sm font-medium">Logout</span>
            )}
          </motion.button>
        </div>

        {/* Collapse toggle */}
        <motion.button
          className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center z-10"
          style={{ background: '#534AB7', border: '2px solid #0a0a0f' }}
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          whileHover={{ scale: 1.2 }}
          whileTap={{ scale: 0.9 }}
        >
          {sidebarCollapsed ? (
            <ChevronRight size={12} className="text-white" />
          ) : (
            <ChevronLeft size={12} className="text-white" />
          )}
        </motion.button>
      </motion.aside>

      {/* ── Main Content ─────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <div
          className="flex items-center justify-between px-6 py-4 border-b flex-shrink-0"
          style={{ borderColor: '#1e1e2e', background: 'rgba(17,17,24,0.5)' }}
        >
          <div>
            <h1 className="font-bold text-lg">Welcome back, {user.username || 'User'} 👋</h1>
            <p className="text-xs text-[#4A4A6A]">
              {documents.length} document{documents.length !== 1 ? 's' : ''} indexed
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/documents">
              <motion.button
                className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-white"
                style={{ background: 'linear-gradient(135deg, #534AB7, #3D3589)' }}
                whileHover={{ scale: 1.03, boxShadow: '0 0 20px rgba(83,74,183,0.4)' }}
                whileTap={{ scale: 0.97 }}
              >
                <FileText size={14} />
                Upload Doc
              </motion.button>
            </Link>
          </div>
        </div>

        {/* Stats row */}
        <div className="px-6 py-4 grid grid-cols-3 gap-4 flex-shrink-0">
          {[
            {
              icon: <Zap size={16} />,
              label: 'Avg Latency',
              value: avgLatency > 0 ? `${avgLatency.toFixed(0)}ms` : '—',
              color: '#534AB7',
            },
            {
              icon: <Hash size={16} />,
              label: 'Queries Today',
              value: messages.filter((m) => m.type === 'user').length,
              color: '#1D9E75',
            },
            {
              icon: <Shield size={16} />,
              label: 'Faithfulness',
              value: avgFaithfulness > 0 ? `${avgFaithfulness.toFixed(0)}%` : '—',
              color: '#7B6FD4',
            },
          ].map((stat) => (
            <motion.div
              key={stat.label}
              className="p-4 rounded-xl border"
              style={{ background: '#16161f', borderColor: '#1e1e2e' }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ borderColor: `${stat.color}40`, y: -2 }}
            >
              <div className="flex items-center gap-2 mb-2">
                <span style={{ color: stat.color }}>{stat.icon}</span>
                <span className="text-xs text-[#4A4A6A]">{stat.label}</span>
              </div>
              <div className="text-xl font-black" style={{ color: stat.color }}>
                {stat.value}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Chat area */}
        <div className="flex-1 flex flex-col min-h-0">
          <div className="flex-1 overflow-y-auto py-4">
            <AnimatePresence initial={false}>
              {messages.length === 0 ? (
                <motion.div
                  className="flex flex-col items-center justify-center h-full py-20 text-center px-6"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
                    style={{ background: 'rgba(83,74,183,0.1)' }}
                  >
                    <Brain className="w-8 h-8 text-[#534AB7]" />
                  </div>
                  <h3 className="text-lg font-bold mb-2">Ask DocuMind AI</h3>
                  <p className="text-sm text-[#8B8BA7] max-w-sm">
                    {documents.length > 0
                      ? `${documents.length} document${documents.length !== 1 ? 's' : ''} indexed. Ask anything about your documents.`
                      : 'Upload a PDF or DOCX document to get started. Then ask any question.'}
                  </p>
                  {documents.length === 0 && (
                    <Link to="/documents" className="mt-4">
                      <motion.button
                        className="px-5 py-2.5 rounded-full text-sm font-semibold text-white"
                        style={{ background: 'linear-gradient(135deg, #534AB7, #3D3589)' }}
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.97 }}
                      >
                        Upload First Document →
                      </motion.button>
                    </Link>
                  )}
                </motion.div>
              ) : (
                <>
                  {messages.map((msg, i) => (
                    <ChatMessage key={msg.id} message={msg} isNew={i === messages.length - 1} />
                  ))}
                  {loading && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <TypingIndicator />
                    </motion.div>
                  )}
                </>
              )}
            </AnimatePresence>
            <div ref={messagesEndRef} />
          </div>

          {/* Sources verified badge */}
          {messages.some((m) => m.type === 'ai' && m.sources?.length) && (
            <motion.div
              className="flex justify-end px-6 pb-2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <div
                className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold"
                style={{
                  background: 'rgba(29,158,117,0.1)',
                  border: '1px solid rgba(29,158,117,0.3)',
                  color: '#1D9E75',
                }}
              >
                <Shield size={12} />
                Sources verified
              </div>
            </motion.div>
          )}

          {/* Input bar */}
          <div className="px-4 pb-4 flex-shrink-0">
            <div
              className="flex items-end gap-3 p-3 rounded-2xl border transition-all"
              style={{
                background: '#16161f',
                borderColor: input ? '#534AB7' : '#1e1e2e',
                boxShadow: input ? '0 0 0 2px rgba(83,74,183,0.15)' : 'none',
              }}
            >
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask anything about your documents…"
                className="flex-1 bg-transparent text-sm text-white placeholder-[#4A4A6A] resize-none outline-none max-h-32 min-h-[36px] leading-relaxed"
                rows={1}
                style={{ scrollbarWidth: 'none' }}
              />
              <motion.button
                onClick={handleSend}
                disabled={!input.trim() || loading}
                className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-all disabled:opacity-30"
                style={{
                  background: input.trim() && !loading
                    ? 'linear-gradient(135deg, #534AB7, #3D3589)'
                    : '#1e1e2e',
                }}
                whileHover={input.trim() && !loading ? { scale: 1.1 } : {}}
                whileTap={input.trim() && !loading ? { scale: 0.9 } : {}}
              >
                <Send
                  size={16}
                  className={input.trim() && !loading ? 'text-white' : 'text-[#4A4A6A]'}
                />
              </motion.button>
            </div>
            <p className="text-center text-[10px] text-[#4A4A6A] mt-2">
              Press Enter to send · Shift+Enter for new line
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
