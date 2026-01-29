
import React, { useState, useEffect, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import { 
  Heart, 
  Plus, 
  Camera, 
  Trash2, 
  Edit3, 
  LogOut, 
  Sparkles, 
  X,
  Clock,
  AlertCircle,
  UserPlus,
  Lock,
  Phone,
  ArrowRight,
  Loader2,
  Settings,
  Calendar as CalendarIcon,
  Star,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  User as UserIcon
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

// --- Types & Constants ---
interface UserProfile {
  phone: string;
  password: string;
  nickname: string;
  partnerPhone?: string;
  loveStartDate?: string; 
}

interface EventCard {
  id: string;
  diaryId: string;
  type: 'daily' | 'anniversary' | 'milestone';
  title: string;
  content: string;
  date: string;
  imageUrl?: string;
  createdAt: number;
  author: string;
  milestoneType?: string; 
}

const USERS_KEY = 'love_diary_users_db_v3';
const EVENTS_KEY = 'love_diary_shared_events_db_v3';
const SESSION_KEY = 'love_diary_active_session';

// --- Utilities ---
const getLocalDateString = (date: Date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getDBUsers = (): Record<string, UserProfile> => {
  try {
    const data = localStorage.getItem(USERS_KEY);
    return data ? JSON.parse(data) : {};
  } catch { return {}; }
};

const saveDBUser = (user: UserProfile) => {
  const users = getDBUsers();
  users[user.phone] = user;
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

const getDBEvents = (): EventCard[] => {
  try {
    const data = localStorage.getItem(EVENTS_KEY);
    return data ? JSON.parse(data) : [];
  } catch { return []; }
};

const saveDBEvents = (events: EventCard[]): boolean => {
  try {
    localStorage.setItem(EVENTS_KEY, JSON.stringify(events));
    return true;
  } catch (e) {
    return false;
  }
};

const getDiaryId = (p1: string, p2: string) => {
  return [p1, p2].sort().join('_');
};

// --- Custom Confirmation Modal ---
const ActionConfirmModal = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title, 
  message, 
  confirmText = "确认", 
  confirmColor = "bg-pink-500" 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  onConfirm: () => void; 
  title: string; 
  message: string;
  confirmText?: string;
  confirmColor?: string;
}) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md transition-all duration-300">
      <div 
        className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl text-center border border-pink-50"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-16 h-16 bg-pink-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="w-8 h-8 text-pink-500" />
        </div>
        <h3 className="text-xl font-bold text-gray-800 mb-2 font-serif">{title}</h3>
        <p className="text-gray-500 mb-8 leading-relaxed text-sm">{message}</p>
        <div className="flex gap-3">
          <button 
            onClick={onClose} 
            className="flex-1 py-3.5 bg-gray-50 text-gray-500 rounded-2xl font-bold hover:bg-gray-100 transition-colors active:scale-95"
          >
            取消
          </button>
          <button 
            onClick={() => { onConfirm(); onClose(); }} 
            className={`flex-1 py-3.5 ${confirmColor} text-white rounded-2xl font-bold shadow-lg shadow-pink-100 transition-all active:scale-95`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

// --- Auth Component ---
const Auth = ({ onAuthSuccess }: { onAuthSuccess: (user: UserProfile) => void }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [phone, setPhone] = useState('');
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (phone.length < 11) {
      setError('请输入正确的 11 位手机号');
      return;
    }
    if (!isLogin && !nickname.trim()) {
      setError('请输入一个可爱的昵称');
      return;
    }
    if (password.length < 6) {
      setError('密码长度至少 6 位');
      return;
    }
    const users = getDBUsers();
    if (isLogin) {
      const user = users[phone];
      if (user && user.password === password) {
        onAuthSuccess(user);
      } else {
        setError('手机号或密码错误');
      }
    } else {
      if (users[phone]) {
        setError('该手机号已注册');
        return;
      }
      const newUser: UserProfile = { phone, password, nickname: nickname.trim() };
      saveDBUser(newUser);
      onAuthSuccess(newUser);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#fff5f7] p-4">
      <div className="bg-white p-8 rounded-[2.5rem] shadow-2xl w-full max-w-md border border-pink-100 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-pink-400 to-rose-300"></div>
        <div className="text-center mb-8">
          <div className="inline-flex p-4 bg-pink-50 rounded-full mb-4">
            <Heart className="w-10 h-10 text-pink-500 fill-pink-500 animate-pulse" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 font-serif">恋爱共享空间</h1>
          <p className="text-gray-400 text-sm mt-2">{isLogin ? '欢迎回来，亲爱的' : '注册一个属于你们的账号'}</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-3">
            {!isLogin && (
              <div className="relative">
                <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-pink-300" />
                <input
                  type="text"
                  placeholder="你的昵称"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  className="w-full pl-12 pr-6 py-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-pink-200 focus:bg-white focus:outline-none transition-all"
                  required
                />
              </div>
            )}
            <div className="relative">
              <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-pink-300" />
              <input
                type="tel"
                placeholder="手机号码"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full pl-12 pr-6 py-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-pink-200 focus:bg-white focus:outline-none transition-all text-lg"
                maxLength={11}
                required
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-pink-300" />
              <input
                type="password"
                placeholder="登录密码"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-12 pr-6 py-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-pink-200 focus:bg-white focus:outline-none transition-all text-lg"
                required
              />
            </div>
          </div>
          {error && <p className="text-red-400 text-center text-sm font-medium">{error}</p>}
          <button
            type="submit"
            className="w-full py-4 bg-gradient-to-r from-pink-500 to-rose-400 text-white rounded-2xl font-bold text-lg shadow-lg shadow-pink-100 hover:scale-[1.02] active:scale-95 transition-all"
          >
            {isLogin ? '登录' : '注册并登录'}
          </button>
        </form>
        <div className="mt-8 text-center">
          <button 
            onClick={() => { setIsLogin(!isLogin); setError(''); }}
            className="text-pink-400 font-medium hover:text-pink-500 transition-colors"
          >
            {isLogin ? '还没有账号？点此注册' : '已有账号？点此登录'}
          </button>
        </div>
      </div>
    </div>
  );
};

// --- Pairing Component ---
const Pairing = ({ currentUser, onPairSuccess, onLogout }: { currentUser: UserProfile, onPairSuccess: (partnerPhone: string) => void, onLogout: () => void }) => {
  const [partnerPhone, setPartnerPhone] = useState('');
  const [error, setError] = useState('');

  const handlePair = (e: React.FormEvent) => {
    e.preventDefault();
    if (partnerPhone === currentUser.phone) {
      setError('不能填写自己的号码哦');
      return;
    }
    if (partnerPhone.length < 11) {
      setError('请输入正确的 11 位手机号');
      return;
    }
    const users = getDBUsers();
    if (users[currentUser.phone]) {
      users[currentUser.phone].partnerPhone = partnerPhone;
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
      onPairSuccess(partnerPhone);
    } else {
      setError('登录状态异常');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#fff5f7] p-4 relative">
      <button 
        onClick={onLogout}
        className="absolute top-8 right-8 flex items-center gap-2 text-pink-400 font-bold hover:text-pink-500 transition-colors px-4 py-2 bg-white rounded-full shadow-sm border border-pink-50 z-10"
      >
        <LogOut className="w-4 h-4" /> 退出登录
      </button>
      <div className="bg-white p-10 rounded-[3rem] shadow-xl w-full max-w-lg text-center border border-pink-100">
        <div className="mb-4 text-pink-500 font-bold text-lg">你好，{currentUser.nickname}！</div>
        <div className="flex justify-center items-center gap-4 mb-8">
          <div className="w-16 h-16 rounded-full bg-pink-100 flex items-center justify-center"><Phone className="w-8 h-8 text-pink-500" /></div>
          <ArrowRight className="w-6 h-6 text-pink-200" />
          <div className="w-16 h-16 rounded-full bg-rose-100 flex items-center justify-center border-2 border-dashed border-rose-300"><Heart className="w-8 h-8 text-rose-300" /></div>
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-4">连接你的另一半</h2>
        <p className="text-gray-500 mb-8 leading-relaxed">输入对方注册时的手机号码。<br />一旦双方都填写了对方，你们就能共同开启甜蜜之旅。</p>
        <form onSubmit={handlePair} className="space-y-4">
          <input
            type="tel"
            placeholder="对方的手机号码"
            value={partnerPhone}
            onChange={(e) => setPartnerPhone(e.target.value)}
            className="w-full px-6 py-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-pink-200 focus:outline-none text-center text-xl tracking-widest"
            maxLength={11}
            required
          />
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button
            type="submit"
            className="w-full py-4 bg-pink-500 text-white rounded-2xl font-bold text-lg hover:bg-pink-600 transition-all flex items-center justify-center gap-2 shadow-lg shadow-pink-100"
          >
            开始连接 <UserPlus className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
};

// --- Main App ---
function App() {
  const [user, setUser] = useState<UserProfile | null>(() => {
    const session = localStorage.getItem(SESSION_KEY);
    if (!session) return null;
    return getDBUsers()[session] || null;
  });

  const [activeTab, setActiveTab] = useState<'gallery' | 'calendar'>('gallery');
  const [events, setEvents] = useState<EventCard[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedDayEvents, setSelectedDayEvents] = useState<EventCard[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [hasAiKey, setHasAiKey] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const [confirmModal, setConfirmModal] = useState<{ 
    isOpen: boolean; 
    title: string; 
    message: string; 
    onConfirm: () => void; 
    confirmColor?: string 
  }>({ isOpen: false, title: '', message: '', onConfirm: () => {} });

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [date, setDate] = useState(getLocalDateString());
  const [type, setType] = useState<'daily' | 'anniversary'>('daily');
  const [image, setImage] = useState<string | null>(null);
  const [tempLoveStartDate, setTempLoveStartDate] = useState(user?.loveStartDate || '');

  const diaryId = useMemo(() => user?.phone && user?.partnerPhone ? getDiaryId(user.phone, user.partnerPhone) : null, [user]);
  const partnerUser = useMemo(() => user?.partnerPhone ? getDBUsers()[user.partnerPhone] || null : null, [user]);
  const loveStartDate = useMemo(() => user?.loveStartDate || partnerUser?.loveStartDate || null, [user, partnerUser]);

  const daysTogether = useMemo(() => {
    if (!loveStartDate) return null;
    const start = new Date(loveStartDate);
    start.setHours(0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diff = today.getTime() - start.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    return days >= 0 ? days + 1 : 0;
  }, [loveStartDate]);

  const milestoneCards = useMemo(() => {
    if (!loveStartDate || !diaryId) return [];
    const cards: EventCard[] = [];
    const start = new Date(loveStartDate);
    const currentYear = new Date().getFullYear();
    const startYear = start.getFullYear();

    // Only yearly anniversaries, no 100-day milestones
    for (let y = 1; y <= currentYear - startYear + 1; y++) {
      const targetDate = new Date(start);
      targetDate.setFullYear(startYear + y);
      const dateStr = getLocalDateString(targetDate);
      
      // If user already has a persistent anniversary record for this specific day, don't show the virtual milestone
      const hasExistingRecord = events.some(e => e.date === dateStr && (e.type === 'anniversary' || e.type === 'milestone'));
      
      if (targetDate <= new Date() && !hasExistingRecord) {
        cards.push({
          id: `virtual-anni-${y}`,
          diaryId: diaryId,
          type: 'milestone',
          title: `在一起 ${y} 周年`,
          content: `岁月流转，爱意依然。感谢你陪我走过的第 ${y} 年。点此上传照片，记录这珍贵的一刻。`,
          date: dateStr,
          createdAt: targetDate.getTime(),
          author: 'system',
          milestoneType: 'year'
        });
      }
    }
    return cards;
  }, [loveStartDate, diaryId, events]);

  const refreshData = () => {
    if (!diaryId) return;
    setIsSyncing(true);
    const allEvents = getDBEvents();
    const filtered = allEvents.filter(e => e.diaryId === diaryId);
    setEvents(filtered);
    setTimeout(() => setIsSyncing(false), 400);
  };

  useEffect(() => {
    if (diaryId) refreshData();
    const sync = (e: StorageEvent) => { if (e.key === EVENTS_KEY || e.key === USERS_KEY) refreshData(); };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [diaryId]);

  useEffect(() => {
    const checkKey = async () => { if (window.aistudio?.hasSelectedApiKey) { setHasAiKey(await window.aistudio.hasSelectedApiKey()); } };
    checkKey();
  }, []);

  const handleAuthSuccess = (u: UserProfile) => { localStorage.setItem(SESSION_KEY, u.phone); setUser(u); setTempLoveStartDate(u.loveStartDate || ''); };
  const handlePairSuccess = (partnerPhone: string) => { if (user) setUser({ ...user, partnerPhone }); };

  const handleSaveSettings = () => {
    if (!user) return;
    const users = getDBUsers();
    if (users[user.phone]) {
      users[user.phone].loveStartDate = tempLoveStartDate;
      saveDBUser(users[user.phone]);
      setUser(users[user.phone]);
      setIsSettingsOpen(false);
      if (user.partnerPhone && users[user.partnerPhone]) {
        users[user.partnerPhone].loveStartDate = tempLoveStartDate;
        saveDBUser(users[user.partnerPhone]);
      }
    }
  };

  const handleLogoutClick = () => {
    setConfirmModal({
      isOpen: true, title: "要离开了吗？", message: "退出登录后将回到登录页面。",
      onConfirm: () => { localStorage.removeItem(SESSION_KEY); setUser(null); },
      confirmColor: "bg-gray-800"
    });
  };

  // --- Image Upload Handler ---
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    if (!title.trim() || !content.trim()) { alert('请完整填写标题和内容哦'); return; }
    if (!diaryId || !user) return;
    setIsSaving(true);
    const allEvents = getDBEvents();
    let newEventsList: EventCard[];
    
    // Treat milestone virtual IDs as new record creations
    const isVirtualMilestone = editingId?.startsWith('virtual-anni-');

    if (editingId && !isVirtualMilestone) {
      newEventsList = allEvents.map(e => 
        (e.id === editingId) ? { ...e, title: title.trim(), content: content.trim(), date, type, imageUrl: image || e.imageUrl } : e
      );
    } else {
      const newEvent: EventCard = {
        id: Date.now().toString(),
        diaryId: diaryId,
        title: title.trim(),
        content: content.trim(),
        date,
        // The state `type` is already 'daily' | 'anniversary'. No need to check for 'milestone'.
        type: type, 
        imageUrl: image || undefined,
        createdAt: Date.now(),
        author: user.phone
      };
      newEventsList = [newEvent, ...allEvents];
    }
    if (saveDBEvents(newEventsList)) {
      setEvents(newEventsList.filter(e => e.diaryId === diaryId));
      setIsModalOpen(false);
      resetForm();
    }
    setIsSaving(false);
  };

  const resetForm = () => { setTitle(''); setContent(''); setDate(getLocalDateString()); setType('daily'); setImage(null); setEditingId(null); };

  const handleEdit = (event: EventCard) => {
    setEditingId(event.id);
    setTitle(event.title);
    setContent(event.content);
    setDate(event.date);
    // Use a simpler check to avoid potential type mismatch between EventCard.type and state variable type.
    setType(event.type === 'daily' ? 'daily' : 'anniversary');
    setImage(event.imageUrl || null);
    setIsModalOpen(true);
  };

  const executeDelete = (id: string) => {
    const allEvents = getDBEvents();
    const updated = allEvents.filter(e => e.id !== id);
    if (saveDBEvents(updated)) setEvents(updated.filter(e => e.diaryId === diaryId));
  };

  const enhanceWithAI = async () => {
    if (!content.trim() || !hasAiKey) return;
    setIsEnhancing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `作为一个浪漫的恋爱管家，请帮我把下面这段日常记录润色得更温暖、更动人、更有文学气息。文字优美简洁，中文回答，控制在80字以内：\n\n"${content}"`,
      });
      if (response.text) setContent(response.text.trim());
    } catch (e) { alert('AI 润色暂时不可用'); } finally { setIsEnhancing(false); }
  };

  const sortedEvents = useMemo(() => {
    return [...events, ...milestoneCards].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [events, milestoneCards]);

  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days = [];
    const prevMonthDays = new Date(year, month, 0).getDate();
    for (let i = firstDay - 1; i >= 0; i--) days.push({ day: prevMonthDays - i, current: false, date: new Date(year, month - 1, prevMonthDays - i) });
    for (let i = 1; i <= daysInMonth; i++) days.push({ day: i, current: true, date: new Date(year, month, i) });
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) days.push({ day: i, current: false, date: new Date(year, month + 1, i) });
    return days;
  }, [currentMonth]);

  const handleDayClick = (dayDate: Date) => {
    const dateStr = getLocalDateString(dayDate);
    const dayEvents = sortedEvents.filter(e => e.date === dateStr);
    if (dayEvents.length > 0) { setSelectedDayEvents(dayEvents); setSelectedDate(dateStr); setIsDetailOpen(true); }
  };

  if (!user) return <Auth onAuthSuccess={handleAuthSuccess} />;
  if (!user.partnerPhone) return <Pairing currentUser={user} onPairSuccess={handlePairSuccess} onLogout={handleLogoutClick} />;

  return (
    <div className="min-h-screen pb-32 bg-[#fff5f7]">
      <ActionConfirmModal isOpen={confirmModal.isOpen} onClose={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))} onConfirm={confirmModal.onConfirm} title={confirmModal.title} message={confirmModal.message} confirmColor={confirmModal.confirmColor} />
      
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-pink-100 px-6 py-4 shadow-sm">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-tr from-pink-500 to-rose-400 rounded-xl flex items-center justify-center text-white shadow-pink-200 shadow-lg rotate-3"><Heart className="w-5 h-5 fill-current" /></div>
            <div>
              <h1 className="text-xl font-bold text-gray-800 font-serif">SweetHome</h1>
              <div className="flex items-center gap-1.5"><span className={`w-1.5 h-1.5 rounded-full ${isSyncing ? 'bg-pink-300' : 'bg-green-400 animate-pulse'}`}></span><p className="text-[10px] text-pink-400 tracking-wider uppercase font-bold">已连接</p></div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-pink-50 rounded-full border border-pink-100 text-sm font-bold text-pink-500">{user.nickname}{partnerUser && <> <Heart className="w-3 h-3 text-pink-300 fill-current" /> {partnerUser.nickname}</>}</div>
            <button onClick={() => setIsSettingsOpen(true)} className="p-2.5 text-gray-400 hover:text-pink-500 transition-colors bg-white rounded-full border border-pink-50 shadow-sm"><Settings className="w-5 h-5" /></button>
            <button onClick={handleLogoutClick} className="p-2.5 text-gray-400 hover:text-pink-500 transition-colors bg-white rounded-full border border-pink-50 shadow-sm"><LogOut className="w-5 h-5" /></button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pt-8">
        <div className="flex justify-center mb-8">
          <div className="bg-white p-1.5 rounded-full shadow-sm border border-pink-100 inline-flex">
            <button onClick={() => setActiveTab('gallery')} className={`flex items-center gap-2 px-6 py-2 rounded-full font-bold text-sm transition-all ${activeTab === 'gallery' ? 'bg-pink-500 text-white shadow-md' : 'text-gray-400 hover:text-pink-400'}`}><LayoutGrid className="w-4 h-4" /> 橱窗</button>
            <button onClick={() => setActiveTab('calendar')} className={`flex items-center gap-2 px-6 py-2 rounded-full font-bold text-sm transition-all ${activeTab === 'calendar' ? 'bg-pink-500 text-white shadow-md' : 'text-gray-400 hover:text-pink-400'}`}><CalendarIcon className="w-4 h-4" /> 时光历</button>
          </div>
        </div>

        {activeTab === 'gallery' ? (
          <>
            <section className="mb-12">
              <div className="bg-white rounded-[3rem] p-10 border border-pink-100 shadow-xl shadow-pink-100/20 text-center relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-pink-300 via-rose-400 to-pink-300"></div>
                <div className="relative z-10">
                  {daysTogether !== null ? (
                    <>
                      <p className="text-pink-400 font-bold uppercase tracking-[0.2em] text-xs mb-4">我们的爱已萌芽</p>
                      <div className="flex items-baseline justify-center gap-3"><span className="text-7xl font-black text-transparent bg-clip-text bg-gradient-to-b from-gray-800 to-gray-600 font-serif">{daysTogether}</span><span className="text-2xl font-bold text-pink-500">DAYS</span></div>
                      <p className="mt-4 text-gray-400 text-sm font-medium">Since {loveStartDate}</p>
                    </>
                  ) : (
                    <div className="py-4"><p className="text-gray-400 mb-6 font-medium">还没有设置恋爱起点</p><button onClick={() => setIsSettingsOpen(true)} className="px-8 py-3 bg-pink-500 text-white rounded-full font-bold shadow-lg shadow-pink-100 flex items-center gap-2 mx-auto hover:scale-105 transition-transform"><CalendarIcon className="w-4 h-4" /> 设置起始日</button></div>
                  )}
                </div>
              </div>
            </section>

            <section>
              <div className="flex items-center justify-between mb-8"><div className="flex items-center gap-2"><Camera className="w-5 h-5 text-gray-500" /><h2 className="text-xl font-bold text-gray-800 font-serif">时光橱窗</h2></div><button onClick={() => { resetForm(); setIsModalOpen(true); }} className="px-6 py-2.5 bg-pink-500 text-white rounded-full font-bold shadow-lg shadow-pink-100 flex items-center gap-2 hover:scale-105 transition-all"><Plus className="w-4 h-4" /> 记录时刻</button></div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {sortedEvents.map(event => {
                  const isSpecial = event.type === 'milestone' || event.type === 'anniversary';
                  const isVirtual = event.author === 'system';
                  const authorUser = isVirtual ? null : (event.author === user.phone ? user : partnerUser);
                  return (
                    <div key={event.id} className={`group relative bg-white rounded-[2.5rem] overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 border flex flex-col h-full ${isSpecial ? 'border-pink-200 ring-4 ring-pink-50 ring-offset-0' : 'border-gray-100'}`}>
                      {isSpecial && <div className="absolute top-4 right-4 z-20"><div className="bg-pink-500 text-white p-2 rounded-full animate-bounce shadow-lg"><Star className="w-4 h-4 fill-current" /></div></div>}
                      {event.imageUrl ? <div className="relative aspect-square overflow-hidden"><img src={event.imageUrl} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" /></div> : (isVirtual && <div className="aspect-square bg-pink-50 flex items-center justify-center text-pink-200"><Camera className="w-16 h-16 opacity-30" /></div>)}
                      <div className="p-8 flex-grow">
                        <div className="flex items-center justify-between mb-4"><span className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest ${isSpecial ? 'bg-pink-500 text-white' : 'bg-pink-50 text-pink-400'}`}>{isSpecial ? '周年纪念' : '日常'}</span><span className="text-xs text-gray-400 font-bold">{event.date}</span></div>
                        <h3 className={`text-2xl font-bold mb-3 font-serif line-clamp-1 ${isSpecial ? 'text-pink-600' : 'text-gray-800'}`}>{event.title}</h3>
                        <p className={`text-sm leading-relaxed line-clamp-4 whitespace-pre-wrap ${isVirtual ? 'text-pink-400 italic font-medium' : 'text-gray-500'}`}>{event.content}</p>
                      </div>
                      <div className="px-8 py-6 border-t border-gray-50 flex items-center justify-between bg-gray-50/30">
                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">{isVirtual ? '系统记录 (未完善)' : (authorUser?.nickname || '未知')}</span>
                        <div className="flex items-center gap-3 opacity-60 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => handleEdit(event)} className="p-2 text-gray-400 hover:text-pink-500 transition-colors" title="编辑"><Edit3 className="w-4 h-4" /></button>
                          {!isVirtual && <button onClick={() => setConfirmModal({isOpen:true, title:"删除记忆", message:"这段回忆将永久消失...", onConfirm:()=>executeDelete(event.id), confirmColor:"bg-red-500"})} className="p-2 text-gray-400 hover:text-red-400 transition-colors" title="删除"><Trash2 className="w-4 h-4" /></button>}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        ) : (
          <section className="bg-white rounded-[3rem] p-8 md:p-12 shadow-xl shadow-pink-100/20 border border-pink-100">
            <div className="flex items-center justify-between mb-10"><h2 className="text-2xl font-bold text-gray-800 font-serif">时光历</h2><div className="flex items-center gap-6"><button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))} className="p-3 bg-pink-50 text-pink-500 rounded-full hover:bg-pink-100 transition-colors"><ChevronLeft className="w-6 h-6" /></button><span className="text-xl font-bold text-gray-700 min-w-[140px] text-center font-serif">{currentMonth.getFullYear()}年 {currentMonth.getMonth() + 1}月</span><button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))} className="p-3 bg-pink-50 text-pink-500 rounded-full hover:bg-pink-100 transition-colors"><ChevronRight className="w-6 h-6" /></button></div></div>
            <div className="grid grid-cols-7 gap-2 mb-4">
              {['日', '一', '二', '三', '四', '五', '六'].map(d => <div key={d} className="text-center text-sm font-bold text-pink-300 py-4">{d}</div>)}
              {calendarDays.map((day, idx) => {
                const dateStr = getLocalDateString(day.date);
                const dayEvents = sortedEvents.filter(e => e.date === dateStr);
                const hasMy = dayEvents.some(e => e.author === user.phone);
                const hasTa = dayEvents.some(e => e.author === user.partnerPhone);
                const hasSystem = dayEvents.some(e => e.author === 'system');
                return (
                  <div key={idx} onClick={() => handleDayClick(day.date)} className={`relative aspect-square flex flex-col items-center justify-center rounded-3xl cursor-pointer transition-all ${day.current ? 'hover:bg-pink-50' : 'opacity-20 pointer-events-none'}`}>
                    <span className={`text-lg font-bold ${day.current ? 'text-gray-700' : 'text-gray-300'}`}>{day.day}</span>
                    <div className="flex gap-0.5 mt-1.5 h-3">{hasMy && <Heart className="w-3 h-3 text-pink-500 fill-pink-500" />}{hasTa && <Heart className="w-3 h-3 text-purple-400 fill-purple-400" />}{hasSystem && <Star className="w-3 h-3 text-amber-400 fill-amber-400" />}</div>
                  </div>
                );
              })}
            </div>
            <div className="mt-8 flex justify-center gap-8 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
              <div className="flex items-center gap-2"><div className="w-2 h-2 bg-pink-500 rounded-full"></div>你的</div><div className="flex items-center gap-2"><div className="w-2 h-2 bg-purple-400 rounded-full"></div>Ta的</div><div className="flex items-center gap-2"><div className="w-2 h-2 bg-amber-400 rounded-full"></div>周年</div>
            </div>
          </section>
        )}
      </main>

      <button onClick={() => { resetForm(); setIsModalOpen(true); }} className="md:hidden fixed bottom-10 right-8 w-16 h-16 bg-pink-500 rounded-full flex items-center justify-center text-white shadow-2xl z-40 active:scale-90 transition-transform"><Plus className="w-8 h-8" /></button>

      {/* Editor Modal */}
      <div className={`fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm transition-all duration-300 ${isModalOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`}>
        <div className={`bg-white w-full max-w-lg rounded-[2.5rem] overflow-hidden shadow-2xl transition-all duration-300 transform ${isModalOpen ? 'scale-100 translate-y-0' : 'scale-95 translate-y-8'}`}>
          <div className="flex items-center justify-between p-6 border-b border-gray-100"><h3 className="text-xl font-bold text-gray-800">{editingId ? "完善/修改回忆" : "记录瞬间"}</h3><button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors"><X className="w-6 h-6 text-gray-400" /></button></div>
          <div className="p-6 overflow-y-auto max-h-[80vh] space-y-6">
            <input type="text" placeholder="起个名字..." value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-5 py-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-pink-200 outline-none transition-all" />
            <div className="grid grid-cols-2 gap-4">
              <select value={type} onChange={(e) => setType(e.target.value as any)} className="w-full px-5 py-4 bg-gray-50 rounded-2xl border-2 border-transparent outline-none cursor-pointer focus:bg-white"><option value="daily">日常记录</option><option value="anniversary">周年纪念</option></select>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-5 py-4 bg-gray-50 rounded-2xl border-2 border-transparent outline-none focus:bg-white" />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between"><label className="text-sm font-bold text-gray-700">描述</label>{hasAiKey && <button onClick={enhanceWithAI} disabled={!content.trim() || isEnhancing || isSaving} className="flex items-center gap-1.5 text-xs font-bold text-pink-500 disabled:opacity-50">{isEnhancing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />} AI润色</button>}</div>
              <textarea rows={4} placeholder="那一刻的心情..." value={content} onChange={(e) => setContent(e.target.value)} className="w-full px-5 py-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-pink-200 outline-none resize-none" />
            </div>
            <div className="relative h-40 group cursor-pointer">
              <input type="file" accept="image/*" onChange={handleImageUpload} className="absolute inset-0 opacity-0 cursor-pointer z-10" />
              {image ? <div className="w-full h-full rounded-[2rem] overflow-hidden border-2 border-pink-50"><img src={image} className="w-full h-full object-cover" /></div> : <div className="w-full h-full border-2 border-dashed border-pink-100 rounded-[2rem] flex flex-col items-center justify-center gap-2 bg-pink-50/20"><Camera className="w-8 h-8 text-pink-200" /><p className="text-xs text-pink-300 font-bold">点击上传合照</p></div>}
            </div>
            <button onClick={handleSave} disabled={isSaving} className="w-full py-5 bg-pink-500 text-white rounded-[1.5rem] font-bold text-lg shadow-xl shadow-pink-100 hover:scale-[1.01] active:scale-95 transition-all flex items-center justify-center gap-2">{isSaving && <Loader2 className="w-5 h-5 animate-spin" />}保存这份爱</button>
          </div>
        </div>
      </div>

      <div className={`fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm transition-all duration-300 ${isDetailOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`}>
        <div className={`bg-[#fff5f7] w-full max-w-2xl rounded-[3rem] overflow-hidden shadow-2xl transition-all duration-300 transform ${isDetailOpen ? 'scale-100 translate-y-0' : 'scale-95 translate-y-8'}`}>
          <div className="flex items-center justify-between p-8 border-b border-pink-100 bg-white"><h3 className="text-2xl font-bold text-gray-800 font-serif">{selectedDate} 的回忆</h3><button onClick={() => setIsDetailOpen(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors"><X className="w-6 h-6 text-gray-400" /></button></div>
          <div className="p-8 overflow-y-auto max-h-[70vh] space-y-8">
            {selectedDayEvents.map(event => (
              <div key={event.id} className="bg-white rounded-[2rem] p-6 shadow-sm border border-pink-50 flex flex-col md:flex-row gap-6">
                {event.imageUrl && <div className="w-full md:w-32 h-32 rounded-2xl overflow-hidden flex-shrink-0"><img src={event.imageUrl} className="w-full h-full object-cover" /></div>}
                <div className="flex-grow">
                  <div className="flex items-center justify-between mb-2"><span className={`text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full ${event.type === 'anniversary' || event.type === 'milestone' ? 'bg-pink-500 text-white' : 'bg-pink-50 text-pink-500'}`}>{event.type === 'anniversary' || event.type === 'milestone' ? '周年纪念' : '日记'}</span><span className="text-[10px] text-gray-400 font-bold">{event.author === 'system' ? '系统占位' : (event.author === user.phone ? user.nickname : partnerUser?.nickname)}</span></div>
                  <h4 className="text-xl font-bold text-gray-800 mb-2">{event.title}</h4><p className="text-gray-500 text-sm leading-relaxed">{event.content}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className={`fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm transition-all duration-300 ${isSettingsOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`}>
        <div className={`bg-white w-full max-w-sm rounded-[2.5rem] overflow-hidden shadow-2xl transition-all duration-300 transform ${isSettingsOpen ? 'scale-100 translate-y-0' : 'scale-95 translate-y-8'}`}>
          <div className="p-8 text-center">
            <div className="w-16 h-16 bg-pink-50 rounded-full flex items-center justify-center mx-auto mb-4"><CalendarIcon className="w-8 h-8 text-pink-500" /></div>
            <h3 className="text-xl font-bold text-gray-800 mb-2 font-serif">恋爱起点设置</h3>
            <input type="date" value={tempLoveStartDate} onChange={(e) => setTempLoveStartDate(e.target.value)} className="w-full px-5 py-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-pink-200 outline-none text-center font-bold" />
            <div className="flex gap-3 pt-6"><button onClick={() => setIsSettingsOpen(false)} className="flex-1 py-3.5 bg-gray-50 text-gray-500 rounded-2xl font-bold">取消</button><button onClick={handleSaveSettings} className="flex-1 py-3.5 bg-pink-500 text-white rounded-2xl font-bold shadow-lg">保存</button></div>
          </div>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800&family=Noto+Sans+SC:wght@400;500;700;900&display=swap');
        body { font-family: 'Noto Sans SC', sans-serif; background-color: #fff5f7; overflow-x: hidden; }
        .font-serif { font-family: 'Playfair Display', serif; }
        .line-clamp-1 { display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; overflow: hidden; }
        .line-clamp-4 { display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden; }
      `}</style>
    </div>
  );
}

const container = document.getElementById('root');
if (container) {
  const global = window as any;
  if (!global.__root) global.__root = createRoot(container);
  global.__root.render(<App />);
}
