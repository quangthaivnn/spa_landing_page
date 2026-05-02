import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { isCloudflareStream } from '../services/videoStream';
import {
  CheckCircle2, User, Cpu, Users, Phone, MessageCircle, Activity, Star, ChevronUp, Layout,
  ChevronRight,
  ChevronLeft, Loader2
} from 'lucide-react';
import { primarySupabase } from '../supabase';
import { NoticeModal } from '../components/ui/FeedbackUI';
import { TABLES } from '../constants/tables';

const PLACEHOLDER_IMAGE = '/images/no-image.png';

const NavLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} className="text-gray-800 hover:text-primary-600 font-medium transition-colors">
    {children}
  </a>
);

const BeforeAfterSlider = ({ before, after }: { before: string; after: string }) => {
  const [sliderPos, setSliderPos] = useState(50);
  const [beforeSrc, setBeforeSrc] = useState(before || PLACEHOLDER_IMAGE);
  const [afterSrc, setAfterSrc] = useState(after || PLACEHOLDER_IMAGE);

  useEffect(() => {
    setBeforeSrc(before || PLACEHOLDER_IMAGE);
    setAfterSrc(after || PLACEHOLDER_IMAGE);
  }, [before, after]);

  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl shadow-2xl group bg-gray-100">
      <img
        src={afterSrc}
        onError={() => setAfterSrc(PLACEHOLDER_IMAGE)}
        className="h-full w-full object-cover"
        alt="After"
      />
      <div
        className="absolute top-0 left-0 h-full w-full overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
      >
        <img
          src={beforeSrc}
          onError={() => setBeforeSrc(PLACEHOLDER_IMAGE)}
          className="h-full w-full object-cover"
          alt="Before"
        />
      </div>

      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="bg-black/20 backdrop-blur-sm px-4 py-2 rounded-full text-white text-xs font-bold uppercase tracking-widest">Kéo để so sánh</div>
      </div>

      <input
        type="range"
        min="0"
        max="100"
        value={sliderPos}
        onChange={(e) => setSliderPos(Number(e.target.value))}
        className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
      />

      <div
        className="absolute top-0 h-full w-1 bg-white pointer-events-none z-10"
        style={{ left: `${sliderPos}%` }}
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full shadow-xl flex items-center justify-center border-2 border-gray-100">
          <div className="flex gap-1.5">
            <div className="w-1 h-4 bg-secondary-300 rounded-full"></div>
            <div className="w-1 h-4 bg-secondary-300 rounded-full"></div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-4 left-4 z-10 bg-black/40 backdrop-blur-md px-3 py-1 rounded text-white text-xs font-bold">TRƯỚC</div>
      <div className="absolute bottom-4 right-4 z-10 bg-black/40 backdrop-blur-md px-3 py-1 rounded text-white text-xs font-bold">SAU</div>
    </div>
  );
};

export default function LandingPage() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [notice, setNotice] = useState<{ open: boolean; type: 'success' | 'error'; title: string; message: string }>({
    open: false, type: 'success', title: '', message: ''
  });
  const [selectedTestimonial, setSelectedTestimonial] = useState<any>(null);
  const [selectedService, setSelectedService] = useState<any>(null);

  const showNotice = (title: string, message: string, type: 'success' | 'error' = 'success') => {
    setNotice({ open: true, title, message, type });
  };

  // State for dynamic content
  const [pageConfig, setPageConfig] = useState({
    heroTitle: 'Chuyên Trị Mụn – Phun Xăm – Chăm Sóc Da Chuẩn Spa',
    heroSubtitle: 'Liệu trình cá nhân hoá theo từng tình trạng da – Cam kết rõ ràng – Đặt lịch nhanh trong 30 giây',
    heroBg: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80',
    heroBtnText: 'Đặt lịch ngay',
    beforeImg: 'https://images.unsplash.com/photo-1588516903720-8ceb67f9ef84?w=800&q=80',
    afterImg: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&q=80'
  });

  const [roadmap, setRoadmap] = useState<any[]>([]);
  const [initialServices, setInitialServices] = useState<any[]>([]);
  const [combos, setCombos] = useState<any[]>([]);
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [results, setResults] = useState<any[]>([]);
  const [activeResultIdx, setActiveResultIdx] = useState(0);
  const [settings, setSettings] = useState<any>(null);
  const [currentIndexCombos, setCurrentIndexCombos] = useState(0);
  const [currentIndexReviews, setCurrentIndexReviews] = useState(0);
  const [currentIndexServices, setCurrentIndexServices] = useState(0);
  const [pageCombos, setPageCombos] = useState(0);
  const [pageReviews, setPageReviews] = useState(0);
  const [pageServices, setPageServices] = useState(0);
  const [hasMoreCombos, setHasMoreCombos] = useState(true);
  const [hasMoreReviews, setHasMoreReviews] = useState(true);
  const [hasMoreServices, setHasMoreServices] = useState(true);
  const [loadingMoreCombos, setLoadingMoreCombos] = useState(false);
  const [loadingMoreReviews, setLoadingMoreReviews] = useState(false);
  const [loadingMoreServices, setLoadingMoreServices] = useState(false);
  const SERVICES_DISPLAY_COUNT = 4;
  const COMBOS_DISPLAY_COUNT = 3;
  const REVIEWS_DISPLAY_COUNT = 3;
  const ITEMS_PER_PAGE = 8; // Tải theo bội số để tối ưu

  const bookingUrl = import.meta.env.VITE_SPA_BOOKING_URL || '#';

  const fetchServices = async (page = 0) => {
    const from = page * ITEMS_PER_PAGE;
    const to = from + ITEMS_PER_PAGE - 1;
    if (page !== 0) setLoadingMoreServices(true);

    const { data } = await primarySupabase
      .from(TABLES.SERVICES)
      .select('*')
      .eq('"isDeleted"', false)
      .order('name', { ascending: true })
      .range(from, to);

    if (data) {
      if (page === 0) setInitialServices(data);
      else setInitialServices(prev => [...prev, ...data]);
      setHasMoreServices(data.length === ITEMS_PER_PAGE);
    }
    setLoadingMoreServices(false);
  };

  const fetchCombos = async (page = 0) => {
    const from = page * ITEMS_PER_PAGE;
    const to = from + ITEMS_PER_PAGE - 1;
    if (page !== 0) setLoadingMoreCombos(true);

    const { data } = await primarySupabase
      .from(TABLES.COMBOS)
      .select('*')
      .eq('is_deleted', false)
      .order('created_at', { ascending: false })
      .range(from, to);

    if (data) {
      if (page === 0) setCombos(data);
      else setCombos(prev => [...prev, ...data]);
      setHasMoreCombos(data.length === ITEMS_PER_PAGE);
    }
    setLoadingMoreCombos(false);
  };

  const fetchReviews = async (page = 0) => {
    const from = page * ITEMS_PER_PAGE;
    const to = from + ITEMS_PER_PAGE - 1;
    if (page !== 0) setLoadingMoreReviews(true);

    const { data } = await primarySupabase
      .from(TABLES.TESTIMONIALS)
      .select('*')
      .order('created_at', { ascending: false })
      .range(from, to);

    if (data) {
      if (page === 0) setTestimonials(data);
      else setTestimonials(prev => [...prev, ...data]);
      setHasMoreReviews(data.length === ITEMS_PER_PAGE);
    }
    setLoadingMoreReviews(false);
  };

  const handleNextServices = () => {
    const currentLength = initialServices.length;
    const nextIndex = currentIndexServices + SERVICES_DISPLAY_COUNT;

    if (nextIndex + SERVICES_DISPLAY_COUNT > currentLength && hasMoreServices) {
      const nextPage = pageServices + 1;
      setPageServices(nextPage);
      fetchServices(nextPage);
    }

    setCurrentIndexServices(prev => {
      const target = prev + SERVICES_DISPLAY_COUNT;
      if (!hasMoreServices) {
        const maxIdx = Math.max(0, currentLength - SERVICES_DISPLAY_COUNT);
        return Math.min(target, maxIdx);
      }
      return target;
    });
  };

  const handlePrevServices = () => {
    setCurrentIndexServices(prev => Math.max(0, prev - SERVICES_DISPLAY_COUNT));
  };

  const handleNextCombos = () => {
    const currentLength = combos.length;
    const nextIndex = currentIndexCombos + COMBOS_DISPLAY_COUNT;

    if (nextIndex + COMBOS_DISPLAY_COUNT > currentLength && hasMoreCombos) {
      const nextPage = pageCombos + 1;
      setPageCombos(nextPage);
      fetchCombos(nextPage);
    }

    setCurrentIndexCombos(prev => {
      const target = prev + COMBOS_DISPLAY_COUNT;
      if (!hasMoreCombos) {
        const maxIdx = Math.max(0, currentLength - COMBOS_DISPLAY_COUNT);
        return Math.min(target, maxIdx);
      }
      return target;
    });
  };

  const handlePrevCombos = () => {
    setCurrentIndexCombos(prev => Math.max(0, prev - COMBOS_DISPLAY_COUNT));
  };

  const handleNextReviews = () => {
    const currentLength = testimonials.length;
    const nextIndex = currentIndexReviews + REVIEWS_DISPLAY_COUNT;

    if (nextIndex + REVIEWS_DISPLAY_COUNT > currentLength && hasMoreReviews) {
      const nextPage = pageReviews + 1;
      setPageReviews(nextPage);
      fetchReviews(nextPage);
    }

    setCurrentIndexReviews(prev => {
      const target = prev + REVIEWS_DISPLAY_COUNT;
      if (!hasMoreReviews) {
        const maxIdx = Math.max(0, currentLength - REVIEWS_DISPLAY_COUNT);
        return Math.min(target, maxIdx);
      }
      return target;
    });
  };

  const handlePrevReviews = () => {
    setCurrentIndexReviews(prev => Math.max(0, prev - REVIEWS_DISPLAY_COUNT));
  };

  const fetchData = async () => {
    setIsLoading(true);

    try {
      // 1. Fetch Hero & Config
      const { data: heroData } = await primarySupabase.from(TABLES.HERO).select('*').eq('id', 'global').maybeSingle();
      if (heroData) {
        setPageConfig(prev => ({
          ...prev,
          heroTitle: heroData.title,
          heroSubtitle: heroData.subtitle,
          heroBg: heroData.bg_url || PLACEHOLDER_IMAGE,
          heroBtnText: heroData.button_text || prev.heroBtnText
        }));
      }

      // 2. Fetch Roadmap
      const { data: roadmapData } = await primarySupabase.from(TABLES.ROADMAP).select('*').order('order', { ascending: true });
      if (roadmapData) setRoadmap(roadmapData);

      // Fetch initial services
      fetchServices(0);

      const { data: resultsData } = await primarySupabase.from(TABLES.RESULTS).select('*').eq('is_active', true).order('created_at', { ascending: false });
      if (resultsData) setResults(resultsData);

      const { data: settingsData } = await primarySupabase.from(TABLES.APP_SETTINGS).select('*').eq('id', 'global').maybeSingle();
      if (settingsData) setSettings(settingsData);
    } catch (err) {
      console.error('Error fetching data:', err);
    }

    setIsLoading(false);
  };



  useEffect(() => {
    fetchData();
    fetchCombos(0);
    fetchReviews(0);
    const handleScroll = () => setShowScrollTop(window.scrollY > 400);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });



  const handleConsultSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber.trim()) {
      showNotice('Thông báo', 'Vui lòng nhập số điện thoại để nhận tư vấn.', 'error');
      return;
    }

    const phoneRegex = /^[0-9]{10,11}$/;
    if (!phoneRegex.test(phoneNumber.replace(/[\s.-]/g, ''))) {
      showNotice('Thông báo', 'Số điện thoại không hợp lệ. Vui lòng kiểm tra lại.', 'error');
      return;
    }

    try {
      const { error } = await primarySupabase.from(TABLES.CONTACTS).insert([{ phone: phoneNumber, source: 'landing_hero' }]);
      if (error) {
        showNotice('Lỗi', 'Không thể gửi yêu cầu lúc này. Vui lòng thử lại sau.', 'error');
      } else {
        showNotice('Thành công', 'Đã gửi yêu cầu tư vấn thành công! Chúng tôi sẽ liên hệ với bạn sớm nhất.');
        setPhoneNumber('');
      }
    } catch (err) {
      showNotice('Lỗi', 'Có lỗi xảy ra khi gửi yêu cầu.', 'error');
    }
  };

  const handleBookingClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (bookingUrl !== '#') window.open(bookingUrl, '_blank');
    else showNotice('Thông báo', 'Chưa cấu hình link đặt lịch. Vui lòng liên hệ hotline.', 'error');
  };

  return (
    <div className="min-h-screen font-sans bg-[#fcfaf8] text-gray-900 relative overflow-x-hidden">
      {/* Floating Buttons */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-4">
        {showScrollTop && (
          <button onClick={scrollToTop} className="bg-white text-[#5a3a31] p-4 rounded-full shadow-2xl transition-all hover:scale-110 hover:bg-[#fdf2e9] border border-gray-100 flex items-center justify-center animate-bounce">
            <ChevronUp size={24} />
          </button>
        )}
        <button className="bg-[#25d366] hover:scale-110 text-white p-4 rounded-full shadow-2xl transition-transform flex items-center justify-center">
          <div className="bg-white text-[#25d366] rounded-full p-1"><MessageCircle size={28} fill="currentColor" /></div>
        </button>
        <button className="bg-gradient-to-r from-[#e49b8a] to-[#d58a7a] hover:scale-110 text-white p-4 rounded-full shadow-2xl transition-transform flex items-center justify-center">
          <Phone size={28} fill="white" />
        </button>
      </div>

      {/* Header */}
      <header className="absolute top-0 left-0 w-full z-20 py-4 px-8 flex justify-between items-center bg-[#fdf2e9]/40 backdrop-blur-sm">
        <div className="text-3xl font-serif text-[#5a3a31] font-bold">Xinh Spa</div>
        <nav className="hidden md:flex gap-8">
          <NavLink href="#home">Trang chủ</NavLink>
          <NavLink href="#services">Dịch vụ</NavLink>
          <NavLink href="#pricing">Bảng giá</NavLink>
          <NavLink href="#results">Kết quả</NavLink>
          <NavLink href="#contact">Liên hệ</NavLink>
        </nav>
      </header>

      {/* Hero Section (DYNAMIC) */}
      <section id="home" className="relative h-[85vh] flex items-center justify-center text-center px-8 overflow-hidden">
        <div className="absolute inset-0 z-0 bg-[#fdf2e9]">
          <div className="absolute inset-0 bg-black/30 z-10"></div>
          <img
            src={pageConfig.heroBg || PLACEHOLDER_IMAGE}
            onError={(e) => (e.currentTarget.src = PLACEHOLDER_IMAGE)}
            alt="Hero Background"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="relative z-10 max-w-4xl mx-auto w-full">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6 text-white drop-shadow-lg whitespace-pre-line">
              {pageConfig.heroTitle}
            </h1>
            <p className="text-lg md:text-xl text-white/90 mb-10 font-medium drop-shadow-md">
              {pageConfig.heroSubtitle}
            </p>
            <form noValidate onSubmit={handleConsultSubmit} className="flex flex-col sm:flex-row justify-center gap-4 max-w-2xl mx-auto">
              <input
                type="tel"
                placeholder="Nhập số điện thoại của bạn..."
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="flex-1 px-8 py-4 rounded-full bg-white/10 border-2 border-white/30 text-white placeholder:text-white/60 outline-none focus:bg-white/20 focus:border-white/60 transition-all backdrop-blur-md font-bold"
                required
              />
              <div className="flex gap-4">
                <button type="submit" className="bg-gradient-to-r from-[#e49b8a] to-[#d58a7a] hover:opacity-90 text-white font-bold py-4 px-10 rounded-full shadow-2xl transition-transform hover:scale-105 whitespace-nowrap">
                  Tư vấn miễn phí
                </button>
                <button type="button" onClick={handleBookingClick} className="hidden sm:block bg-white text-[#5a3a31] font-bold py-4 px-10 rounded-full hover:bg-orange-50 transition-all">
                  {pageConfig.heroBtnText}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      </section>

      {/* Features Bar */}
      <div className="bg-white py-10 shadow-sm relative z-10 mx-auto w-full border-b border-gray-50 text-center">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 px-6">
          {[
            { icon: CheckCircle2, label: 'Chuyên trị mụn' },
            { icon: User, label: 'Phác đồ cá nhân hóa' },
            { icon: Cpu, label: 'Công nghệ chuẩn spa' },
            { icon: Users, label: '1000+ khách hàng' }
          ].map((item, i) => (
            <div key={i} className="flex flex-col items-center gap-3">
              <div className="text-secondary-400 opacity-60"><item.icon size={32} strokeWidth={1.5} /></div>
              <span className="font-medium text-gray-700">{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      <section id="services" className="py-24 px-8 bg-white relative overflow-hidden">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
            <div className="text-left">
              <span className="text-orange-600 font-bold uppercase tracking-widest text-xs mb-3 block">Dịch vụ chuẩn Spa</span>
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 tracking-tight">Dịch Vụ Nổi Bật</h2>
            </div>
            <div className="flex gap-4">
              <button onClick={handlePrevServices} disabled={currentIndexServices === 0} className="w-12 h-12 rounded-full border-2 border-orange-100 text-orange-400 flex items-center justify-center hover:bg-orange-50 disabled:opacity-30 transition-all">
                <ChevronLeft size={24} />
              </button>
              <button onClick={handleNextServices} disabled={!hasMoreServices && currentIndexServices + SERVICES_DISPLAY_COUNT >= initialServices.length} className="w-12 h-12 rounded-full bg-orange-600 text-white flex items-center justify-center hover:bg-orange-700 shadow-lg shadow-orange-100 disabled:opacity-30 transition-all">
                {loadingMoreServices ? <Loader2 size={24} className="animate-spin" /> : <ChevronRight size={24} />}
              </button>
            </div>
          </div>

          <div className="overflow-hidden pb-10">
            <motion.div
              className="flex gap-6 w-full"
              animate={{ marginLeft: `calc(-${currentIndexServices * (100 / SERVICES_DISPLAY_COUNT)}% - ${currentIndexServices * (1.5 / SERVICES_DISPLAY_COUNT)}rem)` }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
              {initialServices.map((service) => (
                <div
                  key={service.id}
                  onClick={() => setSelectedService(service)}
                  style={{
                    flex: `0 0 calc(${100 / SERVICES_DISPLAY_COUNT}% - ${(1.5 * (SERVICES_DISPLAY_COUNT - 1)) / SERVICES_DISPLAY_COUNT}rem)`,
                    width: `calc(${100 / SERVICES_DISPLAY_COUNT}% - ${(1.5 * (SERVICES_DISPLAY_COUNT - 1)) / SERVICES_DISPLAY_COUNT}rem)`,
                    minWidth: `calc(${100 / SERVICES_DISPLAY_COUNT}% - ${(1.5 * (SERVICES_DISPLAY_COUNT - 1)) / SERVICES_DISPLAY_COUNT}rem)`
                  }}
                  className="shrink-0 bg-[#fdfaf8] rounded-[2.5rem] p-9 border border-orange-50/50 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 group cursor-pointer flex flex-col h-full"
                >
                  <div className="w-14 h-14 bg-gradient-to-br from-orange-50 to-orange-100/50 rounded-2xl flex items-center justify-center text-[#b57362] mb-6 group-hover:scale-110 group-hover:bg-[#b57362] group-hover:text-white transition-all duration-500 shrink-0 overflow-hidden">
                    {service.image_url ? (
                      <img src={service.image_url} alt={service.name} className="w-full h-full object-cover" />
                    ) : (
                      <Activity size={28} strokeWidth={1.5} />
                    )}
                  </div>

                  <h3 className="text-xl font-extrabold mb-8 text-slate-800 line-clamp-2 min-h-[3.5rem] leading-tight group-hover:text-[#b57362] transition-colors">{service.name}</h3>

                  <div className="mt-auto">
                    <div className="flex items-baseline gap-1 mb-6">
                      <span className="text-2xl font-black text-[#955446]">
                        {service.price && service.price > 0
                          ? new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(service.price)
                          : 'Liên hệ'}
                      </span>
                    </div>

                    <div className="w-full py-4 rounded-2xl border-2 border-orange-50 bg-white text-[#b57362] font-black text-xs uppercase tracking-[0.15em] flex items-center justify-center gap-2 group-hover:bg-[#b57362] group-hover:text-white group-hover:border-[#b57362] group-hover:shadow-lg group-hover:shadow-orange-200/50 transition-all duration-300">
                      <span>Xem chi tiết</span>
                      <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Results & Roadmap (DYNAMIC) */}
      <section id="results" className="py-20 px-8 bg-[#fdf2e9]/30">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-serif font-bold mb-16 text-center text-[#5a3a31]">Kết Quả & Lộ Trình Điều Trị</h2>
          <div className="grid md:grid-cols-2 gap-16 items-start">
            <div className="relative">
              <div className="inline-block bg-[#a06d5c] text-white px-6 py-2 rounded-xl font-semibold mb-10 shadow-sm">Lộ Trình Cá Nhân Hóa</div>
              <div className="relative border-l-2 border-[#d5a593] ml-4 space-y-8 pb-4">
                {roadmap.map((step, idx) => (
                  <div key={idx} className="relative pl-12 flex items-center gap-6 group">
                    <div className="absolute -left-[9px] top-1/2 -translate-y-1/2 w-4 h-4 bg-[#d5a593] rounded-full border-2 border-white shadow-sm transition-transform group-hover:scale-125"></div>
                    <div className="w-20 h-20 rounded-2xl overflow-hidden shadow-md shrink-0 border-2 border-white bg-gray-100">
                      <img
                        src={step.image_url || PLACEHOLDER_IMAGE}
                        onError={(e) => (e.currentTarget.src = PLACEHOLDER_IMAGE)}
                        alt={step.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <h4 className="font-bold text-lg text-gray-900 mb-1">{step.title}</h4>
                      <p className="text-gray-600 text-sm">{step.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-8">
              {results.length > 0 ? (
                <>
                  <div className="h-[450px] relative animate-in fade-in slide-in-from-right-4 duration-500">
                    <BeforeAfterSlider
                      before={results[activeResultIdx].before_image_url}
                      after={results[activeResultIdx].after_image_url}
                    />
                  </div>
                  <div className="bg-white/50 backdrop-blur-sm p-8 rounded-[2rem] border border-white shadow-xl">
                    <div className="flex justify-between items-start mb-4">
                      <h4 className="text-xl font-bold text-[#5a3a31] uppercase tracking-tight">{results[activeResultIdx].title}</h4>
                      {results.length > 1 && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => setActiveResultIdx(prev => Math.max(0, prev - 1))}
                            disabled={activeResultIdx === 0}
                            className="w-8 h-8 rounded-full bg-white border border-orange-100 flex items-center justify-center text-orange-400 hover:bg-orange-50 disabled:opacity-30 transition-all"
                          >
                            <ChevronUp className="-rotate-90" size={16} />
                          </button>
                          <button
                            onClick={() => setActiveResultIdx(prev => Math.min(results.length - 1, prev + 1))}
                            disabled={activeResultIdx === results.length - 1}
                            className="w-8 h-8 rounded-full bg-white border border-orange-100 flex items-center justify-center text-orange-400 hover:bg-orange-50 disabled:opacity-30 transition-all"
                          >
                            <ChevronUp className="rotate-90" size={16} />
                          </button>
                        </div>
                      )}
                    </div>
                    <p className="text-gray-700 leading-relaxed italic">"{results[activeResultIdx].description}"</p>
                    <button className="w-full py-4 mt-8 rounded-full bg-[#d5a593] hover:bg-[#c49482] text-white font-bold text-lg shadow-lg transition-all active:scale-95">Tôi muốn tư vấn như khách này</button>
                  </div>
                </>
              ) : (
                <>
                  <div className="h-[450px]">
                    <BeforeAfterSlider before={pageConfig.beforeImg} after={pageConfig.afterImg} />
                  </div>
                  <div className="bg-white/50 backdrop-blur-sm p-6 rounded-3xl border border-white">
                    <div className="flex text-yellow-500 mb-4">{[...Array(5)].map((_, i) => <Star key={i} size={20} fill="currentColor" />)}</div>
                    <p className="text-gray-700 leading-relaxed mb-6 italic">"Sau 1 tháng điều trị tại Xinh Spa, da mình đã thay đổi hoàn toàn. Cảm ơn các chuyên gia!"<br /><span className="font-bold text-gray-900 not-italic">— Nguyễn Thị Hương</span></p>
                    <button className="w-full py-4 rounded-full bg-[#d5a593] hover:bg-[#c49482] text-white font-bold text-lg shadow-lg transition-all active:scale-95">Tôi muốn tư vấn như khách này</button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Pricing section */}
      <section id="pricing" className="py-20 px-8 bg-white">
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2 relative">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-800 uppercase tracking-wider">Combo Ưu Đãi</h3>
              <div className="flex gap-2">
                <button onClick={handlePrevCombos} disabled={currentIndexCombos === 0} className="p-2 rounded-full border border-orange-100 text-orange-400 hover:bg-orange-50 disabled:opacity-30 transition-all"><ChevronLeft size={20} /></button>
                <button onClick={handleNextCombos} disabled={!hasMoreCombos && currentIndexCombos + COMBOS_DISPLAY_COUNT >= combos.length} className="p-2 rounded-full border border-orange-100 text-orange-400 hover:bg-orange-50 disabled:opacity-30 transition-all">
                  {loadingMoreCombos ? <Loader2 size={20} className="animate-spin" /> : <ChevronRight size={20} />}
                </button>
              </div>
            </div>

            <div className="overflow-hidden">
              <motion.div
                className="flex gap-6 w-full"
                animate={{ marginLeft: `calc(-${currentIndexCombos * (100 / COMBOS_DISPLAY_COUNT)}% - ${currentIndexCombos * (1.5 / COMBOS_DISPLAY_COUNT)}rem)` }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              >
                {combos.map((combo, idx) => (
                  <div key={combo.id}
                    style={{
                      flex: `0 0 calc(${100 / COMBOS_DISPLAY_COUNT}% - ${(1.5 * (COMBOS_DISPLAY_COUNT - 1)) / COMBOS_DISPLAY_COUNT}rem)`,
                      width: `calc(${100 / COMBOS_DISPLAY_COUNT}% - ${(1.5 * (COMBOS_DISPLAY_COUNT - 1)) / COMBOS_DISPLAY_COUNT}rem)`,
                      minWidth: `calc(${100 / COMBOS_DISPLAY_COUNT}% - ${(1.5 * (COMBOS_DISPLAY_COUNT - 1)) / COMBOS_DISPLAY_COUNT}rem)`
                    }}
                    className="shrink-0 bg-white rounded-3xl p-6 border border-orange-50 shadow-sm hover:shadow-xl transition-all flex flex-col items-center text-center group relative overflow-hidden h-full">
                    {idx === 1 && <div className="absolute top-0 right-0 bg-orange-500 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl rotate-0 z-10">HOT</div>}
                    <div className="w-16 h-16 bg-gradient-to-br from-orange-50 to-orange-100/50 rounded-2xl mb-8 flex items-center justify-center text-[#b57362] group-hover:bg-[#b57362] group-hover:text-white transition-all duration-500 shrink-0 overflow-hidden">
                      {combo.image_url ? (
                        <img src={combo.image_url} alt={combo.name} className="w-full h-full object-cover" />
                      ) : (
                        <Layout size={32} strokeWidth={1.5} />
                      )}
                    </div>

                    <h3 className="text-xl font-extrabold mb-8 text-slate-800 line-clamp-1 group-hover:text-[#b57362] transition-colors">{combo.name}</h3>

                    <div className="mt-auto w-full">
                      <p className="text-2xl font-black text-[#955446] mb-6">
                        {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(combo.price)}
                      </p>

                      <div className="w-full py-4 rounded-2xl border-2 border-orange-50 bg-white text-[#b57362] font-black text-[10px] uppercase tracking-[0.2em] flex items-center justify-center gap-2 group-hover:bg-[#b57362] group-hover:text-white group-hover:border-[#b57362] transition-all duration-300">
                        <span>Khám phá ngay</span>
                        <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </div>
                ))}
              </motion.div>
            </div>
          </div>
          <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
            <h3 className="text-2xl font-bold text-center mb-6 uppercase text-[#5a3a31]">ĐẶT LỊCH HẸN</h3>
            <p className="text-gray-600 text-center mb-8">Hệ thống đặt lịch thông minh, kết nối trực tiếp với Spa Management System.</p>
            <button onClick={handleBookingClick} className="w-full py-4 rounded-lg bg-gradient-to-r from-secondary-500 to-[#b57362] text-white font-bold text-lg mt-2 transition-transform hover:scale-105">ĐI TỚI TRANG ĐẶT LỊCH</button>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <section className="py-20 px-8 bg-[#faf6f5]">
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
              <div className="text-left">
                <p className="text-orange-600 font-bold uppercase tracking-[0.3em] text-xs mb-2">Đánh giá thực tế</p>
                <h2 className="text-3xl md:text-4xl font-bold text-gray-900">Hơn 1000+ Khách Hàng Tin Tưởng</h2>
              </div>
              <div className="flex gap-4">
                <button onClick={handlePrevReviews} disabled={currentIndexReviews === 0} className="w-14 h-14 rounded-2xl bg-white border border-orange-100 text-orange-400 flex items-center justify-center hover:bg-orange-50 hover:scale-105 active:scale-95 transition-all shadow-sm disabled:opacity-30 disabled:hover:scale-100"><ChevronLeft size={24} /></button>
                <button onClick={handleNextReviews} disabled={!hasMoreReviews && currentIndexReviews + REVIEWS_DISPLAY_COUNT >= testimonials.length} className="w-14 h-14 rounded-2xl bg-[#b57362] text-white flex items-center justify-center hover:opacity-90 hover:scale-105 active:scale-95 transition-all shadow-xl shadow-orange-100 disabled:opacity-30 disabled:hover:scale-100">
                  {loadingMoreReviews ? <Loader2 size={24} className="animate-spin" /> : <ChevronRight size={24} />}
                </button>
              </div>
            </div>

            <div className="overflow-hidden pb-12">
              <motion.div
                className="flex gap-8 w-full"
                animate={{ marginLeft: `calc(-${currentIndexReviews * (100 / REVIEWS_DISPLAY_COUNT)}% - ${currentIndexReviews * (2 / REVIEWS_DISPLAY_COUNT)}rem)` }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              >
                {testimonials.map((t) => (
                  <div
                    key={t.id}
                    onClick={() => setSelectedTestimonial(t)}
                    style={{
                      flex: `0 0 calc(${100 / REVIEWS_DISPLAY_COUNT}% - ${(2 * (REVIEWS_DISPLAY_COUNT - 1)) / REVIEWS_DISPLAY_COUNT}rem)`,
                      width: `calc(${100 / REVIEWS_DISPLAY_COUNT}% - ${(2 * (REVIEWS_DISPLAY_COUNT - 1)) / REVIEWS_DISPLAY_COUNT}rem)`,
                      minWidth: `calc(${100 / REVIEWS_DISPLAY_COUNT}% - ${(2 * (REVIEWS_DISPLAY_COUNT - 1)) / REVIEWS_DISPLAY_COUNT}rem)`
                    }}
                    className="shrink-0 bg-white rounded-[2.5rem] shadow-sm border border-orange-50 overflow-hidden flex flex-col group hover:shadow-2xl transition-all duration-500 cursor-pointer"
                  >
                    {t.video_url ? (
                      <div className="aspect-video relative bg-slate-100 overflow-hidden">
                        {isCloudflareStream(t.video_url) ? (
                          <iframe
                            src={t.video_url}
                            style={{ border: 'none', position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
                            allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;"
                            allowFullScreen
                          />
                        ) : (
                          <video
                            src={t.video_url}
                            className="w-full h-full object-cover"
                            preload="metadata"
                            playsInline
                            muted
                          />
                        )}
                        <div className="absolute top-4 right-4 bg-orange-600 text-white text-[8px] font-black uppercase tracking-widest px-3 py-1 rounded-full shadow-lg z-10 pointer-events-none">Video</div>
                      </div>
                    ) : (
                      <div className="aspect-video relative bg-orange-50 overflow-hidden">
                        <img
                          src={t.avatar_url || PLACEHOLDER_IMAGE}
                          onError={(e) => (e.currentTarget.src = PLACEHOLDER_IMAGE)}
                          className="w-full h-full object-cover opacity-90 group-hover:scale-110 transition-transform duration-700"
                          alt={t.name}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-orange-100/20 to-transparent" />
                      </div>
                    )}

                    <div className="p-8 flex-1 flex flex-col gap-6">
                      <div className="flex gap-1 text-yellow-400">
                        {[...Array(t.stars || 5)].map((_, i) => <Star key={i} size={16} fill="currentColor" />)}
                      </div>

                      <p className="text-gray-600 italic leading-relaxed line-clamp-4">"{t.content}"</p>

                      <div className="flex items-center gap-4 mt-auto pt-6 border-t border-orange-50">
                        <div className="w-12 h-12 rounded-full overflow-hidden bg-orange-50 border-2 border-white shadow-md flex items-center justify-center text-orange-300 font-bold text-xl">
                          <img
                            src={t.avatar_url || PLACEHOLDER_IMAGE}
                            onError={(e) => (e.currentTarget.src = PLACEHOLDER_IMAGE)}
                            className="w-full h-full object-cover"
                            alt={t.name}
                          />
                        </div>
                        <div>
                          <p className="font-black text-gray-800 uppercase tracking-tighter text-sm">{t.name}</p>
                          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Khách hàng thân thiết</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </motion.div>
            </div>
          </div>
        </section>
      )}

      <footer id="contact" className="bg-[#e4a496] text-white py-12 px-8">
        <div className="max-w-6xl mx-auto flex flex-col md:grid-cols-3 justify-between items-start gap-12">
          <div className="md:col-span-2 text-left">
            <h3 className="text-2xl font-bold mb-6 text-[#5a3a31]">Về Xinh Spa</h3>
            <div style={{ whiteSpace: 'pre-line' }} className="opacity-95 leading-relaxed text-sm">
              {settings?.bookingPublicExtraContact || '🕒 Giờ mở cửa: 8:00 - 20:00.\n📍 CS1: Cổng sau Đại học TDTT TP.HCM.\n📍 CS2: 44 Tân Lập (Đối diện chung cư Kim Oanh).'}
            </div>
            <p className="mt-4 font-bold flex items-center gap-2">
              <Phone size={18} /> Hotline: {settings?.bookingPublicPhone || '0335.452.517'}
            </p>
          </div>
          <div className="text-sm opacity-80 md:self-end text-right">© 2026 Xinh Spa. Bản quyền thuộc về Xinh Spa.</div>
        </div>
      </footer>

      {/* Testimonial Detail Modal */}
      {selectedTestimonial && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xl animate-in fade-in duration-300" onClick={() => setSelectedTestimonial(null)}>
          <div
            className="bg-white rounded-[3rem] shadow-2xl w-full max-w-2xl overflow-hidden transform animate-in zoom-in-95 duration-300"
            onClick={e => e.stopPropagation()}
          >
            {selectedTestimonial.video_url ? (
              <div className="aspect-video bg-black">
                {isCloudflareStream(selectedTestimonial.video_url) ? (
                  <iframe
                    src={selectedTestimonial.video_url}
                    style={{ border: 'none', width: '100%', height: '100%' }}
                    allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;"
                    allowFullScreen
                  />
                ) : (
                  <video
                    src={selectedTestimonial.video_url}
                    className="w-full h-full"
                    controls
                    autoPlay
                    playsInline
                  />
                )}
              </div>
            ) : selectedTestimonial.avatar_url && (
              <div className="h-64 bg-orange-50 overflow-hidden">
                <img src={selectedTestimonial.avatar_url} className="w-full h-full object-cover" alt={selectedTestimonial.name} />
              </div>
            )}

            <div className="p-10 space-y-6">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full overflow-hidden bg-orange-50 border-2 border-white shadow-lg flex items-center justify-center text-orange-400 font-bold text-2xl">
                    {selectedTestimonial.avatar_url ? <img src={selectedTestimonial.avatar_url} className="w-full h-full object-cover" alt={selectedTestimonial.name} /> : selectedTestimonial.name[0]}
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-gray-900 uppercase tracking-tighter">{selectedTestimonial.name}</h3>
                    <div className="flex gap-1 text-yellow-400 mt-1">
                      {[...Array(selectedTestimonial.stars || 5)].map((_, i) => <Star key={i} size={14} fill="currentColor" />)}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedTestimonial(null)}
                  className="p-3 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors"
                >
                  <Activity size={20} className="rotate-45" />
                </button>
              </div>

              <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                <p className="text-gray-700 text-lg leading-relaxed italic">"{selectedTestimonial.content}"</p>
              </div>

              <div className="flex justify-center pt-4">
                <button
                  onClick={() => setSelectedTestimonial(null)}
                  className="px-12 py-4 bg-[#b57362] text-white font-bold rounded-2xl shadow-xl shadow-orange-100 hover:scale-105 transition-transform"
                >
                  ĐÓNG CỬA SỔ
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Service Detail Modal */}
      {selectedService && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xl animate-in fade-in duration-300" onClick={() => setSelectedService(null)}>
          <div
            className="bg-white rounded-[3rem] shadow-2xl w-full max-w-xl overflow-hidden transform animate-in zoom-in-95 duration-300"
            onClick={e => e.stopPropagation()}
          >
            <div className="bg-gradient-to-br from-orange-50 to-orange-100/50 p-10 flex flex-col items-center text-center">
              <div className="w-20 h-20 bg-white rounded-3xl shadow-xl flex items-center justify-center text-orange-500 mb-6">
                <Activity size={40} />
              </div>
              <h3 className="text-2xl md:text-3xl font-black text-gray-900 uppercase tracking-tighter mb-2">{selectedService.name}</h3>
              <p className="text-2xl font-black text-[#955446]">
                {selectedService.price ? new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(selectedService.price) : 'Liên hệ'}
              </p>
            </div>

            <div className="p-10 space-y-8">
              <div className="bg-slate-50 p-8 rounded-[2rem] border border-slate-100">
                <h4 className="text-xs font-bold text-orange-600 uppercase tracking-widest mb-4">Mô tả dịch vụ</h4>
                <p className="text-gray-700 leading-relaxed whitespace-pre-line text-lg">
                  {selectedService.description || 'Thông tin chi tiết về dịch vụ đang được cập nhật. Vui lòng liên hệ với chuyên viên để được tư vấn kỹ hơn về liệu trình này.'}
                </p>
              </div>

              <div className="flex flex-col gap-4">
                <button
                  onClick={handleBookingClick}
                  className="w-full py-5 bg-gradient-to-r from-orange-600 to-[#b57362] text-white font-bold rounded-2xl shadow-2xl shadow-orange-100 hover:scale-[1.02] active:scale-95 transition-all text-lg"
                >
                  ĐẶT LỊCH TƯ VẤN NGAY
                </button>
                <button
                  onClick={() => setSelectedService(null)}
                  className="w-full py-4 text-gray-400 font-bold hover:text-gray-600 transition-colors"
                >
                  Đóng cửa sổ
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <NoticeModal {...notice} onClose={() => setNotice(n => ({ ...n, open: false }))} />

      {/* Full Page Loading Overlay */}
      {isLoading && (
        <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-white/80 backdrop-blur-md animate-in fade-in duration-500">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-orange-100 border-t-orange-500 rounded-full animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <Loader2 className="text-orange-500 animate-pulse" size={32} />
            </div>
          </div>
          <p className="mt-6 text-orange-900 font-serif italic text-lg animate-pulse">Đang tải trải nghiệm Xinh Spa...</p>
        </div>
      )}

    </div>
  );
}
