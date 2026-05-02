import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, FileText, Settings, Star, CheckCircle,
  Plus, Trash2, Edit, Save, MoreVertical,
  ArrowLeft, Loader2, LogOut, Flame,
  Map, Layout, Image, Calendar, User, MessageSquare, Clock, Search
} from 'lucide-react';
import { primarySupabase } from '../supabase';
import { TABLES } from '../constants/tables';
import { ConfirmDialog, NoticeModal } from '../components/ui/FeedbackUI';
import { useProcessing } from '../context/ProcessingContext';
import { deleteImage } from '../services/imageUpload';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { vi } from 'date-fns/locale/vi';

// --- Components ---

import { MediaUploadField } from '../components/ui/MediaUploadField';


const StatusBadge = ({ status }: { status: string }) => {
  const config: Record<string, { label: string; color: string }> = {
    'new': { label: 'Mới', color: 'bg-blue-100 text-blue-700' },
    'processing': { label: 'Đang xử lý', color: 'bg-orange-100 text-orange-700' },
    'completed': { label: 'Đã xử lý xong', color: 'bg-green-100 text-green-700' },
    'cancelled': { label: 'Hủy', color: 'bg-rose-100 text-rose-700' },
  };
  const item = config[status] || { label: status, color: 'bg-gray-100 text-gray-700' };
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${item.color}`}>
      {item.label}
    </span>
  );
};

// --- Main Admin Component ---

export default function AdminPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => typeof window !== 'undefined' && window.innerWidth >= 1024);

  // Feedback States
  const [confirm, setConfirm] = useState<{ open: boolean; title: string; message: string; onConfirm: () => void; isLoading?: boolean }>({
    open: false, title: '', message: '', onConfirm: () => { }
  });
  const [notice, setNotice] = useState<{ open: boolean; type: 'success' | 'error'; title: string; message: string }>({
    open: false, type: 'success', title: '', message: ''
  });

  const showNotice = (title: string, message: string, type: 'success' | 'error' = 'success') => {
    setNotice({ open: true, title, message, type });
  };

  const handleLogout = async () => {
    await primarySupabase.auth.signOut();
    navigate('/login');
  };

  const menuItems = [
    { path: '/admin', icon: LayoutDashboard, label: 'Bảng điều khiển', exact: true },
    { path: '/admin/content', icon: Layout, label: 'Nội dung Trang chủ' },
    { path: '/admin/services', icon: FileText, label: 'Quản lý Dịch vụ' },
    { path: '/admin/combos', icon: Flame, label: 'Combo Dịch vụ' },
    { path: '/admin/roadmap', icon: Map, label: 'Lộ trình điều trị' },
    { path: '/admin/results', icon: Image, label: 'Kết quả Trước & Sau' },
    { path: '/admin/testimonials', icon: Star, label: 'Khách hàng tin tưởng' },
    { path: '/admin/leads', icon: Users, label: 'Khách hàng liên hệ' },
    { path: '/admin/settings', icon: Settings, label: 'Cấu hình hệ thống' },
  ];

  return (
    <div className="flex h-screen bg-[#f8fafc] overflow-hidden font-sans text-slate-900">
      <ConfirmDialog {...confirm} onCancel={() => setConfirm(c => ({ ...c, open: false }))} />
      <NoticeModal {...notice} onClose={() => setNotice(n => ({ ...n, open: false }))} />

      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-20 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`absolute lg:relative inset-y-0 left-0 ${isSidebarOpen ? 'w-64 translate-x-0' : 'w-64 -translate-x-full lg:translate-x-0 lg:w-20'} bg-white border-r border-slate-200 transition-transform lg:transition-all duration-300 flex flex-col shadow-sm z-30`}>
        <div className="p-6 flex items-center justify-between border-b border-slate-50">
          {isSidebarOpen ? (
            <span className="text-xl font-bold bg-gradient-to-r from-[#b57362] to-[#d58a7a] bg-clip-text text-transparent whitespace-nowrap">
              Xinh Spa Admin
            </span>
          ) : (
            <span className="text-xl font-bold text-[#b57362]">X</span>
          )}
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = item.exact
              ? location.pathname === item.path
              : location.pathname.startsWith(item.path);

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-200 group ${isActive
                  ? 'bg-orange-50 text-[#b57362] shadow-sm ring-1 ring-orange-100'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                  }`}
              >
                <item.icon size={20} className={isActive ? 'text-[#b57362]' : 'group-hover:text-slate-800'} />
                {isSidebarOpen && <span className="font-medium whitespace-nowrap">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <Link to="/" className="flex items-center gap-2 text-sm text-slate-400 hover:text-slate-800 transition-colors">
            <ArrowLeft size={16} />
            {isSidebarOpen && <span>Về Landing Page</span>}
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center px-8 justify-between sticky top-0 z-20">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 lg:hidden"
            >
              <MoreVertical size={20} />
            </button>
            <h2 className="text-lg font-semibold text-slate-800">
              {menuItems.find(i => location.pathname === i.path || (i.path !== '/admin' && location.pathname.startsWith(i.path)))?.label || 'Bảng điều khiển'}
            </h2>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex flex-col items-end hidden sm:flex">
              <span className="text-sm font-bold text-slate-700">Quản trị viên</span>
              <span className="text-xs text-slate-400">admin@xinhspa.com</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleLogout}
                className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all group"
                title="Đăng xuất"
              >
                <LogOut size={22} />
              </button>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-100 to-orange-200 border-2 border-white shadow-sm flex items-center justify-center text-[#b57362] font-bold">
                A
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-7xl mx-auto">
            <Routes>
              <Route path="/" element={<DashboardView />} />
              <Route path="/content" element={<PageContentManager showNotice={showNotice} setConfirm={setConfirm} />} />
              <Route path="/services" element={<ServicesManager showNotice={showNotice} setConfirm={setConfirm} />} />
              <Route path="/combos" element={<CombosManager showNotice={showNotice} setConfirm={setConfirm} />} />
              <Route path="/roadmap" element={<RoadmapManager showNotice={showNotice} setConfirm={setConfirm} />} />
              <Route path="/results" element={<ResultsManager showNotice={showNotice} setConfirm={setConfirm} />} />
              <Route path="/testimonials" element={<TestimonialsManager showNotice={showNotice} setConfirm={setConfirm} />} />
              <Route path="/leads" element={<LeadsManager showNotice={showNotice} />} />
              <Route path="/settings" element={<SettingsManager showNotice={showNotice} />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
}

function DashboardView() {
  const [stats, setStats] = useState({ services: 0, testimonials: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      const { count: sCount } = await primarySupabase.from(TABLES.SERVICES).select('*', { count: 'exact', head: true }).eq('"isDeleted"', false);
      const { count: tCount } = await primarySupabase.from(TABLES.TESTIMONIALS).select('*', { count: 'exact', head: true });
      setStats({ services: sCount || 0, testimonials: tCount || 0 });
    };
    fetchStats();
  }, []);

  const cards = [
    { label: 'Dịch vụ đang chạy', value: stats.services, color: 'text-blue-600', bg: 'bg-blue-50', icon: FileText },
    { label: 'Đánh giá từ khách', value: stats.testimonials, color: 'text-orange-600', bg: 'bg-orange-50', icon: Star },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-6">
        {cards.map((card, i) => (
          <div key={i} className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 flex items-center gap-6 transition-all hover:shadow-xl hover:-translate-y-1">
            <div className={`w-16 h-16 ${card.bg} ${card.color} rounded-2xl flex items-center justify-center shadow-inner`}>
              <card.icon size={32} />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">{card.label}</p>
              <p className="text-4xl font-black text-slate-900">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-50/30 rounded-full -mr-32 -mt-32 blur-3xl -z-0"></div>
        <div className="relative z-10">
          <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
            <CheckCircle className="text-green-500" size={24} /> Trạng thái hệ thống
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 bg-slate-50 border border-slate-100 rounded-2xl">
              <p className="text-sm font-bold text-slate-700 mb-2">Đồng bộ Landing Page</p>
              <div className="flex items-center gap-2 text-green-600 text-xs font-bold uppercase">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                Đã kết nối với prefix: {TABLES.PREFIX}
              </div>
            </div>
            <div className="p-5 bg-slate-50 border border-slate-100 rounded-2xl">
              <p className="text-sm font-bold text-slate-700 mb-2">Supabase Database</p>
              <div className="flex items-center gap-2 text-blue-600 text-xs font-bold uppercase">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                Trạng thái: Hoạt động
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PageContentManager({ showNotice, setConfirm }: { showNotice: any, setConfirm: any }) {
  const { withProcessing } = useProcessing();
  const [heroData, setHeroData] = useState<any>(null);

  useEffect(() => {
    const fetchHero = async () => {
      const { data } = await primarySupabase.from(TABLES.HERO).select('*').eq('id', 'global').maybeSingle();
      if (data) setHeroData(data);
      else setHeroData({ title: '', subtitle: '', button_text: '', bg_url: '' });
    };
    fetchHero();
  }, []);

  const handleSave = async () => {
    withProcessing(async () => {
      const { error } = await primarySupabase.from(TABLES.HERO).upsert({ id: 'global', ...heroData });
      if (error) throw error;
      showNotice('Thành công', 'Cập nhật giao diện trang chủ thành công!');
    }, 'Đang lưu cấu hình...');
  };
  if (!heroData) return <div className="p-20 text-center"><Loader2 className="animate-spin inline text-slate-300" size={40} /></div>;

  return (
    <div className="space-y-8 max-w-4xl animate-in fade-in duration-500">
      <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-100">
        <h3 className="text-2xl font-bold text-slate-800 mb-8 flex items-center gap-3">
          <Layout size={32} className="text-[#b57362]" /> Cấu hình Hero Section
        </h3>

        <div className="space-y-8">
          <div className="space-y-4">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest block">Tiêu đề chính (H1)</label>
            <textarea
              rows={2}
              value={heroData.title || ''}
              onChange={e => setHeroData({ ...heroData, title: e.target.value })}
              className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-orange-100/50 outline-none transition-all font-bold text-lg text-slate-800"
            />
          </div>
          <div className="space-y-4">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest block">Tiêu đề phụ (Subtitle)</label>
            <textarea
              rows={3}
              value={heroData.subtitle || ''}
              onChange={e => setHeroData({ ...heroData, subtitle: e.target.value })}
              className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-orange-100/50 outline-none transition-all text-slate-600 leading-relaxed"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest block">Chữ trên nút hành động</label>
              <input
                type="text"
                value={heroData.button_text || ''}
                onChange={e => setHeroData({ ...heroData, button_text: e.target.value })}
                className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold"
              />
            </div>
            <MediaUploadField
              value={heroData.bg_url || ''}
              onChange={(newUrl) => setHeroData({ ...heroData, bg_url: newUrl })}
              folder="landing/hero"
              label="Ảnh nền Hero (URL)"
              showNotice={showNotice}
              previewPosition="bottom"
              previewClassName="h-48 border-8 border-slate-50 rounded-[2rem] shadow-inner w-full"
              previewText="Xem trước ảnh nền"
              className="space-y-4"
              labelClassName="text-xs font-black text-slate-400 uppercase tracking-widest block"
              setConfirm={setConfirm}
            />
          </div>


          <button
            onClick={handleSave}
            className="w-full py-5 bg-gradient-to-r from-[#b57362] to-[#d58a7a] text-white font-black text-lg rounded-2xl shadow-xl shadow-orange-100/50 flex items-center justify-center gap-3 active:scale-95 transition-all"
          >
            <Save size={24} />
            LƯU THAY ĐỔI GIAO DIỆN
          </button>
        </div>
      </div>
    </div>
  );
}

function ServicesManager({ showNotice, setConfirm }: { showNotice: any, setConfirm: any }) {
  const { withProcessing } = useProcessing();
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<any>(null);
  const [formData, setFormData] = useState({ name: '', price: '', description: '' });

  const fetchServices = async () => {
    setLoading(true);
    const { data } = await primarySupabase.from(TABLES.SERVICES).select('*').eq('"isDeleted"', false).order('name', { ascending: true });
    if (data) setServices(data);
    setLoading(false);
  };

  useEffect(() => { fetchServices(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.price) {
      showNotice('Thông báo', 'Vui lòng nhập đầy đủ tên dịch vụ và giá tiền.', 'error');
      return;
    }
    withProcessing(async () => {
      const payload = { 
        name: formData.name.trim(), 
        price: parseInt(formData.price) || 0,
        description: formData.description.trim()
      };
      if (editingService) await primarySupabase.from(TABLES.SERVICES).update(payload).eq('id', editingService.id);
      else await primarySupabase.from(TABLES.SERVICES).insert([payload]);
      setIsModalOpen(false);
      fetchServices();
      showNotice('Thành công', editingService ? 'Đã cập nhật dịch vụ!' : 'Đã thêm dịch vụ mới!');
    });
  };

  const deleteService = async (id: string) => {
    setConfirm({
      open: true,
      title: 'Xóa dịch vụ',
      message: 'Bạn có chắc chắn muốn xóa dịch vụ này không? Hành động này không thể hoàn tác.',
      onConfirm: async () => {
        setConfirm(c => ({ ...c, open: false }));
        const { error } = await primarySupabase.from(TABLES.SERVICES).update({ isDeleted: true }).eq('id', id);
        if (error) {
          showNotice('Lỗi', 'Không thể xóa dịch vụ này.', 'error');
        } else {
          showNotice('Thành công', 'Đã xóa dịch vụ thành công!');
          fetchServices();
        }
      }
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-8">
        <h3 className="text-2xl font-bold text-slate-800">Dịch vụ Spa</h3>
        <button
          onClick={() => { setEditingService(null); setFormData({ name: '', price: '', description: '' }); setIsModalOpen(true); }}
          className="bg-[#b57362] text-white px-8 py-3.5 rounded-2xl font-bold shadow-lg shadow-orange-100 flex items-center gap-2 hover:opacity-90 active:scale-95 transition-all"
        >
          <Plus size={20} /> Thêm dịch vụ mới
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="p-20 text-center"><Loader2 className="animate-spin inline text-slate-300" size={40} /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[500px]">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="px-4 sm:px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Tên dịch vụ</th>
                  <th className="px-4 sm:px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Đơn giá</th>
                  <th className="px-4 sm:px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {services.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/30 transition-colors group">
                    <td className="px-4 sm:px-8 py-6 font-bold text-slate-700 whitespace-nowrap">{s.name}</td>
                    <td className="px-4 sm:px-8 py-6 font-black text-[#b57362] whitespace-nowrap">{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(s.price)}</td>
                    <td className="px-4 sm:px-8 py-6 text-right whitespace-nowrap">
                      <div className="flex justify-end gap-3 transition-all">
                        <button onClick={() => { setEditingService(s); setFormData({ name: s.name, price: s.price.toString(), description: s.description || '' }); setIsModalOpen(true); }} className="p-3 bg-white border border-slate-100 rounded-xl text-blue-500 shadow-sm hover:shadow-md transition-all"><Edit size={18} /></button>
                        <button onClick={() => deleteService(s.id)} className="p-3 bg-white border border-slate-100 rounded-xl text-red-500 shadow-sm hover:shadow-md transition-all"><Trash2 size={18} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-lg p-6 sm:p-10 transform animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            <h3 className="text-2xl font-bold text-slate-800 mb-8">{editingService ? 'Chỉnh sửa dịch vụ' : 'Thêm dịch vụ'}</h3>
            <form noValidate onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Tên dịch vụ <span className="text-red-500">*</span></label>
                <input required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-orange-100/50 transition-all font-bold" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Giá tiền (VNĐ) <span className="text-red-500">*</span></label>
                <input type="number" required value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-orange-100/50 transition-all font-bold" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Mô tả dịch vụ</label>
                <textarea rows={4} value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-orange-100/50 transition-all font-medium text-sm" placeholder="Mô tả chi tiết dịch vụ..." />
              </div>

              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-4 font-bold text-slate-400 hover:text-slate-600">Hủy</button>
                <button type="submit" className="flex-2 px-10 py-4 bg-[#b57362] text-white font-bold rounded-2xl shadow-xl shadow-orange-100">Lưu lại</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function CombosManager({ showNotice, setConfirm }: { showNotice: any, setConfirm: any }) {
  const { withProcessing } = useProcessing();
  const [combos, setCombos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCombo, setEditingCombo] = useState<any>(null);
  const [formData, setFormData] = useState({ name: '', price: '', description: '', is_hot: false, image_url: '' });

  const fetchCombos = async () => {
    setLoading(true);
    const { data } = await primarySupabase.from(TABLES.COMBOS).select('*').eq('is_deleted', false).order('created_at', { ascending: false });
    if (data) setCombos(data);
    setLoading(false);
  };

  useEffect(() => { fetchCombos(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.price || !formData.description.trim()) {
      showNotice('Thông báo', 'Vui lòng nhập đầy đủ tên, giá và mô tả cho Combo.', 'error');
      return;
    }
    withProcessing(async () => {
      const payload = {
        name: formData.name.trim(),
        price: parseInt(formData.price) || 0,
        description: formData.description.trim(),
        is_hot: formData.is_hot,
        image_url: formData.image_url
      };

      if (editingCombo) {
        await primarySupabase.from(TABLES.COMBOS).update(payload).eq('id', editingCombo.id);
        showNotice('Thành công', 'Đã cập nhật combo dịch vụ!');
      } else {
        await primarySupabase.from(TABLES.COMBOS).insert([payload]);
        showNotice('Thành công', 'Đã thêm combo dịch vụ mới!');
      }
      setIsModalOpen(false);
      fetchCombos();
    });
  };

  const deleteCombo = async (id: string) => {
    const comboToDelete = combos.find(c => c.id === id);
    setConfirm({
      open: true,
      title: 'Xóa Combo',
      message: 'Bạn có chắc chắn muốn xóa combo này không?',
      onConfirm: async () => {
        setConfirm(c => ({ ...c, open: false }));
        withProcessing(async () => {
          try {
            if (comboToDelete?.image_url) await deleteImage(comboToDelete.image_url);
            const { error } = await primarySupabase.from(TABLES.COMBOS).delete().eq('id', id);
            if (error) throw error;
            showNotice('Thành công', 'Đã xóa combo thành công!');
            fetchCombos();
          } catch (err: any) {
            showNotice('Lỗi', err.message || 'Không thể xóa combo.', 'error');
          }
        });
      }
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-8">
        <h3 className="text-2xl font-bold text-slate-800">Quản lý Combo</h3>
        <button
          onClick={() => { setEditingCombo(null); setFormData({ name: '', price: '', description: '', is_hot: false, image_url: '' }); setIsModalOpen(true); }}
          className="bg-orange-600 text-white px-8 py-3.5 rounded-2xl font-bold shadow-lg shadow-orange-100 flex items-center gap-2 hover:opacity-90 transition-all"
        >
          <Plus size={20} /> Thêm combo mới
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="p-20 text-center"><Loader2 className="animate-spin inline text-slate-300" size={40} /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="px-4 sm:px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Ảnh</th>
                  <th className="px-4 sm:px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Tên Combo</th>
                  <th className="px-4 sm:px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Giá tiền</th>
                  <th className="px-4 sm:px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {combos.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/30 transition-colors group">
                    <td className="px-4 sm:px-8 py-6 whitespace-nowrap">
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                        {c.image_url ? <img src={c.image_url} className="w-full h-full object-cover" alt={c.name} /> : <div className="w-full h-full flex items-center justify-center text-slate-300"><Layout size={20} /></div>}
                      </div>
                    </td>
                    <td className="px-4 sm:px-8 py-6 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-slate-700">{c.name}</p>
                        {c.is_hot && <span className="px-2 py-0.5 bg-red-100 text-red-600 text-[10px] font-black rounded-full uppercase tracking-tighter">HOT</span>}
                      </div>
                      <p className="text-xs text-slate-400 mt-1 max-w-[200px] truncate">{c.description}</p>
                    </td>
                    <td className="px-4 sm:px-8 py-6 font-black text-orange-600 whitespace-nowrap">{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(c.price)}</td>
                    <td className="px-4 sm:px-8 py-6 text-right whitespace-nowrap">
                      <div className="flex justify-end gap-3 transition-all">
                        <button onClick={() => { setEditingCombo(c); setFormData({ name: c.name, price: c.price.toString(), description: c.description || '', is_hot: !!c.is_hot, image_url: c.image_url || '' }); setIsModalOpen(true); }} className="p-3 bg-white border border-slate-100 rounded-xl text-blue-500 shadow-sm hover:shadow-md transition-all"><Edit size={18} /></button>
                        <button onClick={() => deleteCombo(c.id)} className="p-3 bg-white border border-slate-100 rounded-xl text-red-500 shadow-sm hover:shadow-md transition-all"><Trash2 size={18} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-xl p-6 sm:p-10 transform animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            <h3 className="text-2xl font-bold text-slate-800 mb-8">{editingCombo ? 'Sửa Combo' : 'Thêm Combo mới'}</h3>
            <form noValidate onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Tên Combo <span className="text-red-500">*</span></label>
                <input required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-orange-100/50 transition-all font-bold" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Giá tiền (VNĐ) <span className="text-red-500">*</span></label>
                <input type="number" required value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-orange-100/50 transition-all font-bold" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Mô tả ngắn <span className="text-red-500">*</span></label>
                <textarea rows={3} required value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-orange-100/50 transition-all font-medium text-sm" />
              </div>
              <MediaUploadField
                value={formData.image_url}
                onChange={(url) => setFormData({ ...formData, image_url: url })}
                folder="landing/combos"
                label="Ảnh minh họa (URL hoặc Upload)"
                showNotice={showNotice}
                successMsg="Đã tải ảnh combo lên!"
                processingMsg="Đang tải ảnh combo..."
                setConfirm={setConfirm}
                previewPosition="bottom"
                previewClassName="w-32 h-32 rounded-3xl border-4 border-slate-50 shadow-inner"
              />
              <div className="flex items-center gap-3 p-4 bg-orange-50 rounded-2xl border border-orange-100">
                <input
                  type="checkbox"
                  id="is_hot"
                  checked={formData.is_hot}
                  onChange={e => setFormData({ ...formData, is_hot: e.target.checked })}
                  className="w-5 h-5 accent-orange-600 rounded-lg cursor-pointer"
                />
                <label htmlFor="is_hot" className="text-sm font-bold text-orange-800 cursor-pointer select-none">Đánh dấu đây là Combo HOT (Bán chạy nhất)</label>
              </div>
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => {
                  const originalUrl = editingCombo ? editingCombo.image_url : '';
                  if (formData.image_url && formData.image_url !== originalUrl) {
                    deleteImage(formData.image_url).catch(console.error);
                  }
                  setIsModalOpen(false);
                }} className="flex-1 py-4 font-bold text-slate-400 hover:text-slate-600">Hủy</button>
                <button type="submit" className="flex-2 px-10 py-4 bg-orange-600 text-white font-bold rounded-2xl shadow-xl shadow-orange-100">Lưu lại</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function RoadmapManager({ showNotice, setConfirm }: { showNotice: any, setConfirm: any }) {
  const { withProcessing } = useProcessing();
  const [roadmap, setRoadmap] = useState<any[]>([]);

  useEffect(() => {
    const fetchRoadmap = async () => {
      const { data } = await primarySupabase.from(TABLES.ROADMAP).select('*').order('order', { ascending: true });
      if (data) setRoadmap(data);
    };
    fetchRoadmap();
  }, []);

  const handleSave = async () => {
    withProcessing(async () => {
      for (const step of roadmap) {
        await primarySupabase.from(TABLES.ROADMAP).upsert({
          id: step.id,
          week: step.week,
          title: step.title,
          description: step.description,
          image_url: step.image_url,
          order: step.order
        });
      }
      showNotice('Thành công', 'Đã lưu toàn bộ lộ trình điều trị mới!', 'success');
    }, 'Đang lưu lộ trình...');
  };

  return (
    <div className="space-y-8 max-w-5xl animate-in fade-in duration-500">
      <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-100">
        <div className="flex justify-between items-center mb-10">
          <h3 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
            <Map size={32} className="text-[#b57362]" /> Lộ trình 4 Tuần
          </h3>
          <button
            onClick={handleSave}
            className="bg-slate-900 text-white px-8 py-3.5 rounded-2xl font-bold flex items-center gap-2 hover:opacity-90 transition-all active:scale-95"
          >
            <Save size={20} /> Lưu lộ trình
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {roadmap.map((item, idx) => (
            <div key={item.id} className="p-8 bg-slate-50/50 border border-slate-100 rounded-[2rem] space-y-6 relative group overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-orange-100/30 rounded-full -mr-12 -mt-12 group-hover:scale-150 transition-transform duration-700"></div>
              <div className="flex items-center gap-4 relative z-10">
                <span className="w-12 h-12 bg-[#b57362] text-white rounded-2xl flex items-center justify-center font-black text-xl shadow-lg shadow-orange-100">
                  {item.week}
                </span>
                <span className="font-black text-slate-400 uppercase tracking-widest text-xs">Giai đoạn {item.week}</span>
              </div>
              <div className="space-y-4 relative z-10">
                <input
                  value={item.title || ''}
                  onChange={e => { const r = [...roadmap]; r[idx].title = e.target.value; setRoadmap(r); }}
                  className="w-full px-5 py-3 bg-white border border-slate-200 rounded-xl font-bold text-slate-800 outline-none focus:ring-4 focus:ring-orange-100/50 transition-all"
                  placeholder="Tiêu đề giai đoạn"
                />
                <textarea
                  rows={3}
                  value={item.description || ''}
                  onChange={e => { const r = [...roadmap]; r[idx].description = e.target.value; setRoadmap(r); }}
                  className="w-full px-5 py-3 bg-white border border-slate-200 rounded-xl text-sm text-slate-600 outline-none focus:ring-4 focus:ring-orange-100/50 transition-all"
                  placeholder="Mô tả chi tiết liệu trình..."
                />
                <MediaUploadField
                  value={item.image_url || ''}
                  onChange={(url) => { const r = [...roadmap]; r[idx].image_url = url; setRoadmap(r); }}
                  folder="landing/roadmap"
                  label="Ảnh minh họa (URL hoặc Upload)"
                  showNotice={showNotice}
                  successMsg="Đã tải ảnh lên thành công!"
                  setConfirm={setConfirm}
                  previewPosition="bottom"
                  previewClassName="w-32 h-32 rounded-3xl border-4 border-slate-50 shadow-inner"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ResultsManager({ showNotice, setConfirm }: { showNotice: any, setConfirm: any }) {
  const { withProcessing } = useProcessing();
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingResult, setEditingResult] = useState<any>(null);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const itemsPerPage = 6;

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    before_image_url: '',
    after_image_url: '',
    is_active: true
  });

  const fetchResults = async () => {
    setLoading(true);
    const from = (page - 1) * itemsPerPage;
    const to = from + itemsPerPage - 1;

    const { data, count } = await primarySupabase
      .from(TABLES.RESULTS)
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, to);

    if (data) setResults(data);
    if (count !== null) setTotalCount(count);
    setLoading(false);
  };

  useEffect(() => { fetchResults(); }, [page]);

  const deleteResult = async (id: string) => {
    const resultToDelete = results.find(r => r.id === id);
    setConfirm({
      open: true,
      title: 'Xóa kết quả',
      message: 'Bạn có chắc chắn muốn xóa kết quả này không?',
      onConfirm: async () => {
        setConfirm(c => ({ ...c, open: false }));
        if (resultToDelete?.before_image_url) await deleteImage(resultToDelete.before_image_url);
        if (resultToDelete?.after_image_url) await deleteImage(resultToDelete.after_image_url);
        const { error } = await primarySupabase.from(TABLES.RESULTS).delete().eq('id', id);
        if (error) showNotice('Lỗi', 'Không thể xóa kết quả này.', 'error');
        else {
          showNotice('Thành công', 'Đã xóa kết quả thành công!');
          fetchResults();
        }
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.before_image_url || !formData.after_image_url) {
      showNotice('Thông báo', 'Vui lòng nhập tiêu đề và chọn đầy đủ ảnh Trước/Sau.', 'error');
      return;
    }
    withProcessing(async () => {
      if (editingResult) {
        await primarySupabase.from(TABLES.RESULTS).update(formData).eq('id', editingResult.id);
        showNotice('Thành công', 'Đã cập nhật kết quả!');
      } else {
        await primarySupabase.from(TABLES.RESULTS).insert([formData]);
        showNotice('Thành công', 'Đã thêm kết quả mới!');
      }
      setIsModalOpen(false);
      fetchResults();
    });
  };

  const totalPages = Math.ceil(totalCount / itemsPerPage);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-2xl font-bold text-slate-800">Kết quả Trước & Sau</h3>
          <p className="text-sm text-slate-400 mt-1">Tổng cộng {totalCount} kết quả đã đăng</p>
        </div>
        <button
          onClick={() => { setEditingResult(null); setFormData({ title: '', description: '', before_image_url: '', after_image_url: '', is_active: true }); setIsModalOpen(true); }}
          className="bg-orange-600 text-white px-8 py-3.5 rounded-2xl font-bold shadow-lg shadow-orange-100 flex items-center gap-2 hover:opacity-90 active:scale-95 transition-all"
        >
          <Plus size={20} /> Thêm kết quả mới
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full p-20 text-center"><Loader2 className="animate-spin inline text-slate-300" size={40} /></div>
        ) : results.map(res => (
          <div key={res.id} className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col group hover:shadow-xl transition-all">
            <div className="relative h-48 flex gap-1 p-2 bg-slate-50">
              <div className="flex-1 rounded-2xl overflow-hidden relative">
                <img src={res.before_image_url} className="w-full h-full object-cover" alt="Before" />
                <span className="absolute bottom-2 left-2 px-2 py-1 bg-black/50 text-white text-[8px] font-bold rounded uppercase">Trước</span>
              </div>
              <div className="flex-1 rounded-2xl overflow-hidden relative">
                <img src={res.after_image_url} className="w-full h-full object-cover" alt="After" />
                <span className="absolute bottom-2 right-2 px-2 py-1 bg-[#b57362]/80 text-white text-[8px] font-bold rounded uppercase">Sau</span>
              </div>
            </div>
            <div className="p-6 flex-1 flex flex-col">
              <h4 className="font-bold text-slate-800 mb-2 line-clamp-1 uppercase tracking-tight">{res.title}</h4>
              <p className="text-sm text-slate-500 line-clamp-2 flex-1 italic">"{res.description}"</p>
              <div className="mt-6 pt-6 border-t border-slate-50 flex justify-between items-center">
                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${res.is_active ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-400'}`}>
                  {res.is_active ? 'Đang hiển thị' : 'Đang ẩn'}
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => { setEditingResult(res); setFormData({ title: res.title, description: res.description, before_image_url: res.before_image_url, after_image_url: res.after_image_url, is_active: res.is_active }); setIsModalOpen(true); }}
                    className="p-2.5 bg-blue-50 text-blue-500 rounded-xl hover:bg-blue-100 transition-all"
                  >
                    <Edit size={16} />
                  </button>
                  <button
                    onClick={() => deleteResult(res.id)}
                    className="p-2.5 bg-red-50 text-red-500 rounded-xl hover:bg-red-100 transition-all"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-4 mt-12">
          <button
            disabled={page === 1}
            onClick={() => setPage(p => p - 1)}
            className="p-3 bg-white border border-slate-200 rounded-xl disabled:opacity-30 hover:bg-slate-50 transition-all"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="flex gap-2">
            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i}
                onClick={() => setPage(i + 1)}
                className={`w-10 h-10 rounded-xl font-bold transition-all ${page === i + 1 ? 'bg-orange-600 text-white shadow-lg' : 'bg-white border border-slate-200 text-slate-400 hover:bg-slate-50'}`}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <button
            disabled={page === totalPages}
            onClick={() => setPage(p => p + 1)}
            className="p-3 bg-white border border-slate-200 rounded-xl disabled:opacity-30 hover:bg-slate-50 transition-all rotate-180"
          >
            <ArrowLeft size={20} />
          </button>
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-2xl p-6 sm:p-10 transform animate-in zoom-in-95 duration-200 overflow-y-auto max-h-[90vh]">
            <h3 className="text-2xl font-bold text-slate-800 mb-8">{editingResult ? 'Sửa kết quả' : 'Thêm kết quả mới'}</h3>
            <form noValidate onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Tiêu đề <span className="text-red-500">*</span></label>
                  <input required value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-orange-100/50 transition-all font-bold" />
                </div>
                <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100 mt-6">
                  <input
                    type="checkbox"
                    id="is_active"
                    checked={formData.is_active}
                    onChange={e => setFormData({ ...formData, is_active: e.target.checked })}
                    className="w-5 h-5 accent-orange-600 rounded-lg cursor-pointer"
                  />
                  <label htmlFor="is_active" className="text-sm font-bold text-slate-600 cursor-pointer">Hiển thị lên trang chủ</label>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Mô tả (Cảm nhận/Thông tin)</label>
                <textarea rows={3} required value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-orange-100/50 transition-all font-medium text-sm" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Before Image */}
                <MediaUploadField
                  value={formData.before_image_url}
                  onChange={(url) => setFormData({ ...formData, before_image_url: url })}
                  folder="landing/results"
                  label={<span>Ảnh TRƯỚC (URL/Upload) <span className="text-red-500">*</span></span>}
                  showNotice={showNotice}
                  successMsg='Đã tải ảnh "Trước" lên!'
                  previewPosition="bottom"
                  previewClassName="aspect-video rounded-xl border border-slate-100 mt-4"
                  previewText="Xem ảnh trước"
                  setConfirm={setConfirm}
                />

                {/* After Image */}
                <MediaUploadField
                  value={formData.after_image_url}
                  onChange={(url) => setFormData({ ...formData, after_image_url: url })}
                  folder="landing/results"
                  label={<span>Ảnh SAU (URL/Upload) <span className="text-red-500">*</span></span>}
                  showNotice={showNotice}
                  successMsg='Đã tải ảnh "Sau" lên!'
                  previewPosition="bottom"
                  previewClassName="aspect-video rounded-xl border border-slate-100 mt-4"
                  previewText="Xem ảnh sau"
                  setConfirm={setConfirm}
                />
              </div>

              <div className="flex gap-4 pt-6">
                <button type="button" onClick={() => {
                  const originalBefore = editingResult ? editingResult.before_image_url : '';
                  if (formData.before_image_url && formData.before_image_url !== originalBefore) {
                    deleteImage(formData.before_image_url).catch(console.error);
                  }
                  const originalAfter = editingResult ? editingResult.after_image_url : '';
                  if (formData.after_image_url && formData.after_image_url !== originalAfter) {
                    deleteImage(formData.after_image_url).catch(console.error);
                  }
                  setIsModalOpen(false);
                }} className="flex-1 py-4 font-bold text-slate-400 hover:text-slate-600">Hủy</button>
                <button type="submit" className="flex-2 px-10 py-4 bg-orange-600 text-white font-bold rounded-2xl shadow-xl shadow-orange-100">Lưu kết quả</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function TestimonialsManager({ showNotice, setConfirm }: { showNotice: any, setConfirm: any }) {
  const { withProcessing } = useProcessing();
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingReview, setEditingReview] = useState<any>(null);
  const [formData, setFormData] = useState({ name: '', content: '', stars: 5, avatar_url: '', video_url: '' });
  
  // Search customers
  const [customerSearch, setCustomerSearch] = useState('');
  const [foundCustomers, setFoundCustomers] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (customerSearch.trim().length >= 2) {
        setIsSearching(true);
        const { data } = await primarySupabase
          .from(TABLES.CUSTOMERS)
          .select('name, phone, avatarUrl')
          .or(`name.ilike.%${customerSearch}%,phone.ilike.%${customerSearch}%`)
          .limit(5);
        if (data) setFoundCustomers(data);
        setIsSearching(false);
      } else {
        setFoundCustomers([]);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [customerSearch]);

  const fetchReviews = async () => {
    setLoading(true);
    const { data } = await primarySupabase.from(TABLES.TESTIMONIALS).select('*').order('created_at', { ascending: false });
    if (data) setReviews(data);
    setLoading(false);
  };

  useEffect(() => { fetchReviews(); }, []);

  const deleteReview = async (id: string) => {
    const reviewToDelete = reviews.find(r => r.id === id);
    setConfirm({
      open: true,
      title: 'Xóa đánh giá',
      message: 'Bạn có chắc chắn muốn xóa đánh giá này không?',
      onConfirm: async () => {
        setConfirm(c => ({ ...c, open: false }));
        if (reviewToDelete?.avatar_url) await deleteImage(reviewToDelete.avatar_url);
        if (reviewToDelete?.video_url) await deleteImage(reviewToDelete.video_url);
        const { error } = await primarySupabase.from(TABLES.TESTIMONIALS).delete().eq('id', id);
        if (error) {
          showNotice('Lỗi', 'Không thể xóa đánh giá này.', 'error');
        } else {
          showNotice('Thành công', 'Đã xóa đánh giá khách hàng thành công!');
          fetchReviews();
        }
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.content.trim()) {
      showNotice('Thông báo', 'Vui lòng nhập tên khách hàng và nội dung đánh giá.', 'error');
      return;
    }
    withProcessing(async () => {
      const payload = {
        name: formData.name.trim(),
        content: formData.content.trim(),
        stars: formData.stars,
        avatar_url: formData.avatar_url,
        video_url: formData.video_url
      };

      if (editingReview) {
        await primarySupabase.from(TABLES.TESTIMONIALS).update(payload).eq('id', editingReview.id);
        showNotice('Thành công', 'Đã cập nhật đánh giá khách hàng!');
      } else {
        await primarySupabase.from(TABLES.TESTIMONIALS).insert([payload]);
        showNotice('Thành công', 'Đã thêm đánh giá khách hàng mới!');
      }
      setIsModalOpen(false);
      fetchReviews();
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-2xl font-bold text-slate-800">Cảm nhận khách hàng</h3>
        <button
          onClick={() => { 
            setEditingReview(null); 
            setFormData({ name: '', content: '', stars: 5, avatar_url: '', video_url: '' }); 
            setCustomerSearch('');
            setFoundCustomers([]);
            setIsModalOpen(true); 
          }}
          className="bg-[#b57362] text-white px-8 py-3.5 rounded-2xl font-bold shadow-lg shadow-orange-100 flex items-center gap-2 hover:opacity-90 active:scale-95 transition-all"
        >
          <Plus size={20} /> Thêm đánh giá mới
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {loading ? (
          <div className="col-span-full p-20 text-center"><Loader2 className="animate-spin inline text-slate-300" size={40} /></div>
        ) : reviews.map(rev => (
          <div key={rev.id} className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col justify-between group hover:shadow-xl transition-all">
            <div className="space-y-4">
              <div className="flex gap-1 text-yellow-400">
                {[...Array(rev.stars || 5)].map((_, i) => <Star key={i} size={16} fill="currentColor" />)}
              </div>
              <p className="text-slate-600 italic leading-relaxed font-medium">"{rev.content}"</p>
            </div>
            <div className="mt-8 flex justify-between items-end border-t border-slate-50 pt-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full overflow-hidden bg-orange-100 flex items-center justify-center text-[#b57362] font-black text-xl shadow-inner border border-white">
                  {rev.avatar_url ? <img src={rev.avatar_url} className="w-full h-full object-cover" alt={rev.name} /> : rev.name[0]}
                </div>
                <div>
                  <p className="font-black text-slate-800 uppercase tracking-tighter">{rev.name}</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{new Date(rev.created_at).toLocaleDateString()}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => { 
                    setEditingReview(rev); 
                    setFormData({ name: rev.name, content: rev.content, stars: rev.stars, avatar_url: rev.avatar_url || '', video_url: rev.video_url || '' }); 
                    setCustomerSearch(rev.name);
                    setFoundCustomers([]);
                    setIsModalOpen(true); 
                  }}
                  className="p-3 bg-blue-50 text-blue-500 rounded-xl transition-all hover:bg-blue-100"
                >
                  <Edit size={18} />
                </button>
                <button
                  onClick={() => deleteReview(rev.id)}
                  className="p-3 bg-red-50 text-red-500 rounded-xl transition-all hover:bg-red-100"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-xl p-6 sm:p-10 transform animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            <h3 className="text-2xl font-bold text-slate-800 mb-8">{editingReview ? 'Sửa đánh giá' : 'Thêm đánh giá mới'}</h3>
            <form noValidate onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2 relative">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Tìm & Chọn khách hàng <span className="text-red-500">*</span></label>
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input
                    placeholder="Nhập tên hoặc số điện thoại để tìm..."
                    value={customerSearch}
                    onChange={e => setCustomerSearch(e.target.value)}
                    className="w-full pl-12 pr-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-orange-100/50 transition-all font-bold"
                  />
                  {isSearching && <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 animate-spin" size={18} />}
                </div>

                {foundCustomers.length > 0 && (
                  <div className="absolute z-10 w-full mt-2 bg-white border border-slate-100 rounded-2xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                    {foundCustomers.map(c => (
                      <button
                        key={c.phone}
                        type="button"
                        onClick={() => {
                          setFormData({ ...formData, name: c.name });
                          setCustomerSearch(c.name);
                          setFoundCustomers([]);
                        }}
                        className="w-full px-5 py-4 text-left hover:bg-slate-50 flex items-center gap-3 transition-colors border-b border-slate-50 last:border-0"
                      >
                        <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold text-xs">
                          {c.avatarUrl ? <img src={c.avatarUrl} className="w-full h-full object-cover rounded-full" /> : c.name[0]}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 text-sm">{c.name}</p>
                          <p className="text-[10px] text-slate-400 font-medium">{c.phone}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
                
                <div className="mt-4 p-4 bg-orange-50/50 rounded-2xl border border-orange-100">
                   <p className="text-[10px] font-black text-orange-400 uppercase tracking-widest mb-1">Tên khách hàng đã chọn:</p>
                   <p className="font-black text-slate-700">{formData.name || '(Chưa chọn)'}</p>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Số sao</label>
                <select value={formData.stars} onChange={e => setFormData({ ...formData, stars: parseInt(e.target.value) })} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-orange-100/50 transition-all font-bold">
                  {[5, 4, 3, 2, 1].map(s => <option key={s} value={s}>{s} sao</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Nội dung đánh giá <span className="text-red-500">*</span></label>
                <textarea rows={4} required value={formData.content} onChange={e => setFormData({ ...formData, content: e.target.value })} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-orange-100/50 transition-all font-medium text-sm" />
              </div>

              <div className="space-y-6">
                <MediaUploadField
                  value={formData.avatar_url}
                  onChange={(url) => setFormData({ ...formData, avatar_url: url })}
                  folder="landing/testimonials"
                  label="Ảnh đại diện (URL hoặc Upload)"
                  showNotice={showNotice}
                  successMsg="Đã tải ảnh đại diện lên!"
                  previewClassName="w-24 h-24 rounded-full border-4 border-slate-50 shadow-inner"
                  previewText="Xem"
                  setConfirm={setConfirm}
                  previewPosition="bottom"
                />

                <MediaUploadField
                  value={formData.video_url}
                  onChange={(url) => setFormData({ ...formData, video_url: url })}
                  folder="landing/testimonials/videos"
                  label="Video đánh giá (Tùy chọn)"
                  showNotice={showNotice}
                  successMsg="Đã tải video lên thành công!"
                  previewClassName="aspect-video w-full rounded-2xl border-4 border-slate-50 shadow-inner"
                  previewText="Xem Video"
                  setConfirm={setConfirm}
                  previewPosition="bottom"
                />
              </div>
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => {
                  const originalAvatar = editingReview ? editingReview.avatar_url : '';
                  if (formData.avatar_url && formData.avatar_url !== originalAvatar) {
                    deleteImage(formData.avatar_url).catch(console.error);
                  }
                  const originalVideo = editingReview ? editingReview.video_url : '';
                  if (formData.video_url && formData.video_url !== originalVideo) {
                    deleteImage(formData.video_url).catch(console.error);
                  }
                  setIsModalOpen(false);
                }} className="flex-1 py-4 font-bold text-slate-400 hover:text-slate-600">Hủy</button>
                <button type="submit" className="flex-2 px-10 py-4 bg-[#b57362] text-white font-bold rounded-2xl shadow-xl shadow-orange-100">Lưu đánh giá</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function LeadsManager({ showNotice }: { showNotice: any }) {
  const [leads, setLeads] = useState<any[]>([]);
  const [staff, setStaff] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<any>(null);
  const [formData, setFormData] = useState({
    status: 'new',
    processed_at: '',
    process_note: '',
    processed_by: ''
  });

  const fetchLeads = async () => {
    setLoading(true);
    const { data } = await primarySupabase
      .from(TABLES.CONTACTS)
      .select(`
        *,
        processed_by_staff:staff(name)
      `)
      .order('created_at', { ascending: false });
    if (data) setLeads(data);
    setLoading(false);
  };

  const fetchStaff = async () => {
    const { data } = await primarySupabase.from(TABLES.STAFF).select('id, name').order('name');
    if (data) setStaff(data);
  };

  useEffect(() => {
    fetchLeads();
    fetchStaff();
  }, []);

  const handleEdit = (lead: any) => {
    setEditingLead(lead);
    const today = new Date().toISOString().split('T')[0];
    setFormData({
      status: lead.status || 'new',
      processed_at: lead.processed_at ? new Date(lead.processed_at).toISOString().split('T')[0] : today,
      process_note: lead.process_note || '',
      processed_by: lead.processed_by || ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.processed_by || !formData.processed_at) {
      showNotice('Thông báo', 'Vui lòng chọn nhân viên xử lý và ngày xử lý thực tế.', 'error');
      return;
    }
    if (!editingLead) return;

    const { error } = await primarySupabase
      .from(TABLES.CONTACTS)
      .update({
        status: formData.status,
        processed_at: formData.processed_at || null,
        process_note: formData.process_note,
        processed_by: formData.processed_by || null
      })
      .eq('id', editingLead.id);

    if (error) {
      showNotice('Lỗi', 'Không thể cập nhật trạng thái khách hàng.', 'error');
    } else {
      showNotice('Thành công', 'Đã cập nhật thông tin xử lý!');
      setIsModalOpen(false);
      fetchLeads();
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <h3 className="text-2xl font-bold text-slate-800">Khách hàng liên hệ</h3>
        <p className="text-sm text-slate-400 font-medium">Danh sách khách hàng để lại SĐT từ Landing Page</p>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="p-20 text-center"><Loader2 className="animate-spin inline text-slate-300" size={40} /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[900px]">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Khách hàng</th>
                  <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Trạng thái</th>
                  <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Người xử lý</th>
                  <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Ngày xử lý</th>
                  <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {leads.map(lead => (
                  <tr key={lead.id} className="hover:bg-slate-50/30 transition-colors group">
                    <td className="px-8 py-6">
                      <div className="flex flex-col">
                        <span className="font-black text-slate-800 text-lg tracking-tighter">{lead.phone}</span>
                        <span className="text-[10px] text-slate-400 font-bold uppercase mt-1 flex items-center gap-1">
                          <Clock size={10} /> {new Date(lead.created_at).toLocaleString('vi-VN')}
                        </span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <StatusBadge status={lead.status} />
                    </td>
                    <td className="px-8 py-6">
                      {lead.processed_by_staff ? (
                        <div className="flex items-center gap-2 text-slate-700 font-bold text-sm">
                          <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] text-slate-400">
                            <User size={12} />
                          </div>
                          {lead.processed_by_staff.name}
                        </div>
                      ) : (
                        <span className="text-slate-300 italic text-sm">Chưa phân công</span>
                      )}
                    </td>
                    <td className="px-8 py-6">
                      {lead.processed_at ? (
                        <div className="flex items-center gap-2 text-slate-500 font-medium text-sm">
                          <Calendar size={14} className="text-slate-300" />
                          {new Date(lead.processed_at).toLocaleDateString('vi-VN')}
                        </div>
                      ) : (
                        <span className="text-slate-200">--</span>
                      )}
                    </td>
                    <td className="px-8 py-6 text-right">
                      <button
                        onClick={() => handleEdit(lead)}
                        className="p-3 bg-white border border-slate-100 rounded-xl text-blue-500 shadow-sm hover:shadow-md transition-all active:scale-95"
                        title="Xử lý khách hàng"
                      >
                        <Edit size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-xl p-6 sm:p-10 transform animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-8">
              <div>
                <h3 className="text-2xl font-bold text-slate-800">Xử lý khách hàng</h3>
                <p className="text-slate-400 font-bold text-sm mt-1">SĐT: {editingLead?.phone}</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-300 hover:text-slate-500 transition-colors">
                <Plus className="rotate-45" size={24} />
              </button>
            </div>

            <form noValidate onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Trạng thái xử lý</label>
                  <select
                    value={formData.status}
                    onChange={e => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-orange-100/50 transition-all font-bold appearance-none"
                  >
                    <option value="new">Mới (Chưa xem)</option>
                    <option value="processing">Đang xử lý (Đã gọi)</option>
                    <option value="completed">Đã xử lý xong (Thành công)</option>
                    <option value="cancelled">Hủy (Không nhu cầu)</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Nhân viên xử lý <span className="text-red-500">*</span></label>
                  <select
                    required
                    value={formData.processed_by}
                    onChange={e => setFormData({ ...formData, processed_by: e.target.value })}
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-orange-100/50 transition-all font-bold appearance-none"
                  >
                    <option value="">-- Chọn nhân viên --</option>
                    {staff.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Ngày xử lý thực tế <span className="text-red-500">*</span></label>
                <div className="relative lead-date-picker">
                  <Calendar className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 z-10 pointer-events-none" size={18} />
                  <DatePicker
                    selected={formData.processed_at ? new Date(formData.processed_at) : null}
                    onChange={(date: Date | null) => setFormData({ 
                      ...formData, 
                      processed_at: date ? date.toISOString().split('T')[0] : '' 
                    })}
                    dateFormat="dd/MM/yyyy"
                    locale={vi}
                    placeholderText="Chọn ngày xử lý..."
                    className="w-full pl-12 pr-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-orange-100/50 transition-all font-bold"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Mô tả / Ghi chú xử lý</label>
                <div className="relative">
                  <MessageSquare className="absolute left-5 top-5 text-slate-300" size={18} />
                  <textarea
                    rows={4}
                    value={formData.process_note}
                    onChange={e => setFormData({ ...formData, process_note: e.target.value })}
                    placeholder="Nhập kết quả cuộc gọi, nhu cầu khách hàng..."
                    className="w-full pl-12 pr-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-orange-100/50 transition-all font-medium text-sm"
                  />
                </div>
              </div>

              <div className="flex gap-4 pt-4 border-t border-slate-50">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-4 font-bold text-slate-400 hover:text-slate-600 transition-colors">Đóng</button>
                <button type="submit" className="flex-2 px-10 py-4 bg-[#b57362] text-white font-bold rounded-2xl shadow-xl shadow-[#b57362]/20 hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-2">
                  <Save size={20} />
                  Cập nhật trạng thái
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function SettingsManager({ showNotice }: { showNotice: any }) {
  const { withProcessing } = useProcessing();
  const [settings, setSettings] = useState<any>(null);

  useEffect(() => {
    const fetchSettings = async () => {
      const { data } = await primarySupabase.from(TABLES.APP_SETTINGS).select('*').eq('id', 'global').maybeSingle();
      if (data) setSettings(data);
      else setSettings({ bookingDayStartHour: 8, bookingDayEndHour: 20, bookingPublicPhone: '', bookingPublicExtraContact: '' });
    };
    fetchSettings();
  }, []);

  const handleSave = async () => {
    withProcessing(async () => {
      const { error } = await primarySupabase
        .from(TABLES.APP_SETTINGS)
        .upsert({
          id: 'global',
          bookingPublicExtraContact: settings.bookingPublicExtraContact,
          bookingDayStartHour: settings.bookingDayStartHour,
          bookingDayEndHour: settings.bookingDayEndHour,
          bookingPublicPhone: settings.bookingPublicPhone,
        });
      if (error) throw error;
      showNotice('Cấu hình', 'Đã lưu cấu hình hệ thống thành công!', 'success');
    }, 'Đang lưu cấu hình...');
  };

  if (!settings) return <div className="p-20 text-center"><Loader2 className="animate-spin inline text-slate-300" size={40} /></div>;

  return (
    <div className="max-w-3xl space-y-8 animate-in fade-in duration-500">
      <div className="bg-white p-12 rounded-[3rem] shadow-sm border border-slate-100 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-orange-50/50 rounded-full -mr-48 -mt-48 blur-3xl -z-0"></div>
        <div className="relative z-10">
          <h3 className="text-2xl font-bold text-slate-800 mb-10 flex items-center gap-4">
            <Settings className="text-[#b57362]" size={36} /> Cấu hình tổng quát
          </h3>

          <div className="space-y-10">
            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Giờ mở cửa (H)</label>
                <input
                  type="number"
                  value={settings.bookingDayStartHour ?? 8}
                  onChange={e => setSettings({ ...settings, bookingDayStartHour: parseInt(e.target.value) })}
                  className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-orange-100/50 transition-all font-black text-slate-700 text-xl"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Giờ đóng cửa (H)</label>
                <input
                  type="number"
                  value={settings.bookingDayEndHour ?? 20}
                  onChange={e => setSettings({ ...settings, bookingDayEndHour: parseInt(e.target.value) })}
                  className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-orange-100/50 transition-all font-black text-slate-700 text-xl"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Hotline hiển thị</label>
              <input
                type="text"
                value={settings.bookingPublicPhone || ''}
                onChange={e => setSettings({ ...settings, bookingPublicPhone: e.target.value })}
                className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-orange-100/50 transition-all font-black text-[#b57362] text-xl"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Thông tin liên hệ chi tiết</label>
              <textarea
                rows={6}
                value={settings.bookingPublicExtraContact || ''}
                onChange={e => setSettings({ ...settings, bookingPublicExtraContact: e.target.value })}
                className="w-full px-6 py-5 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-orange-100/50 transition-all text-slate-600 leading-relaxed font-mono text-sm"
              />
              <p className="text-[10px] text-slate-400 italic font-bold tracking-tight">Mẹo: Sử dụng icon và xuống dòng để nội dung đẹp hơn trên Landing Page.</p>
            </div>

            <button
              onClick={handleSave}
              className="w-full py-5 bg-gradient-to-r from-slate-800 to-slate-900 text-white rounded-2xl font-black text-lg shadow-2xl flex items-center justify-center gap-3 active:scale-95 transition-all"
            >
              <CheckCircle size={24} />
              LƯU CẤU HÌNH HỆ THỐNG
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

