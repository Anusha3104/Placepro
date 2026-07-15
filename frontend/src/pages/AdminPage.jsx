import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminAPI, questionAPI, companyAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Users, HelpCircle, Building2, BarChart3, Plus, Trash2,
  Edit2, X, Check, LogOut, Zap, ChevronRight, AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

const QUESTION_TYPES = ['aptitude', 'technical', 'core'];
const CATEGORIES = {
  aptitude: ['Quantitative Aptitude', 'Logical Reasoning', 'Verbal Ability'],
  technical: ['Arrays', 'Strings', 'Linked Lists', 'Stack', 'Queue', 'Trees', 'Graphs', 'Dynamic Programming'],
  core: ['DBMS', 'Operating Systems', 'Computer Networks', 'OOPs', 'SQL'],
};
const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div className="bg-slate-800 border border-slate-700 rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700">
          <h2 className="font-semibold text-white">{title}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white"><X size={20} /></button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, color }) {
  return (
    <div className="card">
      <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center mb-3`}>
        <Icon size={20} className="text-white" />
      </div>
      <div className="text-2xl font-bold text-white">{value}</div>
      <div className="text-sm text-slate-400">{label}</div>
    </div>
  );
}

export default function AdminPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('overview');
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showQModal, setShowQModal] = useState(false);
  const [showCModal, setShowCModal] = useState(false);
  const [editQ, setEditQ] = useState(null);

  const [qForm, setQForm] = useState({
    questionText: '', options: ['', '', '', ''], correctAnswer: 0,
    category: 'Arrays', type: 'technical', difficulty: 'Medium', explanation: '',
  });
  const [cForm, setCForm] = useState({
    companyName: '', aptitudeWeight: 40, codingWeight: 30, coreWeight: 30,
    description: '', difficultyLevel: 'Medium', package: '',
  });

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [a, u, q, c] = await Promise.all([
        adminAPI.getAnalytics(),
        adminAPI.getUsers(),
        questionAPI.getAll({ limit: 100 }),
        companyAPI.getAll(),
      ]);
      setAnalytics(a.data.data);
      setUsers(u.data.data);
      setQuestions(q.data.data);
      setCompanies(c.data.data);
    } catch (e) {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const saveQuestion = async () => {
    if (!qForm.questionText || qForm.options.some(o => !o)) {
      toast.error('Fill all fields and options'); return;
    }
    try {
      if (editQ) {
        await questionAPI.update(editQ._id, qForm);
        toast.success('Question updated');
      } else {
        await questionAPI.create(qForm);
        toast.success('Question added');
      }
      setShowQModal(false);
      setEditQ(null);
      setQForm({ questionText: '', options: ['', '', '', ''], correctAnswer: 0, category: 'Arrays', type: 'technical', difficulty: 'Medium', explanation: '' });
      loadAll();
    } catch { toast.error('Failed to save question'); }
  };

  const deleteQuestion = async (id) => {
    if (!confirm('Delete this question?')) return;
    try {
      await questionAPI.delete(id);
      toast.success('Question deleted');
      loadAll();
    } catch { toast.error('Failed to delete'); }
  };

  const saveCompany = async () => {
    const total = Number(cForm.aptitudeWeight) + Number(cForm.codingWeight) + Number(cForm.coreWeight);
    if (total !== 100) { toast.error('Weights must sum to 100%'); return; }
    try {
      await companyAPI.getAll(); // just to test
      await adminAPI.createCompany(cForm);
      toast.success('Company added');
      setShowCModal(false);
      loadAll();
    } catch { toast.error('Failed to add company'); }
  };

  const deleteUser = async (id) => {
    if (!confirm('Delete this user?')) return;
    try {
      await adminAPI.deleteUser(id);
      toast.success('User deleted');
      loadAll();
    } catch { toast.error('Failed to delete user'); }
  };

  const openEditQ = (q) => {
    setEditQ(q);
    setQForm({ ...q, options: [...q.options] });
    setShowQModal(true);
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'questions', label: 'Questions', icon: HelpCircle },
    { id: 'companies', label: 'Companies', icon: Building2 },
    { id: 'users', label: 'Users', icon: Users },
  ];

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Admin header */}
      <header className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
            <Zap size={16} className="text-white" />
          </div>
          <div>
            <span className="font-bold text-white">PlacePro</span>
            <span className="ml-2 badge bg-purple-500/20 text-purple-300">Admin</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/dashboard" className="btn-secondary text-sm py-1.5 flex items-center gap-1.5">
            Student View <ChevronRight size={14} />
          </Link>
          <button onClick={() => { logout(); navigate('/'); }} className="btn-danger text-sm py-1.5 flex items-center gap-1.5">
            <LogOut size={14} /> Logout
          </button>
        </div>
      </header>

      <div className="p-4 lg:p-6">
        {/* Tabs */}
        <div className="flex gap-1 bg-slate-800 p-1 rounded-lg w-fit mb-6 overflow-x-auto">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all whitespace-nowrap ${tab === id ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              <Icon size={15} /> {label}
            </button>
          ))}
        </div>

        {loading && <div className="text-slate-400 text-center py-10 animate-pulse">Loading...</div>}

        {/* OVERVIEW */}
        {!loading && tab === 'overview' && analytics && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard label="Total Students" value={analytics.totalUsers} icon={Users} color="bg-indigo-600" />
              <StatCard label="Questions" value={analytics.totalQuestions} icon={HelpCircle} color="bg-green-600" />
              <StatCard label="Test Results" value={analytics.totalResults} icon={BarChart3} color="bg-yellow-600" />
              <StatCard label="Companies" value={analytics.totalCompanies} icon={Building2} color="bg-pink-600" />
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              <div className="card">
                <h3 className="font-medium text-slate-300 mb-3">Questions by Type</h3>
                <div className="space-y-2">
                  {analytics.questionsByType?.map(({ _id, count }) => (
                    <div key={_id} className="flex items-center justify-between">
                      <span className="text-slate-400 text-sm capitalize">{_id}</span>
                      <div className="flex items-center gap-3">
                        <div className="w-32 h-2 bg-slate-700 rounded-full overflow-hidden">
                          <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${(count / analytics.totalQuestions) * 100}%` }} />
                        </div>
                        <span className="text-white text-sm font-medium w-8 text-right">{count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card">
                <h3 className="font-medium text-slate-300 mb-3">Recent Registrations</h3>
                <div className="space-y-2">
                  {analytics.recentUsers?.map(u => (
                    <div key={u._id} className="flex items-center gap-3 py-1.5">
                      <div className="w-8 h-8 bg-indigo-600/30 rounded-full flex items-center justify-center text-indigo-300 text-sm font-bold">
                        {u.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-white text-sm">{u.name}</p>
                        <p className="text-slate-500 text-xs">{u.college} • {u.branch}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* QUESTIONS */}
        {!loading && tab === 'questions' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-white">{questions.length} Questions</h2>
              <button onClick={() => { setEditQ(null); setShowQModal(true); }} className="btn-primary flex items-center gap-2 text-sm">
                <Plus size={16} /> Add Question
              </button>
            </div>

            {/* Filter by type */}
            <div className="flex gap-2 flex-wrap">
              {['all', ...QUESTION_TYPES].map(t => (
                <button key={t} onClick={() => {/* filter logic */}} className="badge bg-slate-700 text-slate-300 cursor-pointer capitalize hover:bg-slate-600 transition-colors">
                  {t}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              {questions.slice(0, 50).map(q => (
                <div key={q._id} className="card py-3 px-4 flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium truncate">{q.questionText}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="badge bg-slate-700 text-slate-400 text-xs capitalize">{q.type}</span>
                      <span className="badge bg-slate-700 text-slate-400 text-xs">{q.category}</span>
                      <span className={`badge text-xs ${q.difficulty === 'Easy' ? 'bg-emerald-500/20 text-emerald-400' : q.difficulty === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-red-500/20 text-red-400'}`}>{q.difficulty}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button onClick={() => openEditQ(q)} className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-blue-400/10 rounded-lg transition-colors">
                      <Edit2 size={15} />
                    </button>
                    <button onClick={() => deleteQuestion(q._id)} className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* COMPANIES */}
        {!loading && tab === 'companies' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-white">{companies.length} Companies</h2>
              <button onClick={() => setShowCModal(true)} className="btn-primary flex items-center gap-2 text-sm">
                <Plus size={16} /> Add Company
              </button>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {companies.map(c => (
                <div key={c._id} className="card">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-white">{c.companyName}</h3>
                    <span className={`badge text-xs ${c.difficultyLevel === 'Easy' ? 'bg-emerald-500/20 text-emerald-400' : c.difficultyLevel === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-red-500/20 text-red-400'}`}>{c.difficultyLevel}</span>
                  </div>
                  {c.package && <p className="text-xs text-slate-500 mb-3">Package: {c.package}</p>}
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between text-slate-400"><span>Aptitude Weight</span><span className="text-white">{c.aptitudeWeight}%</span></div>
                    <div className="flex justify-between text-slate-400"><span>Coding Weight</span><span className="text-white">{c.codingWeight}%</span></div>
                    <div className="flex justify-between text-slate-400"><span>Core Weight</span><span className="text-white">{c.coreWeight}%</span></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* USERS */}
        {!loading && tab === 'users' && (
          <div className="space-y-4">
            <h2 className="font-semibold text-white">{users.length} Registered Students</h2>
            <div className="card p-0 overflow-hidden">
              <table className="w-full text-sm">
                <thead className="border-b border-slate-700">
                  <tr>
                    {['Name', 'Email', 'College', 'Branch', 'Year', 'Actions'].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-slate-400 font-medium">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {users.map(u => (
                    <tr key={u._id} className="hover:bg-slate-700/30 transition-colors">
                      <td className="px-4 py-3 text-white">{u.name}</td>
                      <td className="px-4 py-3 text-slate-400">{u.email}</td>
                      <td className="px-4 py-3 text-slate-400">{u.college}</td>
                      <td className="px-4 py-3 text-slate-400">{u.branch}</td>
                      <td className="px-4 py-3 text-slate-400">{u.graduationYear}</td>
                      <td className="px-4 py-3">
                        <button onClick={() => deleteUser(u._id)} className="p-1 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded transition-colors">
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {users.length === 0 && <p className="text-center py-8 text-slate-500">No students registered yet</p>}
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Question Modal */}
      {showQModal && (
        <Modal title={editQ ? 'Edit Question' : 'Add Question'} onClose={() => { setShowQModal(false); setEditQ(null); }}>
          <div className="space-y-4">
            <div>
              <label className="label">Question Type</label>
              <select className="input-field" value={qForm.type} onChange={e => setQForm({ ...qForm, type: e.target.value, category: CATEGORIES[e.target.value][0] })}>
                {QUESTION_TYPES.map(t => <option key={t} value={t} className="capitalize">{t}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Category</label>
              <select className="input-field" value={qForm.category} onChange={e => setQForm({ ...qForm, category: e.target.value })}>
                {CATEGORIES[qForm.type]?.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Difficulty</label>
              <select className="input-field" value={qForm.difficulty} onChange={e => setQForm({ ...qForm, difficulty: e.target.value })}>
                {DIFFICULTIES.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Question Text</label>
              <textarea className="input-field resize-none" rows={3} value={qForm.questionText} onChange={e => setQForm({ ...qForm, questionText: e.target.value })} placeholder="Enter the question..." />
            </div>
            <div>
              <label className="label">Options (select correct answer)</label>
              <div className="space-y-2">
                {qForm.options.map((opt, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setQForm({ ...qForm, correctAnswer: i })}
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${qForm.correctAnswer === i ? 'border-emerald-500 bg-emerald-500' : 'border-slate-600'}`}
                    >
                      {qForm.correctAnswer === i && <Check size={12} className="text-white" />}
                    </button>
                    <input
                      className="input-field"
                      placeholder={`Option ${String.fromCharCode(65 + i)}`}
                      value={opt}
                      onChange={e => {
                        const opts = [...qForm.options];
                        opts[i] = e.target.value;
                        setQForm({ ...qForm, options: opts });
                      }}
                    />
                  </div>
                ))}
              </div>
              <p className="text-xs text-slate-500 mt-1">Click the circle to mark the correct answer</p>
            </div>
            <div>
              <label className="label">Explanation (optional)</label>
              <input className="input-field" value={qForm.explanation} onChange={e => setQForm({ ...qForm, explanation: e.target.value })} placeholder="Brief explanation of the answer" />
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={() => { setShowQModal(false); setEditQ(null); }} className="btn-secondary flex-1">Cancel</button>
              <button onClick={saveQuestion} className="btn-primary flex-1">{editQ ? 'Update' : 'Add Question'}</button>
            </div>
          </div>
        </Modal>
      )}

      {/* Add Company Modal */}
      {showCModal && (
        <Modal title="Add Company" onClose={() => setShowCModal(false)}>
          <div className="space-y-4">
            <div>
              <label className="label">Company Name</label>
              <input className="input-field" value={cForm.companyName} onChange={e => setCForm({ ...cForm, companyName: e.target.value })} placeholder="e.g. Wipro" />
            </div>
            <div>
              <label className="label">Description</label>
              <textarea className="input-field resize-none" rows={2} value={cForm.description} onChange={e => setCForm({ ...cForm, description: e.target.value })} />
            </div>
            <div>
              <label className="label">Package (optional)</label>
              <input className="input-field" value={cForm.package} onChange={e => setCForm({ ...cForm, package: e.target.value })} placeholder="e.g. 4-8 LPA" />
            </div>
            <div>
              <label className="label">Difficulty Level</label>
              <select className="input-field" value={cForm.difficultyLevel} onChange={e => setCForm({ ...cForm, difficultyLevel: e.target.value })}>
                {DIFFICULTIES.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="label text-xs">Aptitude %</label>
                <input type="number" className="input-field" value={cForm.aptitudeWeight} onChange={e => setCForm({ ...cForm, aptitudeWeight: Number(e.target.value) })} min={0} max={100} />
              </div>
              <div>
                <label className="label text-xs">Coding %</label>
                <input type="number" className="input-field" value={cForm.codingWeight} onChange={e => setCForm({ ...cForm, codingWeight: Number(e.target.value) })} min={0} max={100} />
              </div>
              <div>
                <label className="label text-xs">Core %</label>
                <input type="number" className="input-field" value={cForm.coreWeight} onChange={e => setCForm({ ...cForm, coreWeight: Number(e.target.value) })} min={0} max={100} />
              </div>
            </div>
            {(Number(cForm.aptitudeWeight) + Number(cForm.codingWeight) + Number(cForm.coreWeight)) !== 100 && (
              <div className="flex items-center gap-2 text-yellow-400 text-xs bg-yellow-500/10 px-3 py-2 rounded-lg border border-yellow-500/20">
                <AlertCircle size={14} /> Weights must sum to 100% (currently {Number(cForm.aptitudeWeight) + Number(cForm.codingWeight) + Number(cForm.coreWeight)}%)
              </div>
            )}
            <div className="flex gap-3 pt-2">
              <button onClick={() => setShowCModal(false)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={saveCompany} className="btn-primary flex-1">Add Company</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
