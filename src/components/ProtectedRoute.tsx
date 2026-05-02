import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { primarySupabase } from '../supabase';
import { Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);

  const validateRole = async (user: any): Promise<boolean> => {
    if (!user) return false;
    console.log('--- Kiểm tra quyền hạn ProtectedRoute ---');

    // 1. Ưu tiên kiểm tra metadata trước (Cực nhanh, không cần đợi DB)
    const metadataRole = user.user_metadata?.role;
    console.log('Metadata Role:', metadataRole);
    if (metadataRole === 'admin' || metadataRole === 'super_admin' || metadataRole === 'super-admin') {
      console.log('=> Chấp nhận qua Metadata');
      return true;
    }

    try {
      // 2. Nếu metadata không có, mới kiểm tra database
      console.log('Đang kiểm tra database cho User ID:', user.id);
      const { data: userData, error } = await primarySupabase
        .from('users')
        .select('roleId, status')
        .eq('id', user.id)
        .single();

      if (error) {
        console.warn('Lỗi hoặc không tìm thấy user trong DB:', error.message);
      }

      if (userData) {
        console.log('Dữ liệu User từ DB:', userData);
        const rid = userData.roleId;
        if (userData.status === 'active' && 
           (rid === 'super-admin' || rid === 'super_admin' || rid === 'role-manager' || rid === 'admin')) {
          console.log('=> Chấp nhận qua Database');
          return true;
        }
      }
    } catch (err) {
      console.error('Lỗi ngoại lệ khi check role:', err);
    }

    console.warn('=> Từ chối truy cập');
    return false;
  };

  useEffect(() => {
    let isMounted = true;

    const checkAuth = async () => {
      try {
        const { data: { session } } = await primarySupabase.auth.getSession();
        if (isMounted) {
          if (session) {
            const isAuth = await validateRole(session.user);
            setAuthorized(isAuth);
          } else {
            setAuthorized(false);
          }
          setLoading(false);
        }
      } catch (err) {
        console.error('Auth check error:', err);
        if (isMounted) setLoading(false);
      }
    };

    checkAuth();

    const { data: { subscription } } = primarySupabase.auth.onAuthStateChange(async (_event, session) => {
      if (isMounted) {
        if (session) {
          const isAuth = await validateRole(session.user);
          setAuthorized(isAuth);
        } else {
          setAuthorized(false);
        }
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fcfaf8]">
        <Loader2 className="animate-spin text-[#b57362]" size={40} />
      </div>
    );
  }

  if (!authorized) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
