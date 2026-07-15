import { useState, useEffect } from 'react';
import { dashboardAPI, resultAPI } from '../services/api';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  BarChart, Bar, ResponsiveContainer, RadarChart, PolarGrid,
  PolarAngleAxis, Radar, Cell
} from 'recharts';
import { TrendingUp, Map, AlertCircle, CheckCircle, BarChart3 } from 'lucide-react';

const CHART_COLORS = { aptitude: '#6366f1', technical: '#10b981', core: '#f59e0b', readiness: '#ec4899' };

const tooltipStyle = {
  contentStyle: { backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' },
  labelStyle: { color: '#e2e8f0' },
};

function SectionHeader({ icon: Icon, title, subtitle, color = 'text-indigo-400' }) {
  return (
    <div className="flex items-center gap-3 mb-5">
      <Icon size={20} className={color} />
      <div>
        <h2 className="font-semibold text-white">{title}</h2>
        {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  const [dashboard, setDashboard] = useState(null);
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('trends');

  useEffect(() => {
    Promise.all([dashboardAPI.getData(), resultAPI.getRoadmap()])
      .then(([d, r]) => {
        setDashboard(d.data.data);
        setRoadmap(r.data.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-slate-400 animate-pulse">Loading analytics...</div>
    </div>
  );

  if (!dashboard) return <div className="p-6 text-slate-400">Failed to load data.</div>;

  const { stats, trends, topicScores } = dashboard;

  // Build topic bar chart data
  const topicBarData = Object.entries(topicScores || {})
    .map(([topic, score]) => ({ topic: topic.length > 14 ? topic.slice(0, 14) + '…' : topic, score, full: topic }))
    .sort((a, b) => b.score - a.score);

  const tabs = ['trends', 'topics', 'roadmap'];

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Analytics</h1>
        <p className="text-slate-400 text-sm">Detailed performance breakdown & improvement roadmap</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Avg Aptitude', value: `${stats.avgAptitude}%`, color: 'text-indigo-400' },
          { label: 'Avg Technical', value: `${stats.avgCoding}%`, color: 'text-emerald-400' },
          { label: 'Avg Core CS', value: `${stats.avgCore}%`, color: 'text-yellow-400' },
          { label: 'Tests Taken', value: stats.totalTests, color: 'text-pink-400' },
        ].map(({ label, value, color }) => (
          <div key={label} className="card text-center py-4">
            <div className={`text-2xl font-bold ${color} mb-1`}>{value}</div>
            <div className="text-xs text-slate-500">{label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-800 p-1 rounded-lg w-fit">
        {tabs.map(t => (
          <button
            key={t}
            onClick={() => setActiveTab(t)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all capitalize ${activeTab === t ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
          >
            {t === 'trends' ? 'Score Trends' : t === 'topics' ? 'Topic Analysis' : 'Roadmap'}
          </button>
        ))}
      </div>

      {/* TRENDS TAB */}
      {activeTab === 'trends' && (
        <div className="space-y-6">
          {/* Aptitude trend */}
          <div className="card">
            <SectionHeader icon={TrendingUp} title="Aptitude Score Trend" subtitle="Your progress over time" />
            {trends.aptitudeTrend?.length > 1 ? (
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={trends.aptitudeTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="test" tick={{ fill: '#64748b', fontSize: 12 }} label={{ value: 'Test #', position: 'insideBottom', offset: -2, fill: '#64748b' }} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 12 }} />
                  <Tooltip {...tooltipStyle} formatter={(v) => [`${v}%`, 'Score']} />
                  <Line type="monotone" dataKey="score" stroke={CHART_COLORS.aptitude} strokeWidth={2} dot={{ fill: CHART_COLORS.aptitude, r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : <EmptyChart message="Take more aptitude tests to see your trend" />}
          </div>

          {/* Technical + Core side by side */}
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="card">
              <SectionHeader icon={TrendingUp} title="Technical Score Trend" color="text-emerald-400" />
              {trends.technicalTrend?.length > 1 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={trends.technicalTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="test" tick={{ fill: '#64748b', fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} />
                    <Tooltip {...tooltipStyle} formatter={(v) => [`${v}%`, 'Score']} />
                    <Line type="monotone" dataKey="score" stroke={CHART_COLORS.technical} strokeWidth={2} dot={{ fill: CHART_COLORS.technical, r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : <EmptyChart message="No technical test data yet" />}
            </div>

            <div className="card">
              <SectionHeader icon={TrendingUp} title="Core Subjects Trend" color="text-yellow-400" />
              {trends.coreTrend?.length > 1 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={trends.coreTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="test" tick={{ fill: '#64748b', fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} />
                    <Tooltip {...tooltipStyle} formatter={(v) => [`${v}%`, 'Score']} />
                    <Line type="monotone" dataKey="score" stroke={CHART_COLORS.core} strokeWidth={2} dot={{ fill: CHART_COLORS.core, r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : <EmptyChart message="No core subject test data yet" />}
            </div>
          </div>

          {/* Readiness trend */}
          <div className="card">
            <SectionHeader icon={TrendingUp} title="Readiness Score Trend" subtitle="Across placement simulations" color="text-pink-400" />
            {trends.readinessTrend?.length > 1 ? (
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={trends.readinessTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="test" tick={{ fill: '#64748b', fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 12 }} />
                  <Tooltip {...tooltipStyle} formatter={(v) => [`${v}%`, 'Readiness']} />
                  <Line type="monotone" dataKey="score" stroke={CHART_COLORS.readiness} strokeWidth={2} dot={{ fill: CHART_COLORS.readiness, r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : <EmptyChart message="Complete the Placement Simulator to see readiness trend" />}
          </div>
        </div>
      )}

      {/* TOPICS TAB */}
      {activeTab === 'topics' && (
        <div className="space-y-6">
          {topicBarData.length > 0 ? (
            <>
              <div className="card">
                <SectionHeader icon={BarChart3} title="Score by Topic" subtitle="Average accuracy across all tests" />
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={topicBarData} layout="vertical" margin={{ left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                    <XAxis type="number" domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} />
                    <YAxis type="category" dataKey="topic" tick={{ fill: '#94a3b8', fontSize: 11 }} width={110} />
                    <Tooltip {...tooltipStyle} formatter={(v) => [`${v}%`, 'Score']} />
                    <Bar dataKey="score" radius={[0, 4, 4, 0]}>
                      {topicBarData.map((entry) => (
                        <Cell key={entry.topic} fill={entry.score >= 70 ? '#10b981' : entry.score >= 50 ? '#f59e0b' : '#ef4444'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Strengths and weaknesses */}
              <div className="grid lg:grid-cols-2 gap-6">
                <div className="card">
                  <h3 className="font-medium text-emerald-400 mb-3 flex items-center gap-2"><CheckCircle size={16} /> Strong Topics (≥70%)</h3>
                  <div className="space-y-2">
                    {topicBarData.filter(t => t.score >= 70).map(t => (
                      <div key={t.full} className="flex items-center justify-between">
                        <span className="text-sm text-slate-300">{t.full}</span>
                        <span className="text-emerald-400 font-medium text-sm">{t.score}%</span>
                      </div>
                    ))}
                    {topicBarData.filter(t => t.score >= 70).length === 0 && <p className="text-slate-500 text-sm">No strong topics yet — keep practicing!</p>}
                  </div>
                </div>
                <div className="card">
                  <h3 className="font-medium text-red-400 mb-3 flex items-center gap-2"><AlertCircle size={16} /> Weak Topics (&lt;70%)</h3>
                  <div className="space-y-2">
                    {topicBarData.filter(t => t.score < 70).map(t => (
                      <div key={t.full} className="flex items-center justify-between">
                        <span className="text-sm text-slate-300">{t.full}</span>
                        <span className={`font-medium text-sm ${t.score < 50 ? 'text-red-400' : 'text-yellow-400'}`}>{t.score}%</span>
                      </div>
                    ))}
                    {topicBarData.filter(t => t.score < 70).length === 0 && <p className="text-slate-500 text-sm">All topics look strong!</p>}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="card text-center py-12 text-slate-500">Take some tests to see topic-wise analysis</div>
          )}
        </div>
      )}

      {/* ROADMAP TAB */}
      {activeTab === 'roadmap' && roadmap && (
        <div className="space-y-4">
          <div className="card">
            <SectionHeader icon={Map} title="Personalized Study Roadmap" subtitle="Based on your weak areas" color="text-purple-400" />
            {roadmap.roadmap?.length > 0 ? (
              <div className="space-y-4">
                {roadmap.roadmap.map((week) => (
                  <div key={week.week} className="relative pl-6 border-l-2 border-indigo-500/30">
                    <div className="absolute -left-2 top-0 w-4 h-4 rounded-full bg-indigo-600 border-2 border-slate-900" />
                    <div className="bg-slate-900 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-white">Week {week.week}</h3>
                        <span className="badge bg-indigo-500/20 text-indigo-300 text-xs">{week.focus}</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {week.topics.map(topic => (
                          <span key={topic} className="px-3 py-1 bg-slate-800 text-slate-300 rounded-full text-sm border border-slate-700">{topic}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-500 text-sm">Complete more tests to generate a personalized roadmap.</p>
            )}
          </div>

          {roadmap.strongTopics?.length > 0 && (
            <div className="card">
              <h3 className="font-medium text-emerald-400 mb-3">✓ Already Strong</h3>
              <div className="flex flex-wrap gap-2">
                {roadmap.strongTopics.map(t => (
                  <span key={t} className="px-3 py-1 bg-emerald-500/10 text-emerald-300 rounded-full text-sm border border-emerald-500/20">{t}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function EmptyChart({ message }) {
  return (
    <div className="h-48 flex items-center justify-center text-slate-500 text-sm border border-dashed border-slate-700 rounded-lg">
      {message}
    </div>
  );
}
