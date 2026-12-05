import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import TopicSelector from './components/TopicSelector';
import DecisionTree from './components/DecisionTree';
import AdminDashboard from './components/AdminDashboard';
import BackgroundMusic from './components/BackgroundMusic';
import MobileBottomNav from './components/MobileBottomNav';
import BreathingModal from './components/BreathingModal';
import LiveChatWidget from './components/LiveChatWidget';
import { soundFx } from './lib/sound';
import { recordVisit, getVisitCount, syncPendingLocalFeedbacks } from './lib/supabase';
import questionsData from './data/questions_data.json';

const THEME_STORAGE_KEY = 'studyzen_dark_mode';

export default function App() {
  const [problems] = useState(questionsData);
  const [selectedProblem, setSelectedProblem] = useState(null);
  const [isStarted, setIsStarted] = useState(false);
  const [isAdminDashboardOpen, setIsAdminDashboardOpen] = useState(false);
  const [isBreathingModalOpen, setIsBreathingModalOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [visitCount, setVisitCount] = useState(0);

  // Quản lý Chế độ Tối (Dark Mode)
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved !== null) {
      return saved === 'true';
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem(THEME_STORAGE_KEY, isDarkMode.toString());
  }, [isDarkMode]);

  const toggleDarkMode = () => {
    soundFx.playChime();
    setIsDarkMode(prev => !prev);
  };

  // Khởi tạo lượt truy cập & đồng bộ bù đánh giá cục bộ (nếu có)
  useEffect(() => {
    recordVisit().then((count) => setVisitCount(count));
    syncPendingLocalFeedbacks();
  }, []);

  // Đồng bộ trạng thái âm thanh
  useEffect(() => {
    soundFx.setMuted(isMuted);
  }, [isMuted]);

  // Chọn vấn đề để gỡ rối
  const handleSelectProblem = (prob) => {
    soundFx.playChime();
    if (prob?.Id) {
      localStorage.setItem('studyzen_last_problem_id', prob.Id);
    }
    setSelectedProblem(prob);
  };

  // Quay lại trang danh mục
  const handleBackToTopics = () => {
    soundFx.playBack();
    setSelectedProblem(null);
    setIsStarted(true);
  };

  // Về trang chủ giới thiệu
  const handleGoHome = () => {
    soundFx.playBack();
    setSelectedProblem(null);
    setIsStarted(false);
  };

  // Mở danh sách tình huống (Khám phá)
  const handleExploreTopics = () => {
    soundFx.playChime();
    setSelectedProblem(null);
    setIsStarted(true);
  };

  return (
    <div className="min-h-screen bg-transparent dark:bg-[#131f24] text-slate-800 dark:text-[#e6eef2] flex flex-col font-sans transition-colors duration-250">
      
      {/* Background Ambient Chill Music */}
      <BackgroundMusic isPlaying={isMusicPlaying} />

      {/* Header */}
      <Header
        visitCount={visitCount}
        isMuted={isMuted}
        setIsMuted={setIsMuted}
        isMusicPlaying={isMusicPlaying}
        setIsMusicPlaying={setIsMusicPlaying}
        isDarkMode={isDarkMode}
        toggleDarkMode={toggleDarkMode}
        onOpenDashboard={() => setIsAdminDashboardOpen(true)}
        onOpenBreathingModal={() => setIsBreathingModalOpen(true)}
        onGoHome={handleGoHome}
        onExplore={handleExploreTopics}
        activeTab={selectedProblem || isStarted ? 'explore' : 'home'}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6">
        {!selectedProblem ? (
          <TopicSelector
            problems={problems}
            isStarted={isStarted}
            setIsStarted={setIsStarted}
            onSelectProblem={handleSelectProblem}
            onOpenBreathingModal={() => setIsBreathingModalOpen(true)}
          />
        ) : (
          <DecisionTree
            problem={selectedProblem}
            onBackToTopics={handleBackToTopics}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="mt-12 sm:mt-16 border-t border-pink-100/80 dark:border-[#37464f] bg-white/75 dark:bg-[#1c2b33] backdrop-blur-md py-8 text-center text-xs text-slate-500 dark:text-[#8fa5b1] pb-24 sm:pb-8 transition-colors">
        <div className="max-w-6xl mx-auto px-4 space-y-2">
          <p className="font-bold text-slate-700 dark:text-[#e6eef2]">
            Trợ lý gỡ rối học tập - Công cụ hỗ trợ học sinh THPT nhận diện, ứng phó với khó khăn học tập và quản lý căng thẳng nhằm nâng cao năng lực tự giải quyết vấn đề.
          </p>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Bar (Chỉ hiển thị trên điện thoại) */}
      <MobileBottomNav
        isMusicPlaying={isMusicPlaying}
        setIsMusicPlaying={setIsMusicPlaying}
        isDarkMode={isDarkMode}
        toggleDarkMode={toggleDarkMode}
        onOpenDashboard={() => setIsAdminDashboardOpen(true)}
        onOpenBreathingModal={() => setIsBreathingModalOpen(true)}
        onGoHome={handleBackToTopics}
      />

      {/* Modal Bài tập hạ nhiệt 60s */}
      <BreathingModal
        isOpen={isBreathingModalOpen}
        onClose={() => setIsBreathingModalOpen(false)}
      />

      {/* Dashboard Thống kê dành cho Thầy cô */}
      <AdminDashboard
        isOpen={isAdminDashboardOpen}
        onClose={() => setIsAdminDashboardOpen(false)}
      />

      {/* Nút Chat trực tiếp ẩn danh & kết nối Zalo cô giáo */}
      <LiveChatWidget />

    </div>
  );
}
