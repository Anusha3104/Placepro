import { useState, useEffect, useRef } from 'react';
import { Rocket, ChevronRight, Clock, CheckCircle, Flag, Play, AlertCircle } from 'lucide-react';
import { simulatorAPI, companyAPI } from '../services/api';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const COMPANIES = ['TCS', 'Infosys', 'Accenture', 'Cognizant', 'Capgemini', 'Deloitte', 'EXL'];

const ROUNDS = ['aptitude', 'technical', 'core', 'hr'];
const ROUND_LABELS = ['Round 1: Aptitude', 'Round 2: Technical', 'Round 3: Core Subjects', 'Round 4: HR Assessment'];

function ScoreBar({ label, score, color = 'bg-indigo-500' }) {
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-slate-400">{label}</span>
        <span className="text-white font-medium">{score}%</span>
      </div>
      <div className="h-2 bg-slate-700 rounded-full">
        <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${score}%` }} />
      </div>
    </div>
  );
}

export default function SimulatorPage() {
  const [phase, setPhase] = useState('select'); // select | intro | round | result
  const [selectedCompany, setSelectedCompany] = useState('');
  const [rounds, setRounds] = useState(null);
  const [currentRound, setCurrentRound] = useState(0);
  const [allAnswers, setAllAnswers] = useState({ aptitudeAnswers: [], technicalAnswers: [], coreAnswers: [], hrAnswers: [] });
  const [currentQIdx, setCurrentQIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [hrResponses, setHrResponses] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [finalResult, setFinalResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const startTime = useRef(Date.now());

  const startSimulator = async () => {
    if (!selectedCompany) { toast.error('Please select a company'); return; }
    setLoading(true);
    try {
      const { data } = await simulatorAPI.start(selectedCompany);
      setRounds(data.data.rounds);
      setPhase('intro');
    } catch { toast.error('Failed to start simulator'); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    if (phase !== 'round') return;
    const roundName = ROUNDS[currentRound];
    if (roundName === 'hr') return;
    const dur = rounds[roundName]?.duration * 60 || 1800;
    setTimeLeft(dur);
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) { clearInterval(timer); nextRound(); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase, currentRound]);

  const beginRound = () => {
    setCurrentQIdx(0);
    setAnswers({});
    setHrResponses({});
    setPhase('round');
  };

  const nextRound = () => {
    const roundKey = ROUNDS[currentRound];
    if (roundKey === 'hr') return submitSimulator();

    const roundQs = rounds[roundKey].questions;
    const formatted = roundQs.map(q => ({ questionId: q._id, selectedAnswer: answers[q._id] ?? -1 }));

    setAllAnswers(prev => ({
      ...prev,
      [`${roundKey === 'aptitude' ? 'aptitude' : roundKey === 'technical' ? 'technical' : 'core'}Answers`]: formatted,
    }));

    if (currentRound < ROUNDS.length - 1) {
      setCurrentRound(r => r + 1);
      setPhase('intro');
    }
  };

  const submitHR = async () => {
    const hrFormatted = Object.entries(hrResponses).map(([q, a]) => ({ question: q, answer: a }));
    const timeTaken = Math.round((Date.now() - startTime.current) / 1000);

    setLoading(true);
    try {
      const { data } = await simulatorAPI.submit({
        companyName: selectedCompany,
        aptitudeAnswers: allAnswers.aptitudeAnswers,
        technicalAnswers: allAnswers.technicalAnswers,
        coreAnswers: allAnswers.coreAnswers,
        hrAnswers: hrFormatted,
        timeTaken,
      });
      setFinalResult(data.data);
      setPhase('result');
    } catch { toast.error('Failed to submit simulator'); }
    finally { setLoading(false); }
  };

  // Select company
  if (phase === 'select') {
    return (
      <div className="p-6 max-w-2xl mx-auto">
        <div className="card">
          <div className="w-14 h-14 bg-pink-500/10 rounded-2xl flex items-center justify-center mb-4">
            <Rocket size={28} className="text-pink-400" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Placement Simulator</h1>
          <p className="text-slate-400 mb-6">Experience a full placement drive: 4 rounds including HR. Select your target company to begin.</p>

          <div className="mb-6">
            <label className="label">Select Target Company</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {COMPANIES.map(c => (
                <button
                  key={c}
                  onClick={() => setSelectedCompany(c)}
                  className={`py-3 px-4 rounded-lg border text-sm font-medium transition-all ${
                    selectedCompany === c ? 'border-indigo-500 bg-indigo-500/10 text-white' : 'border-slate-700 text-slate-400 hover:border-slate-500'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-slate-900 rounded-lg p-4 mb-6">
            <p className="text-sm font-medium text-slate-300 mb-3">Simulation includes 4 rounds:</p>
            <div className="space-y-2">
              {ROUND_LABELS.map((r, i) => (
                <div key={r} className="flex items-center gap-2 text-sm text-slate-400">
                  <span className="w-5 h-5 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-300">{i + 1}</span>
                  {r}
                </div>
              ))}
            </div>
          </div>

          <button onClick={startSimulator} disabled={loading || !selectedCompany} className="btn-primary w-full py-3 flex items-center justify-center gap-2">
            <Play size={18} />
            {loading ? 'Loading...' : `Start Simulator for ${selectedCompany || '...'}`}
          </button>
        </div>
      </div>
    );
  }

  // Round intro
  if (phase === 'intro') {
    const roundKey = ROUNDS[currentRound];
    const roundData = rounds[roundKey];
    return (
      <div className="p-6 max-w-xl mx-auto">
        <div className="card text-center py-10">
          <div className="flex justify-center gap-2 mb-6">
            {ROUNDS.map((r, i) => (
              <div key={r} className={`h-2 w-8 rounded-full ${i <= currentRound ? 'bg-indigo-500' : 'bg-slate-700'}`} />
            ))}
          </div>
          <h2 className="text-xl font-bold text-white mb-2">{ROUND_LABELS[currentRound]}</h2>
          <p className="text-slate-400 mb-2">Company: <span className="text-white font-medium">{selectedCompany}</span></p>
          {roundKey !== 'hr' && (
            <p className="text-slate-400 text-sm mb-6">{roundData.questions.length} questions • {roundData.duration} minutes</p>
          )}
          {roundKey === 'hr' && <p className="text-slate-400 text-sm mb-6">6 HR questions • No time limit</p>}
          <button onClick={beginRound} className="btn-primary px-8 py-3 inline-flex items-center gap-2">
            Begin Round <ChevronRight size={18} />
          </button>
        </div>
      </div>
    );
  }

  // Active round
  if (phase === 'round') {
    const roundKey = ROUNDS[currentRound];
    const isHR = roundKey === 'hr';
    const qs = isHR ? rounds.hr.questions : rounds[roundKey].questions;
    const q = qs[currentQIdx];
    const mins = Math.floor(timeLeft / 60);
    const secs = timeLeft % 60;

    if (!q) return null;

    return (
      <div className="p-4 lg:p-6 max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <div>
            <h2 className="font-bold text-white">{ROUND_LABELS[currentRound]}</h2>
            <p className="text-sm text-slate-400">Q{currentQIdx + 1} of {qs.length}</p>
          </div>
          {!isHR && (
            <div className={`flex items-center gap-2 px-4 py-2 rounded-lg font-mono font-bold ${timeLeft < 120 ? 'bg-red-500/20 text-red-400 animate-pulse' : 'bg-slate-800 text-white'}`}>
              <Clock size={16} /> {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
            </div>
          )}
        </div>

        <div className="card">
          <div className="flex items-start gap-3 mb-6">
            <span className="badge bg-indigo-500/20 text-indigo-300 mt-0.5 flex-shrink-0">Q{currentQIdx + 1}</span>
            <p className="text-white font-medium leading-relaxed">{q.questionText}</p>
          </div>

          {isHR ? (
            <textarea
              className="w-full bg-slate-900 border border-slate-600 text-slate-100 rounded-lg p-4 focus:outline-none focus:border-indigo-500 resize-none"
              rows={5}
              placeholder="Type your answer here..."
              value={hrResponses[q.questionText] || ''}
              onChange={e => setHrResponses(prev => ({ ...prev, [q.questionText]: e.target.value }))}
            />
          ) : (
            <div className="space-y-3">
              {q.options?.map((opt, idx) => (
                <button
                  key={idx}
                  onClick={() => setAnswers(prev => ({ ...prev, [q._id]: idx }))}
                  className={`w-full text-left p-4 rounded-lg border transition-all ${
                    answers[q._id] === idx
                      ? 'border-indigo-500 bg-indigo-500/10 text-white'
                      : 'border-slate-700 bg-slate-800/50 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <span className="inline-flex items-center gap-3">
                    <span className={`w-6 h-6 rounded-full border flex items-center justify-center text-xs font-bold flex-shrink-0 ${answers[q._id] === idx ? 'border-indigo-400 bg-indigo-500 text-white' : 'border-slate-600 text-slate-500'}`}>
                      {String.fromCharCode(65 + idx)}
                    </span>
                    {opt}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between mt-4">
          <button
            onClick={() => setCurrentQIdx(i => Math.max(0, i - 1))}
            disabled={currentQIdx === 0}
            className="btn-secondary disabled:opacity-30"
          >← Previous</button>

          {currentQIdx < qs.length - 1 ? (
            <button onClick={() => setCurrentQIdx(i => i + 1)} className="btn-primary">
              Next →
            </button>
          ) : (
            <button
              onClick={isHR ? submitHR : nextRound}
              disabled={loading}
              className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors"
            >
              <Flag size={16} />
              {loading ? 'Submitting...' : currentRound === ROUNDS.length - 1 ? 'Submit All' : 'Complete Round'}
            </button>
          )}
        </div>
      </div>
    );
  }

  // Final result
  if (phase === 'result' && finalResult) {
    const r = finalResult;
    return (
      <div className="p-6 max-w-2xl mx-auto">
        <div className="card">
          <div className="text-center mb-6">
            <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl font-bold ${r.readinessScore >= 70 ? 'bg-emerald-500/20 text-emerald-400' : r.readinessScore >= 50 ? 'bg-yellow-500/20 text-yellow-400' : 'bg-red-500/20 text-red-400'}`}>
              {r.readinessScore}%
            </div>
            <h2 className="text-2xl font-bold text-white mb-1">Simulation Complete!</h2>
            <p className="text-slate-400">{selectedCompany} Readiness Score</p>
            <div className={`inline-flex items-center gap-2 mt-3 px-3 py-1.5 rounded-full text-sm font-medium ${r.passed ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
              {r.passed ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
              {r.passed ? 'Likely to Clear Rounds' : 'Needs More Preparation'}
            </div>
          </div>

          <div className="space-y-3 mb-6">
            <ScoreBar label="Aptitude Score" score={r.aptitudeScore} color="bg-blue-500" />
            <ScoreBar label="Technical Score" score={r.technicalScore} color="bg-green-500" />
            <ScoreBar label="Core Subjects" score={r.coreScore} color="bg-yellow-500" />
          </div>

          <div className="grid grid-cols-2 gap-3 mb-6">
            {r.strengths?.length > 0 && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-3">
                <p className="text-xs text-emerald-400 font-medium mb-2">✓ Strengths</p>
                {r.strengths.slice(0, 4).map(s => <p key={s} className="text-xs text-slate-300">{s}</p>)}
              </div>
            )}
            {r.weaknesses?.length > 0 && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                <p className="text-xs text-red-400 font-medium mb-2">✗ Weaknesses</p>
                {r.weaknesses.slice(0, 4).map(w => <p key={w} className="text-xs text-slate-300">{w}</p>)}
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button onClick={() => { setPhase('select'); setCurrentRound(0); setFinalResult(null); }} className="btn-secondary flex-1">
              Try Again
            </button>
            <button onClick={() => navigate('/analytics')} className="btn-primary flex-1">
              View Full Analytics
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
