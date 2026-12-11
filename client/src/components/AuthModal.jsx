import { useState } from 'react';
import { X } from 'lucide-react';
import api from '../services/api';

export default function AuthModal({ isOpen, onClose, user, setUser }) {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const payload = isRegister ? form : { email: form.email, password: form.password };
      const res = await api.post(endpoint, payload);
      if (res.data.success) {
        setUser(res.data.user);
        setForm({ name: '', email: '', phone: '', password: '' });
        onClose();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await api.post('/auth/logout');
    setUser(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white border border-[#e7d8ce] w-full max-w-md p-8 relative shadow-lg" onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="absolute right-5 top-5 text-[#6e5252] hover:text-black">
          <X size={20} />
        </button>

        {user ? (
          <div className="text-center py-4 space-y-2">
            <p className="text-[10px] tracking-[2.5px] text-[#1f1414] uppercase font-semibold">Client Account</p>
            <h3 className="font-luxury text-2xl text-[#1f1414]">{user.name}</h3>
            <p className="text-xs text-[#785e5e]">{user.email}</p>
            {user.phone && <p className="text-xs text-[#785e5e]">{user.phone}</p>}
            <button
              onClick={handleLogout}
              className="mt-6 w-full bg-[#46352f] hover:bg-[#322521] text-white py-3.5 text-[10px] tracking-[2px] uppercase transition"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <>
            <div className="text-center mb-6">
              <p className="text-[10px] tracking-[2.5px] text-[#1f1414] uppercase font-semibold">
                {isRegister ? 'Create Account' : 'Client Login'}
              </p>
              <h3 className="font-luxury text-2xl text-[#1f1414] mt-1">
                {isRegister ? 'Join Richa Prive' : 'Welcome Back'}
              </h3>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs text-center">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {isRegister && (
                <>
                  <input
                    type="text" required placeholder="Full Name *"
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                    className="w-full border border-[#ebd8d8] p-3 text-xs bg-white outline-none focus:border-[#a66e65]"
                  />
                  <input
                    type="tel" placeholder="Phone Number"
                    value={form.phone}
                    onChange={e => setForm({ ...form, phone: e.target.value })}
                    className="w-full border border-[#ebd8d8] p-3 text-xs bg-white outline-none focus:border-[#a66e65]"
                  />
                </>
              )}

              <input
                type="email" required placeholder="Email Address *"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                className="w-full border border-[#ebd8d8] p-3 text-xs bg-white outline-none focus:border-[#a66e65]"
              />

              <input
                type="password" required placeholder="Password (min 8 characters) *"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                className="w-full border border-[#ebd8d8] p-3 text-xs bg-white outline-none focus:border-[#a66e65]"
              />

              <button
                type="submit" disabled={loading}
                className="w-full bg-[#7f1d1d] text-white font-medium hover:bg-[#991b1b] text-white py-3.5 text-[10px] tracking-[2px] uppercase transition"
              >
                {loading ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
              </button>
            </form>

            <p className="text-center text-xs text-[#785e5e] mt-5">
              {isRegister ? 'Already have an account?' : 'New to Richa Diamond & Jewellery?'}{' '}
              <button
                type="button"
                onClick={() => { setIsRegister(!isRegister); setError(''); }}
                className="text-[#1f1414] font-semibold underline"
              >
                {isRegister ? 'Sign In' : 'Register'}
              </button>
            </p>
          </>
        )}
      </div>
    </div>
  );
}





