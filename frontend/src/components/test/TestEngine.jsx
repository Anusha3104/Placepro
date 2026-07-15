import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, ChevronLeft, ChevronRight, CheckCircle, AlertCircle, Flag } from 'lucide-react';
import { resultAPI } from '../../services/api';
import toast from 'react-hot-toast';

function TimerDisplay({ seconds, danger }) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return (
    <div className={`flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-lg font-bold ${danger ? 'bg-red-500/20 text-red-400 animate-pulse' : 'bg-slate-800 text-white'}`}>
      <Clock size={18} />
      {String(m).padStart(2, '0')}:{String(s).padStart(2, '0')}
    </div>
  );
}

export default function TestEngine({ questions, testType, duration, title, onComplete }) {
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(duration * 60);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const startTime = useRef(Date.now());

  const handleSubmit = useCallback(async (auto = false) => {
    if (submitted || submitting) return;
    setSubmitting(true);

    const timeTaken = Math.round((Date.now() - startTime.current) / 1000);
    const formattedAnswers = questions.map(q => ({
      questionId: q._id,
      selectedAnswer: answers[q._id] ?? -1,
    })).filter(a => a.selectedAnswer !== -1);

    try {
      const { data } = await resultAPI.submit({
        testType,
        answers: formattedAnswers,
        timeTaken,
      });
      setResult(data.data);
      setSubmitted(true);
      if (auto) toast.success('Time\'s up! Test auto-submitted.');
      if (onComplete) onComplete(data.data);
    } catch (err) {
      toast.error('Failed to submit test');
    } finally {
      setSubmitting(false);
    }
  }, [submitted, submitting, questions, answers, testType, onComplete]);

  // Timer
  useEffect(() => {
    if (submitted) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) { clearInterval(timer); handleSubmit(true); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [submitted, handleSubmit]);

  const selectAnswer = (qId, idx) => {
    if (submitted) return;
    setAnswers(prev => ({ ...prev, [qId]: idx }));
  };

  const answeredCount = Object.keys(answers).length;
  const q = questions[current];

  if (!q) return <div className="p-8 text-center text-slate-400">Loading questions...</div>;

  if (submitted && result) {
    const score = testType === 'aptitude' ? result.aptitudeScore : testType === 'technical' ? result.codingScore : result.coreScore;
    const pct = score || result.scorePercent || 0;

    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="card text-center">
          <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl font-bold ${pct >= 70 ? 'bg-emerald-500/20 text-emerald-400' : pct >= 50 ? 'bg-yellow-500/20 text-yellow-400' : 'bg-red-500/20 text-red-400'}`}>
            {pct}%
          </div>
          <h2 className="text-2xl font-bold text-white mb-1">Test Complete!</h2>
          <p className="text-slate-400 mb-6">{result.correctAnswers} of {result.totalQuestions} correct</p>

          <div className="grid grid-cols-2 gap-3 mb-6 text-left">
            {result.strengths?.length > 0 && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-3">
                <p className="text-xs text-emerald-400 font-medium mb-2 flex items-center gap-1"><CheckCircle size={12} /> Strengths</p>
                {result.strengths.slice(0, 3).map(s => <p key={s} className="text-xs text-slate-300">{s}</p>)}
              </div>
            )}
            {result.weaknesses?.length > 0 && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                <p className="text-xs text-red-400 font-medium mb-2 flex items-center gap-1"><AlertCircle size={12} /> Weaknesses</p>
                {result.weaknesses.slice(0, 3).map(w => <p key={w} className="text-xs text-slate-300">{w}</p>)}
              </div>
            )}
          </div>

          <div className="flex gap-3 justify-center">
            <button onClick={() => navigate('/dashboard')} className="btn-secondary">Back to Dashboard</button>
            <button onClick={() => navigate('/analytics')} className="btn-primary">View Analytics</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 lg:p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="font-bold text-white text-lg">{title}</h1>
          <p className="text-sm text-slate-400">{answeredCount}/{questions.length} answered</p>
        </div>
        <TimerDisplay seconds={timeLeft} danger={timeLeft < 120} />
      </div>

      {/* Progress bar */}
      <div className="h-1.5 bg-slate-800 rounded-full mb-6">
        <div
          className="h-full bg-indigo-500 rounded-full transition-all"
          style={{ width: `${((current + 1) / questions.length) * 100}%` }}
        />
      </div>

      <div className="grid lg:grid-cols-4 gap-6">
        {/* Question */}
        <div className="lg:col-span-3">
          <div className="card">
            <div className="flex items-start gap-3 mb-6">
              <span className="badge bg-indigo-500/20 text-indigo-300 mt-0.5 flex-shrink-0">Q{current + 1}</span>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-3">
                  <span className="badge bg-slate-700 text-slate-400 text-xs">{q.category}</span>
                  <span className={`badge text-xs ${q.difficulty === 'Easy' ? 'bg-emerald-500/20 text-emerald-400' : q.difficulty === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-red-500/20 text-red-400'}`}>{q.difficulty}</span>
                </div>
                <p className="text-white font-medium leading-relaxed">{q.questionText}</p>
              </div>
            </div>

            <div className="space-y-3">
              {q.options.map((opt, idx) => (
                <button
                  key={idx}
                  onClick={() => selectAnswer(q._id, idx)}
                  className={`w-full text-left p-4 rounded-lg border transition-all ${
                    answers[q._id] === idx
                      ? 'border-indigo-500 bg-indigo-500/10 text-white'
                      : 'border-slate-700 bg-slate-800/50 text-slate-300 hover:border-slate-500 hover:bg-slate-800'
                  }`}
                >
                  <span className="inline-flex items-center gap-3">
                    <span className={`w-6 h-6 rounded-full border flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                      answers[q._id] === idx ? 'border-indigo-400 bg-indigo-500 text-white' : 'border-slate-600 text-slate-500'
                    }`}>
                      {String.fromCharCode(65 + idx)}
                    </span>
                    {opt}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-4">
            <button
              onClick={() => setCurrent(c => Math.max(0, c - 1))}
              disabled={current === 0}
              className="btn-secondary flex items-center gap-2 disabled:opacity-30"
            >
              <ChevronLeft size={16} /> Previous
            </button>

            {current === questions.length - 1 ? (
              <button
                onClick={() => handleSubmit(false)}
                disabled={submitting}
                className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors disabled:opacity-50"
              >
                <Flag size={16} />
                {submitting ? 'Submitting...' : `Submit Test (${answeredCount}/${questions.length})`}
              </button>
            ) : (
              <button
                onClick={() => setCurrent(c => Math.min(questions.length - 1, c + 1))}
                className="btn-primary flex items-center gap-2"
              >
                Next <ChevronRight size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Question navigator */}
        <div className="lg:col-span-1">
          <div className="card sticky top-6">
            <p className="text-xs font-medium text-slate-400 mb-3">Question Navigator</p>
            <div className="grid grid-cols-5 gap-1.5">
              {questions.map((q, i) => (
                <button
                  key={i}
                  onClick={() => setCurrent(i)}
                  className={`w-full aspect-square rounded text-xs font-medium transition-all ${
                    i === current
                      ? 'bg-indigo-600 text-white'
                      : answers[q._id] !== undefined
                      ? 'bg-emerald-600/40 text-emerald-300'
                      : 'bg-slate-700 text-slate-400 hover:bg-slate-600'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <div className="mt-4 space-y-1.5 text-xs">
              <div className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-indigo-600" /> Current</div>
              <div className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-emerald-600/40" /> Answered</div>
              <div className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-slate-700" /> Not answered</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
