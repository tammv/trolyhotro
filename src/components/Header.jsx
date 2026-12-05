import React from 'react';
import { Volume2, VolumeX, Music, BarChart3, Sparkles, Sun, Moon, Home, BookOpen, HelpCircle, Zap } from 'lucide-react';

export default function Header({
  visitCount,
  isMuted,
  setIsMuted,
  isMusicPlaying,
  setIsMusicPlaying,
  isDarkMode,
  toggleDarkMode,
  onOpenDashboard,
  onOpenBreathingModal,
  onGoHome,
  onExplore,
  activeTab = 'home',
}) {
  const handleOpenHelpChat = () => {
    window.dispatchEvent(new CustomEvent('studyzen:open-chat'));
  };

  return (
    <div className="sticky top-0 z-30 pt-2.5 sm:pt-3.5 px-2.5 sm:px-6 pointer-events-none">
      <header className="pointer-events-auto max-w-6xl mx-auto rounded-2xl sm:rounded-full bg-white/90 dark:bg-[#1c2b33]/92 backdrop-blur-md border border-blue-100/90 dark:border-[#37464f] shadow-[0_8px_30px_-8px_rgba(37,99,235,0.14)] px-3 sm:px-5 h-14 sm:h-16 flex items-center justify-between gap-2 transition-colors">
        {/* Brand / Logo StudyZen */}
        <div
          onClick={onGoHome}
          className="flex items-center gap-2 sm:gap-2.5 cursor-pointer group select-none min-w-0 shrink-0"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-blue-50 dark:bg-[#12384a] border border-blue-200 dark:border-[#1c7aa6] flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform overflow-hidden shrink-0">
            <img src="/assets/mascot-logo.jpg" alt="StudyZen" className="w-full h-full object-cover" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-black text-blue-700 dark:text-[#1cb0f6] text-xs sm:text-base tracking-tight whitespace-nowrap">
                Trợ Lý Gỡ Rối Học Tập
              </span>
            </div>
            <p className="text-[10px] text-slate-500 dark:text-[#8fa5b1] hidden xl:block font-medium leading-tight whitespace-nowrap">
              Đồng hành cùng bạn trên hành trình học tập
            </p>
          </div>
        </div>

        {/* Center Navigation Pills (Desktop) */}
        <nav className="hidden lg:flex items-center gap-1 bg-slate-50/80 dark:bg-[#131f24]/70 p-1 rounded-full border border-slate-200/70 dark:border-[#37464f]">
          <button
            type="button"
            onClick={onGoHome}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'home'
                ? 'bg-blue-100/90 dark:bg-[#12384a] text-blue-700 dark:text-[#1cb0f6] shadow-2xs'
                : 'text-slate-600 dark:text-[#8fa5b1] hover:text-blue-600 hover:bg-white/70 dark:hover:bg-[#243640]'
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            <span>Trang chủ</span>
          </button>

          <button
            type="button"
            onClick={onExplore}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'explore'
                ? 'bg-blue-100/90 dark:bg-[#12384a] text-blue-700 dark:text-[#1cb0f6] shadow-2xs'
                : 'text-slate-600 dark:text-[#8fa5b1] hover:text-blue-600 hover:bg-white/70 dark:hover:bg-[#243640]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Khám phá</span>
          </button>

          <button
            type="button"
            onClick={onOpenDashboard}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold text-slate-600 dark:text-[#8fa5b1] hover:text-blue-600 hover:bg-white/70 dark:hover:bg-[#243640] transition-all cursor-pointer"
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Thống kê</span>
          </button>

          <button
            type="button"
            onClick={handleOpenHelpChat}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold text-slate-600 dark:text-[#8fa5b1] hover:text-blue-600 hover:bg-white/70 dark:hover:bg-[#243640] transition-all cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Trợ giúp</span>
          </button>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Nút Hạ nhiệt 60s */}
          <button
            type="button"
            onClick={onOpenBreathingModal}
            title="Dành 60 giây thở đều để dịu tâm trí"
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-teal-50 dark:bg-[#12384a] hover:bg-teal-100 dark:hover:bg-[#184d63] text-teal-700 dark:text-[#2dd4bf] border border-teal-200 dark:border-[#0d9488] text-xs font-extrabold transition-all cursor-pointer shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5 text-teal-600 dark:text-[#2dd4bf]" />
            <span className="hidden sm:inline whitespace-nowrap">Hạ nhiệt 60s</span>
          </button>

          {/* Visitor Counter Pill */}
          <div
            title="Tổng số lượt truy cập đã hỗ trợ học sinh"
            className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-full bg-blue-50/90 dark:bg-[#12384a] text-blue-700 dark:text-[#1cb0f6] text-xs font-bold border border-blue-200/80 dark:border-[#1c7aa6] shrink-0"
          >
            <Zap className="w-3.5 h-3.5 text-blue-600 dark:text-[#1cb0f6] fill-blue-500/20 shrink-0" />
            <span>{visitCount.toLocaleString('vi-VN')}</span>
            <span className="hidden md:inline">lượt xem</span>
          </div>

          {/* Nút Dark Mode */}
          <button
            type="button"
            onClick={toggleDarkMode}
            title={isDarkMode ? 'Chuyển sang Chế độ Sáng' : 'Chuyển sang Chế độ Tối (Dark Mode)'}
            className="p-2 rounded-full border border-slate-200 dark:border-[#37464f] bg-white dark:bg-[#243640] text-slate-600 dark:text-yellow-400 hover:bg-slate-50 transition-colors cursor-pointer shrink-0"
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-yellow-400" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Desktop Audio Controls */}
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsMuted(!isMuted)}
              title={isMuted ? 'Bật âm thanh hiệu ứng' : 'Tắt âm thanh hiệu ứng'}
              className={`p-2 rounded-full border text-xs cursor-pointer transition-colors ${
                isMuted
                  ? 'bg-slate-100 dark:bg-[#1c2b33] text-slate-400 border-slate-200 dark:border-[#37464f]'
                  : 'bg-blue-50 dark:bg-[#12384a] text-blue-600 dark:text-[#1cb0f6] border-blue-200 dark:border-[#1c7aa6]'
              }`}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setIsMusicPlaying(!isMusicPlaying)}
              title={isMusicPlaying ? 'Tắt nhạc nền thư giãn' : 'Bật nhạc nền thư giãn (Lo-fi/Calm)'}
              className={`p-2 rounded-full border text-xs cursor-pointer transition-colors ${
                isMusicPlaying
                  ? 'bg-indigo-50 dark:bg-[#1f2937] text-indigo-600 dark:text-indigo-400 border-indigo-300 dark:border-indigo-600'
                  : 'bg-slate-100 dark:bg-[#1c2b33] text-slate-400 border-slate-200 dark:border-[#37464f]'
              }`}
            >
              <Music className={`w-4 h-4 ${isMusicPlaying ? 'animate-pulse' : ''}`} />
            </button>
          </div>
        </div>
      </header>
    </div>
  );
}
