import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Zap, AlertCircle, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

const branches = ['Computer Science', 'Information Technology', 'Electronics & Communication', 'Electrical Engineering', 'Mechanical Engineering', 'Civil Engineering', 'Chemical Engineering', 'Other'];
const years = [2024, 2025, 2026, 2027, 2028];

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', college: '', branch: '', graduationYear: 2025 });
  const [error, setError] = useState('');
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
    const result = await register(form);
    if (result.success) {
      toast.success('Account created! Welcome to PlacePro');
      navigate('/dashboard');
    } else {
      setError(result.error);
    }
  };

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 py-12">
      <div className="w-full max-w-lg">
        <Link to="/" className="flex items-center justify-center gap-2 mb-8">
          <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center">
            <Zap size={20} className="text-white" />
          </div>
          <span className="text-xl font-bold text-white">PlacePro</span>
        </Link>

        <div className="card">
          <h1 className="text-2xl font-bold text-white mb-1">Create your account</h1>
          <p className="text-slate-400 text-sm mb-6">Start your placement preparation journey</p>

          {error && (
            <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-lg mb-5 text-sm">
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="label">Full Name</label>
                <input type="text" className="input-field" placeholder="John Doe" value={form.name} onChange={update('name')} required />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Email</label>
                <input type="email" className="input-field" placeholder="john@college.edu" value={form.email} onChange={update('email')} required />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Password</label>
                <input type="password" className="input-field" placeholder="At least 6 characters" value={form.password} onChange={update('password')} required />
              </div>
              <div className="sm:col-span-2">
                <label className="label">College / University</label>
                <input type="text" className="input-field" placeholder="IIT Delhi" value={form.college} onChange={update('college')} required />
              </div>
              <div>
                <label className="label">Branch</label>
                <select className="input-field" value={form.branch} onChange={update('branch')} required>
                  <option value="">Select branch</option>
                  {branches.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Graduation Year</label>
                <select className="input-field" value={form.graduationYear} onChange={(e) => setForm({ ...form, graduationYear: Number(e.target.value) })} required>
                  {years.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-3 mt-2">
              {loading ? 'Creating account...' : <>Create Account <ArrowRight size={16} /></>}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-medium">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
