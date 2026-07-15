import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { userAPI } from '../services/api';
import { User, Save, GraduationCap, Building, GitBranch } from 'lucide-react';
import toast from 'react-hot-toast';

const branches = ['Computer Science', 'Information Technology', 'Electronics & Communication', 'Electrical Engineering', 'Mechanical Engineering', 'Civil Engineering', 'Other'];
const companies = ['TCS', 'Infosys', 'Accenture', 'Cognizant', 'Capgemini', 'Deloitte', 'EXL'];

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    college: user?.college || '',
    branch: user?.branch || '',
    graduationYear: user?.graduationYear || 2025,
    targetCompanies: user?.targetCompanies || [],
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await userAPI.updateProfile(form);
      updateUser(data.data);
      toast.success('Profile updated successfully!');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const toggleCompany = (c) => {
    setForm(prev => ({
      ...prev,
      targetCompanies: prev.targetCompanies.includes(c)
        ? prev.targetCompanies.filter(x => x !== c)
        : [...prev.targetCompanies, c],
    }));
  };

  return (
    <div className="p-4 lg:p-6 max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Profile</h1>
        <p className="text-slate-400 text-sm">Manage your account details</p>
      </div>

      {/* Avatar card */}
      <div className="card flex items-center gap-4 mb-6">
        <div className="w-16 h-16 bg-indigo-600 rounded-full flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
          {user?.name?.charAt(0).toUpperCase()}
        </div>
        <div>
          <h2 className="text-lg font-semibold text-white">{user?.name}</h2>
          <p className="text-slate-400 text-sm">{user?.email}</p>
          <span className={`badge mt-1 ${user?.role === 'admin' ? 'bg-purple-500/20 text-purple-300' : 'bg-emerald-500/20 text-emerald-300'}`}>
            {user?.role}
          </span>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        <div className="card space-y-4">
          <h3 className="font-medium text-slate-300 flex items-center gap-2"><User size={16} /> Personal Info</h3>

          <div>
            <label className="label">Full Name</label>
            <input type="text" className="input-field" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <label className="label flex items-center gap-1.5"><Building size={13} /> College / University</label>
            <input type="text" className="input-field" value={form.college} onChange={e => setForm({ ...form, college: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label flex items-center gap-1.5"><GitBranch size={13} /> Branch</label>
              <select className="input-field" value={form.branch} onChange={e => setForm({ ...form, branch: e.target.value })}>
                {branches.map(b => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
            <div>
              <label className="label flex items-center gap-1.5"><GraduationCap size={13} /> Grad Year</label>
              <select className="input-field" value={form.graduationYear} onChange={e => setForm({ ...form, graduationYear: Number(e.target.value) })}>
                {[2024, 2025, 2026, 2027, 2028].map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="font-medium text-slate-300 mb-3">Target Companies</h3>
          <p className="text-xs text-slate-500 mb-3">Select companies you're preparing for</p>
          <div className="flex flex-wrap gap-2">
            {companies.map(c => (
              <button
                key={c}
                type="button"
                onClick={() => toggleCompany(c)}
                className={`px-3 py-1.5 rounded-full text-sm border transition-all ${
                  form.targetCompanies.includes(c)
                    ? 'border-indigo-500 bg-indigo-500/10 text-indigo-300'
                    : 'border-slate-700 text-slate-400 hover:border-slate-500'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
          <Save size={16} />
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}
