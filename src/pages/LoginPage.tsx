import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Flower, LogIn, UserCircle2, Lock, Loader2, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { primarySupabase } from '../supabase';
import { resolveLoginIdentifier } from '../utils/loginIdentifier';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    const resolved = resolveLoginIdentifier(identifier);
    if (!resolved.ok) {
      setError((resolved as any).message);
      return;
    }

    if (!password) {
      setError('Vui lòng nhập mật khẩu.');
      return;
    }

    setLoading(true);
    console.log('--- Bắt đầu đăng nhập ---');
    console.log('Email định danh:', resolved.authEmail);

    try {
      // 1. Đăng nhập vào Supabase
      const { data, error: authError } = await primarySupabase.auth.signInWithPassword({
        email: resolved.authEmail,
        password: password,
      });

      if (authError) {
        console.error('Lỗi Auth:', authError.message);
        if (authError.message === 'Invalid login credentials') {
          setError('Email hoặc mật khẩu không chính xác.');
        } else {
          setError(authError.message);
        }
        setLoading(false);
        return;
      }

      console.log('Đăng nhập Auth thành công. ID:', data.user?.id);

      // 2. Kiểm tra vai trò (Role)
      console.log('Đang truy vấn bảng users...');
      const { data: userData, error: userError } = await primarySupabase
        .from('users')
        .select('roleId, status')
        .eq('id', data.user?.id)
        .single();

      if (userError) {
        console.warn('Không tìm thấy bản ghi trong bảng public.users:', userError.message);
      }

      // Logic chuyển hướng ưu tiên
      const userRole = userData?.roleId || data.user?.user_metadata?.role;
      console.log('Quyền hạn xác định được:', userRole);

      const isAllowed = ['admin', 'super_admin', 'super-admin', 'role-manager'].includes(userRole || '');

      if (isAllowed) {
        if (userData?.status === 'inactive') {
          console.error('Tài khoản bị khóa (status inactive)');
          await primarySupabase.auth.signOut();
          setError('Tài khoản của bạn đang bị tạm khóa.');
          setLoading(false);
          return;
        }

        console.log('Đủ quyền truy cập. Đang chuyển hướng...');
        await new Promise(r => setTimeout(r, 200));
        navigate('/admin');
      } else {
        console.error('Không đủ quyền truy cập. Role:', userRole);
        await primarySupabase.auth.signOut();
        setError('Bạn không có quyền truy cập vào khu vực quản trị.');
      }
    } catch (err: any) {
      console.error('Lỗi ngoại lệ trong login:', err);
      setError(err?.message || 'Đã xảy ra lỗi không mong muốn.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fcfaf8] flex items-center justify-center p-4 font-sans">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white rounded-[2rem] shadow-2xl shadow-orange-100/50 p-8 sm:p-10 border border-orange-50"
      >
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-[#e49b8a] to-[#d58a7a] rounded-3xl mb-6 shadow-xl shadow-orange-100">
            <Flower className="text-white" size={40} />
          </div>
          <h1 className="text-3xl font-bold text-[#5a3a31] mb-2 tracking-tight">Xinh Spa Admin</h1>
          <p className="text-sm text-slate-400">Đăng nhập bằng tài khoản quản trị</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Email, SĐT hoặc Tên đăng nhập</label>
            <div className="relative">
              <UserCircle2 className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-slate-100 bg-slate-50/50 focus:bg-white focus:ring-4 focus:ring-orange-100/50 focus:border-[#e49b8a] outline-none transition-all"
                placeholder="admin hoặc 0901234567"
                required
              />
            </div>
          </div>
          
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Mật khẩu</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-12 pr-12 py-3.5 rounded-2xl border border-slate-100 bg-slate-50/50 focus:bg-white focus:ring-4 focus:ring-orange-100/50 focus:border-[#e49b8a] outline-none transition-all"
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-slate-300 hover:text-slate-500"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-2 text-sm text-red-500 bg-red-50 rounded-xl px-4 py-3 border border-red-100"
            >
              <AlertCircle size={18} className="shrink-0" />
              {error}
            </motion.div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-[#e49b8a] to-[#d58a7a] text-white font-bold py-4 px-6 rounded-2xl hover:opacity-90 transition-all disabled:opacity-60 disabled:cursor-not-allowed shadow-lg shadow-orange-200 active:scale-[0.98]"
          >
            {loading ? <Loader2 className="animate-spin" size={22} /> : <LogIn size={22} />}
            Đăng nhập ngay
          </button>
        </form>

        <div className="mt-12 pt-8 border-t border-slate-50 text-center">
          <p className="text-xs text-slate-300 uppercase tracking-widest font-bold">Bảo mật nội bộ</p>
          <p className="text-[11px] text-slate-300 mt-2 italic">Chỉ dành cho Admin và Super Admin</p>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage;
