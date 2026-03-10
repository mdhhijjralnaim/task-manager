'use client';

import { useState, FormEvent, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Eye, EyeOff, ListTodo, ArrowRight, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);

    try {
      await login({ email, password });
      toast.success('Welcome back!');
      const redirectTo = searchParams.get('redirect') || '/dashboard';
      router.push(redirectTo);
    } catch (err: any) {
      console.error('Login error:', err);
      const msg = err.response?.data?.message || 'Invalid email or password';
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const setDemoCredentials = () => {
    setEmail('admin@taskmanager.test');
    setPassword('password');
    toast.info('Demo credentials filled');
  };

  return (
    <div className="w-full max-w-[440px]">
      {/* Logo Section */}
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="w-14 h-14 bg-[#165DFF] rounded-[20px] flex items-center justify-center shadow-2xl shadow-[#165DFF]/30 mb-4">
            <ListTodo className="w-7 h-7 text-white" />
          </div>
          <h1 className="font-bold text-2xl text-slate-900 tracking-tight">TaskManager</h1>
          <p className="text-slate-500 font-medium text-sm mt-1">Professional Task Management Platform</p>
        </div>

        {/* Login Card */}
        <div className="bg-white p-8 lg:p-10 rounded-[40px] shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-slate-100 relative overflow-hidden">
          <div className="mb-8 text-center lg:text-left">
            <h2 className="text-slate-900 text-xl font-black tracking-tight mb-2">Welcome Back</h2>
            <p className="text-slate-500 text-sm font-medium">Sign in to access your professional dashboard</p>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {errorMessage && (
              <div className="p-3 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3 animate-in fade-in slide-in-from-top-1">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <p className="text-xs text-red-600 font-medium leading-snug">{errorMessage}</p>
              </div>
            )}

            <div className="space-y-2">
              <label htmlFor="email" className="block text-slate-800 text-sm font-bold ml-1">Email Address</label>
              <input 
                type="email" 
                id="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com" 
                required
                className="w-full px-6 py-4 border border-slate-200 rounded-full text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-[#165DFF]/10 focus:border-[#165DFF] transition-all duration-200 bg-slate-50/50"
              />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between px-1">
                <label htmlFor="password" className="block text-slate-800 text-sm font-bold">Password</label>
                <button type="button" className="text-[#165DFF] text-xs font-bold hover:underline">Forgot password?</button>
              </div>
              <div className="relative">
                <input 
                  type={showPassword ? 'text' : 'password'} 
                  id="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••" 
                  required
                  className="w-full px-6 py-4 pr-14 border border-slate-200 rounded-full text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-[#165DFF]/10 focus:border-[#165DFF] transition-all duration-200 bg-slate-50/50"
                />
                <button 
                  type="button" 
                  onClick={() => setShowPassword(!showPassword)} 
                  className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
            
            <div className="flex items-center px-1">
              <label className="flex items-center gap-2 cursor-pointer group">
                <div className="relative flex items-center">
                  <input type="checkbox" className="peer h-4 w-4 cursor-pointer appearance-none rounded border border-slate-300 checked:bg-[#165DFF] checked:border-[#165DFF] transition-all" />
                  <span className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-white opacity-0 peer-checked:opacity-100">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor" stroke="currentColor" strokeWidth="1"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"></path></svg>
                  </span>
                </div>
                <span className="text-slate-600 text-xs font-semibold group-hover:text-[#165DFF] transition-colors">Remember me</span>
              </label>
            </div>
            
            <button 
              type="submit" 
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-[#165DFF] text-white rounded-full font-bold shadow-xl shadow-[#165DFF]/30 hover:bg-[#0E4BD9] active:scale-[0.98] transition-all duration-200 disabled:opacity-70 text-base"
            >
              {loading ? 'Authenticating...' : 'Sign In'}
              {!loading && <ArrowRight className="w-5 h-5" />}
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-slate-100 text-center">
            <button 
               onClick={setDemoCredentials}
               className="w-full flex items-center justify-center gap-2.5 px-6 py-3.5 border border-slate-200 rounded-full text-slate-700 font-bold hover:bg-slate-50 transition-all duration-200 bg-white shadow-sm text-sm"
            >
              <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
              Fill Demo Credentials
            </button>
          </div>
        </div>
      </div>
  );
}

export default function LoginPage() {
  return (
    <div className="h-screen overflow-hidden bg-[#F8FAFC] flex flex-col items-center justify-center p-4 selection:bg-[#165DFF]/10">
      <Suspense fallback={<div className="animate-pulse w-full max-w-[440px] h-[500px] bg-white rounded-[40px] opacity-50" />}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
