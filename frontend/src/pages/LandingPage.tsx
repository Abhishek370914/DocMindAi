import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FloatingOrb } from '../components/FloatingOrb';
import { ScrollReveal } from '../components/ScrollReveal';
import { Brain, Zap, Shield, ChevronRight, FileText, Search } from 'lucide-react';

const features = [
  {
    icon: <Brain className="w-7 h-7" />,
    title: 'AI-Powered Intelligence',
    description:
      'GPT-4o-mini with RAG retrieval ensures every answer is grounded in your documents — no hallucinations, full traceability.',
    color: '#534AB7',
  },
  {
    icon: <Zap className="w-7 h-7" />,
    title: 'Sub-Second Retrieval',
    description:
      'FAISS vector search retrieves relevant passages in milliseconds across thousands of documents simultaneously.',
    color: '#1D9E75',
  },
  {
    icon: <Shield className="w-7 h-7" />,
    title: 'Faithfulness Scoring',
    description:
      'LLM-as-judge evaluation automatically scores each response for faithfulness and context precision, so you know you can trust the AI.',
    color: '#7B6FD4',
  },
];

const stats = [
  { value: '<100ms', label: 'Retrieval Speed' },
  { value: '95%+', label: 'Faithfulness' },
  { value: 'PDF+DOCX', label: 'Supported Formats' },
];

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="min-h-screen" style={{ background: '#0a0a0f' }}>
      {/* ── Navbar ─────────────────────────────────────────────────── */}
      <motion.nav
        className="fixed top-0 left-0 right-0 z-50 transition-all duration-500"
        style={{
          background: scrolled ? 'rgba(10,10,15,0.85)' : 'transparent',
          backdropFilter: scrolled ? 'blur(20px)' : 'none',
          borderBottom: scrolled ? '1px solid rgba(255,255,255,0.06)' : 'none',
        }}
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <motion.div
            className="flex items-center gap-2"
            whileHover={{ scale: 1.02 }}
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #534AB7, #1D9E75)' }}
            >
              <Brain className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg text-white">DocuMind AI</span>
          </motion.div>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="text-sm text-[#8B8BA7] hover:text-white transition-colors px-4 py-2"
            >
              Sign In
            </Link>
            <Link to="/register">
              <motion.button
                className="text-sm font-semibold px-5 py-2.5 rounded-full text-white transition-all"
                style={{ background: 'linear-gradient(135deg, #534AB7, #3D3589)' }}
                whileHover={{ scale: 1.04, boxShadow: '0 0 25px rgba(83,74,183,0.5)' }}
                whileTap={{ scale: 0.97 }}
              >
                Get Started Free
              </motion.button>
            </Link>
          </div>
        </div>
      </motion.nav>

      {/* ── Hero Section ───────────────────────────────────────────── */}
      <section
        className="relative min-h-screen flex items-center justify-center overflow-hidden px-6"
      >
        {/* Floating orbs */}
        <FloatingOrb
          color="radial-gradient(circle, #534AB7, #3D3589)"
          size={500}
          top="10%"
          left="-10%"
          animationClass="orb-1"
          blur={120}
          opacity={0.25}
        />
        <FloatingOrb
          color="radial-gradient(circle, #1D9E75, #157A5A)"
          size={400}
          top="30%"
          right="-8%"
          animationClass="orb-2"
          blur={100}
          opacity={0.2}
        />
        <FloatingOrb
          color="radial-gradient(circle, #7B6FD4, #534AB7)"
          size={300}
          bottom="15%"
          left="30%"
          animationClass="orb-3"
          blur={80}
          opacity={0.15}
        />

        {/* Grid overlay */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: `linear-gradient(rgba(83,74,183,0.04) 1px, transparent 1px),
              linear-gradient(90deg, rgba(83,74,183,0.04) 1px, transparent 1px)`,
            backgroundSize: '60px 60px',
          }}
        />

        <div className="relative z-10 max-w-5xl mx-auto text-center">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-8"
            style={{
              background: 'rgba(83,74,183,0.1)',
              border: '1px solid rgba(83,74,183,0.3)',
              color: '#7B6FD4',
            }}
          >
            <div className="w-2 h-2 rounded-full bg-[#1D9E75] animate-pulse" />
            RAG-Powered Document Intelligence
          </motion.div>

          {/* Main headline */}
          <div className="mb-6">
            <motion.h1
              className="text-6xl md:text-7xl lg:text-8xl font-black tracking-tight leading-tight"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <span className="text-white">DocuMind</span>{' '}
              <span className="gradient-text">AI</span>
            </motion.h1>
            <motion.p
              className="mt-3 text-3xl md:text-4xl font-bold"
              style={{ color: '#8B8BA7' }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              Ask Anything.{' '}
              <span style={{ color: '#F0F0FF' }}>Know Everything.</span>
            </motion.p>
          </div>

          {/* Sub-headline */}
          <motion.p
            className="text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed"
            style={{ color: '#8B8BA7' }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.65 }}
          >
            Upload your PDFs and DOCX files. Ask natural language questions. Get precise,
            cited answers powered by{' '}
            <span style={{ color: '#7B6FD4', fontWeight: 600 }}>GPT-4o-mini</span> +{' '}
            <span style={{ color: '#1D9E75', fontWeight: 600 }}>FAISS vector search</span>.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
          >
            <Link to="/register">
              <motion.button
                className="group flex items-center gap-2 px-8 py-4 rounded-full font-bold text-white text-base transition-all"
                style={{ background: 'linear-gradient(135deg, #534AB7, #3D3589)' }}
                whileHover={{
                  scale: 1.05,
                  boxShadow: '0 0 40px rgba(83,74,183,0.6), 0 0 80px rgba(83,74,183,0.3)',
                }}
                whileTap={{ scale: 0.97 }}
              >
                Start For Free
                <ChevronRight
                  size={18}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </motion.button>
            </Link>
            <Link to="/login">
              <motion.button
                className="flex items-center gap-2 px-8 py-4 rounded-full font-semibold text-base transition-all"
                style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: '#F0F0FF',
                }}
                whileHover={{ scale: 1.03, background: 'rgba(255,255,255,0.08)' }}
                whileTap={{ scale: 0.97 }}
              >
                Sign In
              </motion.button>
            </Link>
          </motion.div>

          {/* Stats row */}
          <motion.div
            className="mt-16 grid grid-cols-3 gap-6 max-w-md mx-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
          >
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-2xl font-black gradient-text">{stat.value}</div>
                <div className="text-xs mt-1" style={{ color: '#4A4A6A' }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <div className="text-xs text-[#4A4A6A]">Scroll to explore</div>
          <div className="w-5 h-8 rounded-full border border-[#1e1e2e] flex items-start justify-center pt-1.5">
            <div className="w-1 h-2 rounded-full bg-[#534AB7]" />
          </div>
        </motion.div>
      </section>

      {/* ── How It Works ───────────────────────────────────────────── */}
      <section className="relative py-32 px-6">
        <div className="max-w-5xl mx-auto">
          <ScrollReveal>
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-black mb-4">
                How <span className="gradient-text">DocuMind</span> Works
              </h2>
              <p className="text-[#8B8BA7] text-lg max-w-xl mx-auto">
                A full RAG pipeline from document ingestion to cited AI answers in three steps.
              </p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
            {/* Connector line */}
            <div
              className="absolute hidden md:block top-8 left-1/3 right-1/3 h-px"
              style={{
                background: 'linear-gradient(90deg, transparent, #534AB7, transparent)',
              }}
            />

            {[
              {
                icon: <FileText className="w-8 h-8" />,
                step: '01',
                title: 'Upload Documents',
                desc: 'Drag & drop PDFs or DOCX files. We extract, chunk, and embed them into FAISS vector index.',
                color: '#534AB7',
              },
              {
                icon: <Search className="w-8 h-8" />,
                step: '02',
                title: 'Ask Your Question',
                desc: 'Type any natural language question. FAISS retrieves the top-5 most relevant chunks.',
                color: '#7B6FD4',
              },
              {
                icon: <Brain className="w-8 h-8" />,
                step: '03',
                title: 'Get Cited Answers',
                desc: 'GPT-4o-mini synthesizes grounded answers with source citations and faithfulness scores.',
                color: '#1D9E75',
              },
            ].map((step, i) => (
              <ScrollReveal key={step.step} delay={i * 0.15}>
                <motion.div
                  className="relative p-6 rounded-2xl border text-center"
                  style={{
                    background: 'rgba(22,22,31,0.8)',
                    borderColor: 'rgba(83,74,183,0.2)',
                  }}
                  whileHover={{ y: -6, borderColor: `${step.color}66` }}
                  transition={{ duration: 0.25 }}
                >
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
                    style={{ background: `${step.color}20`, color: step.color }}
                  >
                    {step.icon}
                  </div>
                  <div
                    className="text-xs font-black mb-2"
                    style={{ color: step.color, letterSpacing: '0.1em' }}
                  >
                    STEP {step.step}
                  </div>
                  <h3 className="text-lg font-bold mb-2">{step.title}</h3>
                  <p className="text-sm" style={{ color: '#8B8BA7' }}>
                    {step.desc}
                  </p>
                </motion.div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ───────────────────────────────────────────────── */}
      <section className="relative py-32 px-6">
        <div className="max-w-5xl mx-auto">
          <ScrollReveal>
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-black mb-4">
                Built for <span className="gradient-text">Reliability</span>
              </h2>
              <p className="text-[#8B8BA7] text-lg max-w-xl mx-auto">
                Enterprise-grade document AI with every quality safeguard built in.
              </p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <ScrollReveal key={feature.title} delay={i * 0.15}>
                <motion.div
                  className="group p-7 rounded-2xl border h-full"
                  style={{
                    background: 'rgba(22,22,31,0.6)',
                    borderColor: 'rgba(30,30,46,1)',
                  }}
                  whileHover={{
                    y: -4,
                    borderColor: `${feature.color}40`,
                    boxShadow: `0 20px 60px ${feature.color}15`,
                  }}
                  transition={{ duration: 0.25 }}
                >
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center mb-5 transition-all group-hover:scale-110"
                    style={{
                      background: `${feature.color}15`,
                      color: feature.color,
                    }}
                  >
                    {feature.icon}
                  </div>
                  <h3 className="font-bold text-lg mb-3">{feature.title}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: '#8B8BA7' }}>
                    {feature.description}
                  </p>
                </motion.div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Section ────────────────────────────────────────────── */}
      <section className="relative py-32 px-6 overflow-hidden">
        <FloatingOrb
          color="radial-gradient(circle, #534AB7, transparent)"
          size={600}
          top="50%"
          left="50%"
          animationClass="orb-1"
          blur={150}
          opacity={0.12}
        />
        <ScrollReveal>
          <div className="max-w-2xl mx-auto text-center relative z-10">
            <h2 className="text-4xl md:text-5xl font-black mb-6">
              Ready to unlock your{' '}
              <span className="gradient-text">documents?</span>
            </h2>
            <p className="text-[#8B8BA7] text-lg mb-10">
              Join now and start getting AI-powered answers from your own documents in minutes.
            </p>
            <Link to="/register">
              <motion.button
                className="px-10 py-5 rounded-full font-bold text-white text-lg"
                style={{ background: 'linear-gradient(135deg, #534AB7, #1D9E75)' }}
                whileHover={{
                  scale: 1.05,
                  boxShadow: '0 0 50px rgba(83,74,183,0.5), 0 0 100px rgba(29,158,117,0.3)',
                }}
                whileTap={{ scale: 0.97 }}
              >
                Get Started — It's Free
              </motion.button>
            </Link>
          </div>
        </ScrollReveal>
      </section>

      {/* ── Footer ─────────────────────────────────────────────────── */}
      <footer className="border-t py-8 px-6" style={{ borderColor: '#1e1e2e' }}>
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-[#534AB7]" />
            <span className="font-bold text-[#8B8BA7]">DocuMind AI</span>
          </div>
          <p className="text-xs text-[#4A4A6A]">
            Built with FastAPI, LangChain, FAISS & GPT-4o-mini
          </p>
        </div>
      </footer>
    </div>
  );
}
