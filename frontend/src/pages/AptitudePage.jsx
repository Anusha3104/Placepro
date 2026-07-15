import { useState, useEffect } from 'react';
import { Brain, Play } from 'lucide-react';
import TestEngine from '../components/test/TestEngine';
import { questionAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function AptitudePage() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [started, setStarted] = useState(false);

  const startTest = async () => {
    setLoading(true);
    try {
      const { data } = await questionAPI.getByType('aptitude', 20);
      if (!data.data.length) {
        toast.error('No questions available. Please seed the database first.');
        return;
      }
      setQuestions(data.data);
      setStarted(true);
    } catch {
      toast.error('Failed to load questions');
    } finally {
      setLoading(false);
    }
  };

  if (started && questions.length > 0) {
    return (
      <TestEngine
        questions={questions}
        testType="aptitude"
        duration={30}
        title="Aptitude Test"
        onComplete={() => {}}
      />
    );
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="card text-center py-10">
        <div className="w-16 h-16 bg-blue-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Brain size={32} className="text-blue-400" />
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">Aptitude Test</h1>
        <p className="text-slate-400 mb-8 max-w-md mx-auto">
          Tests your quantitative aptitude, logical reasoning, and verbal ability. 20 questions, 30 minutes.
        </p>

        <div className="grid grid-cols-3 gap-4 mb-8">
          {[['20', 'Questions'], ['30', 'Minutes'], ['MCQ', 'Format']].map(([val, label]) => (
            <div key={label} className="bg-slate-900 rounded-lg p-3">
              <div className="text-xl font-bold text-white">{val}</div>
              <div className="text-xs text-slate-500">{label}</div>
            </div>
          ))}
        </div>

        <div className="text-left bg-slate-900 rounded-lg p-4 mb-6 text-sm space-y-2">
          <p className="font-medium text-slate-300 mb-3">Topics covered:</p>
          {['Quantitative Aptitude — Speed, Work, Percentages, Profit & Loss', 'Logical Reasoning — Syllogisms, Series, Coding-Decoding', 'Verbal Ability — Synonyms, Antonyms, Grammar, Reading'].map(t => (
            <div key={t} className="flex items-start gap-2 text-slate-400">
              <span className="text-indigo-400 mt-0.5">•</span> {t}
            </div>
          ))}
        </div>

        <button
          onClick={startTest}
          disabled={loading}
          className="btn-primary inline-flex items-center gap-2 px-8 py-3 text-base"
        >
          <Play size={18} />
          {loading ? 'Loading Questions...' : 'Start Aptitude Test'}
        </button>
      </div>
    </div>
  );
}
