import { useState } from 'react';
import { BookOpen, Play } from 'lucide-react';
import TestEngine from '../components/test/TestEngine';
import { questionAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function CorePage() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [started, setStarted] = useState(false);

  const startTest = async () => {
    setLoading(true);
    try {
      const { data } = await questionAPI.getByType('core', 20);
      if (!data.data.length) { toast.error('No questions available. Seed the database first.'); return; }
      setQuestions(data.data);
      setStarted(true);
    } catch { toast.error('Failed to load questions'); }
    finally { setLoading(false); }
  };

  if (started && questions.length > 0) {
    return <TestEngine questions={questions} testType="core" duration={30} title="Core CS Subjects" onComplete={() => {}} />;
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="card text-center py-10">
        <div className="w-16 h-16 bg-yellow-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <BookOpen size={32} className="text-yellow-400" />
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">Core CS Subjects</h1>
        <p className="text-slate-400 mb-8 max-w-md mx-auto">
          Test your knowledge of fundamental CS subjects. 20 questions, 30 minutes.
        </p>
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[['20', 'Questions'], ['30', 'Minutes'], ['5', 'Subjects']].map(([val, label]) => (
            <div key={label} className="bg-slate-900 rounded-lg p-3">
              <div className="text-xl font-bold text-white">{val}</div>
              <div className="text-xs text-slate-500">{label}</div>
            </div>
          ))}
        </div>
        <div className="text-left bg-slate-900 rounded-lg p-4 mb-6 text-sm">
          <p className="font-medium text-slate-300 mb-3">Subjects covered:</p>
          {['DBMS — Normalization, Transactions, Joins, Constraints', 'Operating Systems — Scheduling, Memory, Synchronization', 'Computer Networks — OSI Model, TCP/IP, Protocols', 'OOPs — Inheritance, Polymorphism, Encapsulation', 'SQL — Queries, Aggregates, Joins, DDL/DML'].map(t => (
            <div key={t} className="flex items-start gap-2 text-slate-400 mb-1.5">
              <span className="text-yellow-400 mt-0.5">•</span> {t}
            </div>
          ))}
        </div>
        <button onClick={startTest} disabled={loading} className="bg-yellow-600 hover:bg-yellow-500 text-white px-8 py-3 rounded-lg font-medium inline-flex items-center gap-2 text-base transition-colors disabled:opacity-50">
          <Play size={18} />
          {loading ? 'Loading...' : 'Start Core Subjects Test'}
        </button>
      </div>
    </div>
  );
}
