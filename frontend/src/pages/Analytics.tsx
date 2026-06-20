import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { ArrowLeft, Brain, Zap, Target, MessageSquare, TrendingUp } from 'lucide-react';
import { queryAPI } from '../api/client';
import { ScrollReveal } from '../components/ScrollReveal';

interface Analytics {
  total_queries: number;
  avg_latency_ms: number;
  avg_faithfulness: number;
  queries_today: number;
  latency_over_time: { date: string; latency_ms: number }[];
  faithfulness_distribution: { range: string; count: number }[];
}

function AnimatedNumber({ value, decimals = 0, suffix = '' }: { value: number; decimals?: number; suffix?: string }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const steps = 60;
    const duration = 1500;
    let current = 0;
    const increment = value / steps;
    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setDisplay(value);
        clearInterval(timer);
      } else {
        setDisplay(current);
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [value]);

  return (
    <span>
      {display.toFixed(decimals)}
      {suffix}
    </span>
  );
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div
        className="p-3 rounded-xl text-sm"
        style={{ background: '#16161f', border: '1px solid #1e1e2e' }}
      >
        <p className="text-[#8B8BA7] text-xs mb-1">{label}</p>
        <p className="font-bold" style={{ color: payload[0].color }}>
          {payload[0].value?.toFixed?.(1) ?? payload[0].value}
          {payload[0].name === 'latency_ms' ? 'ms' : ''}
        </p>
      </div>
    );
  }
  return null;
};

export default function Analytics() {
  const [data, setData] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    queryAPI
      .analytics()
      .then((res) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const statCards = data
    ? [
        {
          icon: <MessageSquare size={20} />,
          label: 'Total Queries',
          value: data.total_queries,
          color: '#534AB7',
          suffix: '',
          decimals: 0,
        },
        {
          icon: <Zap size={20} />,
          label: 'Avg Latency',
          value: data.avg_latency_ms,
          color: '#7B6FD4',
          suffix: 'ms',
          decimals: 0,
        },
        {
          icon: <Target size={20} />,
          label: 'Avg Faithfulness',
          value: data.avg_faithfulness * 100,
          color: '#1D9E75',
          suffix: '%',
          decimals: 1,
        },
        {
          icon: <TrendingUp size={20} />,
          label: 'Queries Today',
          value: data.queries_today,
          color: '#26C48F',
          suffix: '',
          decimals: 0,
        },
      ]
    : [];

  return (
    <div className="min-h-screen" style={{ background: '#0a0a0f' }}>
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
          <span className="font-bold">Analytics</span>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-10">
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-28 rounded-2xl animate-pulse"
                style={{ background: '#16161f' }}
              />
            ))}
          </div>
        ) : (
          <>
            {/* Stat Cards */}
            <ScrollReveal>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
                {statCards.map((stat, i) => (
                  <motion.div
                    key={stat.label}
                    className="p-5 rounded-2xl border"
                    style={{ background: '#16161f', borderColor: '#1e1e2e' }}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    whileHover={{
                      y: -3,
                      borderColor: `${stat.color}40`,
                      boxShadow: `0 12px 30px ${stat.color}15`,
                    }}
                  >
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center mb-3"
                      style={{ background: `${stat.color}15`, color: stat.color }}
                    >
                      {stat.icon}
                    </div>
                    <p className="text-2xl font-black" style={{ color: stat.color }}>
                      <AnimatedNumber
                        value={stat.value}
                        decimals={stat.decimals}
                        suffix={stat.suffix}
                      />
                    </p>
                    <p className="text-xs text-[#4A4A6A] mt-1">{stat.label}</p>
                  </motion.div>
                ))}
              </div>
            </ScrollReveal>

            {/* Charts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Latency over time */}
              <ScrollReveal delay={0.1}>
                <div
                  className="p-6 rounded-2xl border"
                  style={{ background: '#16161f', borderColor: '#1e1e2e' }}
                >
                  <h3 className="font-bold mb-1">Query Latency</h3>
                  <p className="text-xs text-[#4A4A6A] mb-5">Response time over recent queries</p>
                  {data?.latency_over_time && data.latency_over_time.length > 0 ? (
                    <ResponsiveContainer width="100%" height={200}>
                      <LineChart data={data.latency_over_time}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="rgba(255,255,255,0.04)"
                        />
                        <XAxis
                          dataKey="date"
                          tick={{ fill: '#4A4A6A', fontSize: 10 }}
                          tickFormatter={(v) =>
                            new Date(v).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                            })
                          }
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          tick={{ fill: '#4A4A6A', fontSize: 10 }}
                          axisLine={false}
                          tickLine={false}
                          tickFormatter={(v) => `${v}ms`}
                        />
                        <Tooltip content={<CustomTooltip />} />
                        <Line
                          type="monotone"
                          dataKey="latency_ms"
                          stroke="#534AB7"
                          strokeWidth={2}
                          dot={{ fill: '#534AB7', r: 3 }}
                          activeDot={{ r: 5, fill: '#7B6FD4' }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-48 flex items-center justify-center">
                      <p className="text-sm text-[#4A4A6A]">No query data yet</p>
                    </div>
                  )}
                </div>
              </ScrollReveal>

              {/* Faithfulness distribution */}
              <ScrollReveal delay={0.2}>
                <div
                  className="p-6 rounded-2xl border"
                  style={{ background: '#16161f', borderColor: '#1e1e2e' }}
                >
                  <h3 className="font-bold mb-1">Faithfulness Distribution</h3>
                  <p className="text-xs text-[#4A4A6A] mb-5">Score buckets across all queries</p>
                  {data?.faithfulness_distribution &&
                  data.faithfulness_distribution.some((d) => d.count > 0) ? (
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={data.faithfulness_distribution}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="rgba(255,255,255,0.04)"
                        />
                        <XAxis
                          dataKey="range"
                          tick={{ fill: '#4A4A6A', fontSize: 10 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          tick={{ fill: '#4A4A6A', fontSize: 10 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip content={<CustomTooltip />} />
                        <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                          {data.faithfulness_distribution.map((_, i) => (
                            <Cell
                              key={i}
                              fill={
                                i < 2 ? '#EF4444' : i < 3 ? '#F59E0B' : '#1D9E75'
                              }
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-48 flex items-center justify-center">
                      <p className="text-sm text-[#4A4A6A]">No evaluation data yet</p>
                    </div>
                  )}
                </div>
              </ScrollReveal>
            </div>

            {/* Summary */}
            <ScrollReveal delay={0.3}>
              <div
                className="mt-6 p-6 rounded-2xl border"
                style={{ background: 'rgba(83,74,183,0.05)', borderColor: 'rgba(83,74,183,0.2)' }}
              >
                <h3 className="font-bold mb-3 text-[#7B6FD4]">System Overview</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-[#4A4A6A]">Embedding Model: </span>
                    <span className="text-[#F0F0FF] font-medium">all-MiniLM-L6-v2</span>
                  </div>
                  <div>
                    <span className="text-[#4A4A6A]">LLM: </span>
                    <span className="text-[#F0F0FF] font-medium">GPT-4o-mini</span>
                  </div>
                  <div>
                    <span className="text-[#4A4A6A]">Index: </span>
                    <span className="text-[#F0F0FF] font-medium">FAISS IndexFlatL2</span>
                  </div>
                  <div>
                    <span className="text-[#4A4A6A]">Chunk Size: </span>
                    <span className="text-[#F0F0FF] font-medium">512 tokens</span>
                  </div>
                  <div>
                    <span className="text-[#4A4A6A]">Top-K Retrieval: </span>
                    <span className="text-[#F0F0FF] font-medium">5 chunks</span>
                  </div>
                  <div>
                    <span className="text-[#4A4A6A]">Temperature: </span>
                    <span className="text-[#F0F0FF] font-medium">0.1</span>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </>
        )}
      </div>
    </div>
  );
}
