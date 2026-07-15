import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { dashboardAPI } from '../services/api';
import { BarChart3, Brain, Code2, BookOpen, Rocket, Target, TrendingUp, AlertCircle, CheckCircle, Calendar, ArrowRight } from 'lucide-react';
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Tooltip } from 'recharts';

function StatCard({ label, value, icon: Icon, color, sub }) {
  return (
    <div className="card">
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}>
          <Icon size={20} className="text-white" />
        </div>
      </div>
      <div className="text-2xl font-bold text-white mb-0.5">{value}</div>
      <div className="text-sm text-slate-400">{label}</div>
      {sub && <div className="text-xs text-slate-500 mt-1">{sub}</div>}
    </div>
  );
}

function CompanyCard({ company }) {
  const color = company.readinessScore >= 75 ? 'text-emerald-400' : company.readinessScore >= 50 ? 'text-yellow-400' : 'text-red-400';
  const bg = company.readinessScore >= 75 ? 'bg-emerald-500/10 border-emerald-500/20' : company.readinessScore >= 50 ? 'bg-yellow-500/10 border-yellow-500/20' : 'bg-red-500/10 border-red-500/20';
  return (
    <div className="flex items-center justify-between p-3 bg-slate-900 rounded-lg">
      <div>
        <p className="text-white text-sm font-medium">{company.companyName}</p>
        <p className="text-xs text-slate-500">{company.difficultyLevel}</p>
      </div>
      <div className={`px-3 py-1 rounded-full border text-sm font-bold ${bg} ${color}`}>
        {company.readinessScore}%
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI.getData().then(res => { setData(res.data.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-slate-400 animate-pulse">Loading dashboard...</div>
    </div>
  );

  if (!data) return (
    <div className="p-6 text-center text-slate-400">Failed to load dashboard data.</div>
  );

  const { stats, companyReadiness, trends, topicScores, recentResults } = data;

  const radarData = Object.entries(topicScores || {}).slice(0, 8).map(([topic, score]) => ({
    topic: topic.length > 12 ? topic.slice(0, 12) + '…' : topic,
    score,
  }));

  const quickActions = [
    { label: 'Aptitude Test', icon: Brain, path: '/aptitude', color: 'bg-blue-600' },
    { label: 'Technical Round', icon: Code2, path: '/technical', color: 'bg-green-600' },
    { label: 'Core Subjects', icon: BookOpen, path: '/core', color: 'bg-yellow-600' },
    { label: 'Simulator', icon: Rocket, path: '/simulator', color: 'bg-pink-600' },
  ];

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-slate-400 text-sm">Your placement preparation overview</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Tests Taken" value={stats.totalTests} icon={BarChart3} color="bg-indigo-600" />
        <StatCard label="Average Score" value={`${stats.overallAvg}%`} icon={TrendingUp} color="bg-emerald-600" />
        <StatCard label="Best Topic" value={stats.strongestTopic || 'N/A'} icon={CheckCircle} color="bg-blue-600" sub="Strongest area" />
        <StatCard label="Needs Work" value={stats.weakestTopic || 'N/A'} icon={AlertCircle} color="bg-red-600" sub="Focus here" />
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-sm font-medium text-slate-400 mb-3">Quick Start</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {quickActions.map(({ label, icon: Icon, path, color }) => (
            <Link key={path} to={path} className="card hover:border-slate-600 transition-all hover:-translate-y-0.5 flex items-center gap-3 p-4">
              <div className={`w-9 h-9 ${color} rounded-lg flex items-center justify-center flex-shrink-0`}>
                <Icon size={18} className="text-white" />
              </div>
              <span className="text-sm font-medium text-white">{label}</span>
            </Link>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Company Readiness */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-white flex items-center gap-2"><Target size={18} className="text-indigo-400" /> Company Readiness</h2>
            <span className="text-xs text-slate-500">Based on your scores</span>
          </div>
          {companyReadiness?.length > 0 ? (
            <div className="space-y-2">
              {companyReadiness.map(c => <CompanyCard key={c.companyName} company={c} />)}
            </div>
          ) : (
            <div className="text-center py-6 text-slate-500">
              <p className="text-sm mb-3">Take tests to see your company readiness scores</p>
              <Link to="/aptitude" className="btn-primary text-sm py-1.5 px-4">Start a Test</Link>
            </div>
          )}
        </div>

        {/* Skill Radar */}
        <div className="card">
          <h2 className="font-semibold text-white mb-4 flex items-center gap-2"><BarChart3 size={18} className="text-indigo-400" /> Topic Performance</h2>
          {radarData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="topic" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Radar name="Score" dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.3} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                  labelStyle={{ color: '#e2e8f0' }}
                  formatter={(v) => [`${v}%`, 'Score']}
                />
              </RadarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-60 flex items-center justify-center text-slate-500 text-sm">
              Take some tests to see your skill radar
            </div>
          )}
        </div>
      </div>

      {/* Weaknesses + Roadmap */}
      <div className="grid lg:grid-cols-2 gap-6">
        {stats.topWeaknesses?.length > 0 && (
          <div className="card">
            <h2 className="font-semibold text-white mb-4 flex items-center gap-2"><AlertCircle size={18} className="text-red-400" /> Areas to Improve</h2>
            <div className="space-y-2">
              {stats.topWeaknesses.map(w => (
                <div key={w} className="flex items-center gap-2 text-sm">
                  <span className="w-1.5 h-1.5 bg-red-500 rounded-full flex-shrink-0" />
                  <span className="text-slate-300">{w}</span>
                </div>
              ))}
            </div>
            <Link to="/analytics" className="mt-4 flex items-center gap-1 text-indigo-400 text-sm hover:text-indigo-300 transition-colors">
              View full roadmap <ArrowRight size={14} />
            </Link>
          </div>
        )}

        {/* Recent Results */}
        <div className="card">
          <h2 className="font-semibold text-white mb-4 flex items-center gap-2"><Calendar size={18} className="text-indigo-400" /> Recent Tests</h2>
          {recentResults?.length > 0 ? (
            <div className="space-y-2">
              {recentResults.map((r) => {
                const score = r.testType === 'aptitude' ? r.aptitudeScore : r.testType === 'technical' ? r.codingScore : r.coreScore || r.readinessScore;
                return (
                  <div key={r._id} className="flex items-center justify-between p-2.5 bg-slate-900 rounded-lg text-sm">
                    <div>
                      <span className="text-white capitalize">{r.testType}</span>
                      {r.companyName && <span className="text-slate-500 ml-1">• {r.companyName}</span>}
                    </div>
                    <span className={`font-bold ${score >= 70 ? 'text-emerald-400' : score >= 50 ? 'text-yellow-400' : 'text-red-400'}`}>{score}%</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-slate-500 text-sm text-center py-4">No tests taken yet. Start preparing!</p>
          )}
        </div>
      </div>
    </div>
  );
}
