import { Link } from 'react-router-dom';
import { Zap, Target, BarChart3, Brain, Code2, BookOpen, ArrowRight, CheckCircle } from 'lucide-react';

const features = [
  { icon: Brain, title: 'Aptitude Tests', desc: 'Quantitative, Logical & Verbal with timed auto-submit', color: 'text-blue-400 bg-blue-400/10' },
  { icon: Code2, title: 'Technical Rounds', desc: 'Arrays, Trees, DP, Graphs and more with difficulty levels', color: 'text-green-400 bg-green-400/10' },
  { icon: BookOpen, title: 'Core CS Subjects', desc: 'DBMS, OS, Networks, OOPs and SQL with topic analysis', color: 'text-yellow-400 bg-yellow-400/10' },
  { icon: Target, title: 'Company Readiness', desc: 'Personalized readiness score for Infosys, TCS, Accenture & more', color: 'text-purple-400 bg-purple-400/10' },
  { icon: Zap, title: 'Placement Simulator', desc: 'Full 4-round simulation: Aptitude → Technical → Core → HR', color: 'text-pink-400 bg-pink-400/10' },
  { icon: BarChart3, title: 'Analytics Dashboard', desc: 'Track trends, identify weaknesses, get a personalized roadmap', color: 'text-indigo-400 bg-indigo-400/10' },
];

const companies = ['Infosys', 'TCS', 'Accenture', 'Cognizant', 'Capgemini', 'Deloitte', 'EXL'];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Nav */}
      <nav className="border-b border-slate-800 px-6 py-4 flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
            <Zap size={18} className="text-white" />
          </div>
          <span className="font-bold text-white text-lg">PlacePro</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="text-slate-400 hover:text-white text-sm font-medium transition-colors">Log in</Link>
          <Link to="/register" className="btn-primary text-sm">Get Started</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-sm mb-6">
          <Zap size={14} />
          Campus Placement Preparation Platform
        </div>
        <h1 className="text-5xl lg:text-7xl font-bold text-white mb-6 leading-tight">
          Crack Your Dream
          <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-emerald-400">
            Placement
          </span>
        </h1>
        <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-8">
          Simulate real campus placements, analyze your readiness for top companies, 
          and follow a personalized preparation roadmap.
        </p>
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <Link to="/register" className="btn-primary flex items-center gap-2 text-base px-6 py-3">
            Start Preparing Free <ArrowRight size={18} />
          </Link>
          <Link to="/login" className="btn-secondary text-base px-6 py-3">
            Demo Login
          </Link>
        </div>

        {/* Company badges */}
        <div className="mt-12">
          <p className="text-sm text-slate-500 mb-4">Readiness analysis for top companies</p>
          <div className="flex flex-wrap justify-center gap-3">
            {companies.map(c => (
              <span key={c} className="px-4 py-1.5 bg-slate-800 border border-slate-700 rounded-full text-sm text-slate-300">{c}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-slate-800 py-10">
        <div className="max-w-4xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[['500+', 'Practice Questions'], ['7', 'Top Companies'], ['4', 'Test Rounds'], ['10+', 'CS Topics']].map(([num, label]) => (
            <div key={label}>
              <div className="text-3xl font-bold text-white mb-1">{num}</div>
              <div className="text-sm text-slate-500">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-white mb-3">Everything you need to get placed</h2>
          <p className="text-slate-400">From aptitude to HR — practice every round of campus placement</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map(({ icon: Icon, title, desc, color }) => (
            <div key={title} className="card hover:border-slate-600 transition-colors group">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-4 ${color}`}>
                <Icon size={20} />
              </div>
              <h3 className="font-semibold text-white mb-2">{title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-slate-900 border-y border-slate-800 py-16 text-center">
        <h2 className="text-3xl font-bold text-white mb-3">Ready to get placed?</h2>
        <p className="text-slate-400 mb-6">Join thousands of students preparing smarter</p>
        <Link to="/register" className="btn-primary inline-flex items-center gap-2 text-base px-8 py-3">
          Start for Free <ArrowRight size={18} />
        </Link>
        <p className="text-xs text-slate-600 mt-4">Demo: student@placement.com / student123</p>
      </section>

      <footer className="py-6 text-center text-slate-600 text-sm border-t border-slate-900">
        © 2024 PlacePro — Placement Simulator & Readiness Analyzer
      </footer>
    </div>
  );
}
