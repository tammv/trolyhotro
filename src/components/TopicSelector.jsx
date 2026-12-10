import React, { useState, useMemo, useEffect } from 'react';
import { 
  Search, 
  ArrowRight, 
  ArrowLeft,
  Sparkles, 
  ChevronDown, 
  ChevronUp, 
  ChevronLeft, 
  ChevronRight,
  Layers, 
  HelpCircle, 
  Clock, 
  UploadCloud, 
  Hourglass, 
  Compass, 
  Puzzle, 
  AlertTriangle, 
  Laptop, 
  CalendarRange, 
  FileQuestion, 
  Target, 
  HeartPulse, 
  Timer, 
  BrainCircuit, 
  FileSearch, 
  Edit3, 
  RefreshCw, 
  Frown, 
  Brain, 
  Flame,
  Heart,
  ShieldCheck,
  CheckCircle2,
  Wind,
  Volume2,
  X,
  Eye
} from 'lucide-react';
import { soundFx } from '../lib/sound';
import QuickSupport from './QuickSupport';
import StudyZenMascot from './StudyZenMascot';
import { mascotVoice, formatSentenceCase } from '../lib/ttsVoice';
import { buildSearchMeta, filterAndRankProblems } from '../lib/smartSearch';

// Bản đồ icon và màu sắc cho từng tình huống cụ thể
const PROBLEM_ICONS = {
  '1.1': { icon: Layers, color: 'text-blue-600 bg-blue-100 border-blue-300 shadow-[0_3px_0_#93c5fd]', tag: 'Quá tải bài tập' },
  '1.2': { icon: HelpCircle, color: 'text-indigo-600 bg-indigo-100 border-indigo-300 shadow-[0_3px_0_#a5b4fc]', tag: 'Chưa hiểu đề bài' },
  '1.3': { icon: Clock, color: 'text-amber-600 bg-amber-100 border-amber-300 shadow-[0_3px_0_#fcd34d]', tag: 'Thời hạn nộp' },
  '1.4': { icon: UploadCloud, color: 'text-teal-600 bg-teal-100 border-teal-300 shadow-[0_3px_0_#5eead4]', tag: 'Cách nộp bài' },
  '1.5': { icon: Hourglass, color: 'text-orange-600 bg-orange-100 border-orange-300 shadow-[0_3px_0_#fdba74]', tag: 'Hạn làm quá ngắn' },
  '1.6': { icon: Compass, color: 'text-cyan-600 bg-cyan-100 border-cyan-300 shadow-[0_3px_0_#67e8f9]', tag: 'Chưa biết bắt đầu' },
  '1.7': { icon: Puzzle, color: 'text-purple-600 bg-purple-100 border-purple-300 shadow-[0_3px_0_#d8b4fe]', tag: 'Gặp bài tập khó' },
  '1.8': { icon: AlertTriangle, color: 'text-red-600 bg-red-100 border-red-300 shadow-[0_3px_0_#fca5a5]', tag: 'Trễ hạn nộp' },
  '1.9': { icon: Laptop, color: 'text-emerald-600 bg-emerald-100 border-emerald-300 shadow-[0_3px_0_#86efac]', tag: 'Trục trặc kỹ thuật' },
  '1.10': { icon: CalendarRange, color: 'text-blue-600 bg-blue-100 border-blue-300 shadow-[0_3px_0_#93c5fd]', tag: 'Lịch thi dày đặc' },
  '1.11': { icon: FileQuestion, color: 'text-amber-600 bg-amber-100 border-amber-300 shadow-[0_3px_0_#fcd34d]', tag: 'Chưa rõ nội dung ôn' },
  '1.12': { icon: Target, color: 'text-emerald-600 bg-emerald-100 border-emerald-300 shadow-[0_3px_0_#86efac]', tag: 'Cách ôn thi' },
  '1.13': { icon: HeartPulse, color: 'text-pink-600 bg-pink-100 border-pink-300 shadow-[0_3px_0_#f9a8d4]', tag: 'Lo âu phòng thi' },
  '1.14': { icon: Timer, color: 'text-violet-600 bg-violet-100 border-violet-300 shadow-[0_3px_0_#c4b5fd]', tag: 'Phân bổ thời gian thi' },
  '1.15': { icon: BrainCircuit, color: 'text-indigo-600 bg-indigo-100 border-indigo-300 shadow-[0_3px_0_#a5b4fc]', tag: 'Bí câu khó trong giờ thi' },
  '1.16': { icon: FileSearch, color: 'text-rose-600 bg-rose-100 border-rose-300 shadow-[0_3px_0_#fda4af]', tag: 'Điểm chưa đạt' },
  '1.17': { icon: Edit3, color: 'text-blue-600 bg-blue-100 border-blue-300 shadow-[0_3px_0_#93c5fd]', tag: 'Sửa bài sau nhận xét' },
  '1.18': { icon: RefreshCw, color: 'text-amber-600 bg-amber-100 border-amber-300 shadow-[0_3px_0_#fcd34d]', tag: 'Lịch thi thay đổi' },
  '1.19': { icon: Frown, color: 'text-purple-600 bg-purple-100 border-purple-300 shadow-[0_3px_0_#d8b4fe]', tag: 'Lo lắng chờ điểm' },
  '1.20': { icon: Brain, color: 'text-cyan-600 bg-cyan-100 border-cyan-300 shadow-[0_3px_0_#67e8f9]', tag: 'Tiếc nuối câu sai' },
  '1.21': { icon: Flame, color: 'text-red-600 bg-red-100 border-red-300 shadow-[0_3px_0_#fca5a5]', tag: 'Nhiều môn thi 1 ngày' },
  '1.22': { icon: Heart, color: 'text-rose-600 bg-rose-100 border-rose-300 shadow-[0_3px_0_#fda4af]', tag: 'Cần người lắng nghe' },
  '1.23': { icon: HelpCircle, color: 'text-indigo-600 bg-indigo-100 border-indigo-300 shadow-[0_3px_0_#a5b4fc]', tag: 'Chưa theo kịp bài' },
  '1.24': { icon: ShieldCheck, color: 'text-amber-600 bg-amber-100 border-amber-300 shadow-[0_3px_0_#fcd34d]', tag: 'Áp lực gia đình' },
  '1.25': { icon: HeartPulse, color: 'text-teal-600 bg-teal-100 border-teal-300 shadow-[0_3px_0_#5eead4]', tag: 'Giấc ngủ & sinh hoạt' },
  '1.26': { icon: Frown, color: 'text-purple-600 bg-purple-100 border-purple-300 shadow-[0_3px_0_#d8b4fe]', tag: 'Giảm hào hứng học' },
  '1.27': { icon: Compass, color: 'text-pink-600 bg-pink-100 border-pink-300 shadow-[0_3px_0_#f9a8d4]', tag: 'Hồi hộp thuyết trình' },
  '1.28': { icon: ShieldCheck, color: 'text-emerald-600 bg-emerald-100 border-emerald-300 shadow-[0_3px_0_#86efac]', tag: 'Học phí & Tự học' },
  '1.29': { icon: RefreshCw, color: 'text-orange-600 bg-orange-100 border-orange-300 shadow-[0_3px_0_#fdba74]', tag: 'Nản lòng khi thử lại' },
  '1.30': { icon: CalendarRange, color: 'text-indigo-600 bg-indigo-100 border-indigo-300 shadow-[0_3px_0_#a5b4fc]', tag: 'Kế hoạch gián đoạn' },
  '1.31': { icon: Clock, color: 'text-amber-600 bg-amber-100 border-amber-300 shadow-[0_3px_0_#fcd34d]', tag: 'Trì hoãn buổi ôn' },
  '1.32': { icon: Target, color: 'text-rose-600 bg-rose-100 border-rose-300 shadow-[0_3px_0_#fda4af]', tag: 'Ôn lại chưa tăng điểm' },
  '1.33': { icon: Heart, color: 'text-rose-600 bg-rose-100 border-rose-300 shadow-[0_3px_0_#fda4af]', tag: 'Áp lực so sánh điểm' },
  '1.34': { icon: CheckCircle2, color: 'text-sky-600 bg-sky-100 border-sky-300 shadow-[0_3px_0_#7dd3fc]', tag: 'Chưa yên tâm trước thi' },
  '1.35': { icon: ShieldCheck, color: 'text-violet-600 bg-violet-100 border-violet-300 shadow-[0_3px_0_#c4b5fd]', tag: 'Mất tự tin & Ngại nói' },
  '1.36': { icon: BrainCircuit, color: 'text-amber-600 bg-amber-100 border-amber-300 shadow-[0_3px_0_#fcd34d]', tag: 'Nỗ lực ảo khi tự học' },
  '1.37': { icon: Layers, color: 'text-teal-600 bg-teal-100 border-teal-300 shadow-[0_3px_0_#5eead4]', tag: 'Học bù theo kịp bài' },
  '1.38': { icon: CalendarRange, color: 'text-indigo-600 bg-indigo-100 border-indigo-300 shadow-[0_3px_0_#a5b4fc]', tag: 'Cân bằng học trường & thêm' },
  '1.39': { icon: Puzzle, color: 'text-blue-600 bg-blue-100 border-blue-300 shadow-[0_3px_0_#93c5fd]', tag: 'Vận dụng vào bài mới' },
  '1.40': { icon: Clock, color: 'text-orange-600 bg-orange-100 border-orange-300 shadow-[0_3px_0_#fdba74]', tag: 'Bài nhóm sát hạn nộp' },
  '1.41': { icon: Laptop, color: 'text-rose-600 bg-rose-100 border-rose-300 shadow-[0_3px_0_#fda4af]', tag: 'Game & Mạng xã hội' },
  '1.42': { icon: HeartPulse, color: 'text-teal-600 bg-teal-100 border-teal-300 shadow-[0_3px_0_#5eead4]', tag: 'Giảm game & Ngủ đúng giờ' },
  '1.1a': { icon: Layers, color: 'text-blue-600 bg-blue-100 border-blue-300 shadow-[0_3px_0_#93c5fd]', tag: 'Ưu tiên bài sắp hạn' },
  '1.1b': { icon: Clock, color: 'text-indigo-600 bg-indigo-100 border-indigo-300 shadow-[0_3px_0_#a5b4fc]', tag: 'Học & Nghỉ ngơi' },
  '1.1c': { icon: AlertTriangle, color: 'text-amber-600 bg-amber-100 border-amber-300 shadow-[0_3px_0_#fcd34d]', tag: 'Lo trễ hạn nộp' },
  '1.2a': { icon: HelpCircle, color: 'text-purple-600 bg-purple-100 border-purple-300 shadow-[0_3px_0_#d8b4fe]', tag: 'Tìm việc đề yêu cầu' },
  '1.2b': { icon: FileQuestion, color: 'text-pink-600 bg-pink-100 border-pink-300 shadow-[0_3px_0_#f9a8d4]', tag: 'Sản phẩm & Trình bày' },
  '1.2c': { icon: Compass, color: 'text-sky-600 bg-sky-100 border-sky-300 shadow-[0_3px_0_#7dd3fc]', tag: 'Phân việc bài nhóm' },
  '1.43': { icon: Compass, color: 'text-indigo-600 bg-indigo-100 border-indigo-300 shadow-[0_3px_0_#a5b4fc]', tag: 'Môn học & Mục tiêu' },
  '1.44': { icon: Flame, color: 'text-amber-600 bg-amber-100 border-amber-300 shadow-[0_3px_0_#fcd34d]', tag: 'Môn ít hứng thú' },
  '1.45': { icon: HelpCircle, color: 'text-teal-600 bg-teal-100 border-teal-300 shadow-[0_3px_0_#5eead4]', tag: 'Chưa thấy liên hệ' },
  '1.46': { icon: Puzzle, color: 'text-blue-600 bg-blue-100 border-blue-300 shadow-[0_3px_0_#93c5fd]', tag: 'Hiểu mẫu & Tự làm' },
  '1.47': { icon: FileSearch, color: 'text-sky-600 bg-sky-100 border-sky-300 shadow-[0_3px_0_#7dd3fc]', tag: 'Đọc trước bài mới' },
  '1.48': { icon: CheckCircle2, color: 'text-emerald-600 bg-emerald-100 border-emerald-300 shadow-[0_3px_0_#86efac]', tag: 'Nêu căn cứ đáp án' },
  '1.49': { icon: Layers, color: 'text-purple-600 bg-purple-100 border-purple-300 shadow-[0_3px_0_#d8b4fe]', tag: 'Bài tập nhiều bước' },
  '1.50': { icon: Edit3, color: 'text-pink-600 bg-pink-100 border-pink-300 shadow-[0_3px_0_#f9a8d4]', tag: 'Viết bài so sánh' },
  '1.51': { icon: BrainCircuit, color: 'text-orange-600 bg-orange-100 border-orange-300 shadow-[0_3px_0_#fdba74]', tag: 'Hai nguồn khác nhau' },
  '1.52': { icon: FileSearch, color: 'text-blue-600 bg-blue-100 border-blue-300 shadow-[0_3px_0_#93c5fd]', tag: 'Chọn dữ kiện bài tập' },
  '1.53': { icon: Compass, color: 'text-indigo-600 bg-indigo-100 border-indigo-300 shadow-[0_3px_0_#a5b4fc]', tag: 'Chọn hướng giải quyết' },
  '1.54': { icon: Layers, color: 'text-cyan-600 bg-cyan-100 border-cyan-300 shadow-[0_3px_0_#67e8f9]', tag: 'Đề bài dài nhiều phần' },
  '1.55': { icon: Puzzle, color: 'text-purple-600 bg-purple-100 border-purple-300 shadow-[0_3px_0_#d8b4fe]', tag: 'Nhận diện kiến thức' },
  '1.56': { icon: Edit3, color: 'text-teal-600 bg-teal-100 border-teal-300 shadow-[0_3px_0_#5eead4]', tag: 'Sắp xếp ý bài làm' },
  '1.57': { icon: CalendarRange, color: 'text-amber-600 bg-amber-100 border-amber-300 shadow-[0_3px_0_#fcd34d]', tag: 'Chia việc nộp cuối tuần' },
  '1.58': { icon: Brain, color: 'text-rose-600 bg-rose-100 border-rose-300 shadow-[0_3px_0_#fda4af]', tag: 'Quên kiến thức khi làm' },
  '1.59': { icon: BrainCircuit, color: 'text-blue-600 bg-blue-100 border-blue-300 shadow-[0_3px_0_#93c5fd]', tag: 'Giải thích hiện tượng' },
  '1.60': { icon: Target, color: 'text-emerald-600 bg-emerald-100 border-emerald-300 shadow-[0_3px_0_#86efac]', tag: 'Chọn ngành lớp 12' },
  '1.61': { icon: Hourglass, color: 'text-orange-600 bg-orange-100 border-orange-300 shadow-[0_3px_0_#fdba74]', tag: 'Làm bài quá thời gian' },
  '1.62': { icon: RefreshCw, color: 'text-indigo-600 bg-indigo-100 border-indigo-300 shadow-[0_3px_0_#a5b4fc]', tag: 'Đề đổi dạng bài' },
  '1.63': { icon: HelpCircle, color: 'text-sky-600 bg-sky-100 border-sky-300 shadow-[0_3px_0_#7dd3fc]', tag: 'Gặp nội dung khó' },
  '1.64': { icon: Heart, color: 'text-pink-600 bg-pink-100 border-pink-300 shadow-[0_3px_0_#f9a8d4]', tag: 'Kỳ vọng gia đình' },
  '1.65': { icon: Wind, color: 'text-teal-600 bg-teal-100 border-teal-300 shadow-[0_3px_0_#5eead4]', tag: 'Tiếng ồn khi tự học' },
  '1.66': { icon: Clock, color: 'text-red-600 bg-red-100 border-red-300 shadow-[0_3px_0_#fca5a5]', tag: 'Sát hạn nộp bài' },
  '1.67': { icon: FileQuestion, color: 'text-purple-600 bg-purple-100 border-purple-300 shadow-[0_3px_0_#d8b4fe]', tag: 'Hỏi thầy cô sau giờ' },
  '1.68': { icon: HeartPulse, color: 'text-rose-600 bg-rose-100 border-rose-300 shadow-[0_3px_0_#fda4af]', tag: 'Mệt mỏi thiếu ngủ' },
  '1.69': { icon: AlertTriangle, color: 'text-amber-600 bg-amber-100 border-amber-300 shadow-[0_3px_0_#fcd34d]', tag: 'Chưa hiểu khái niệm' },
  '1.70': { icon: CheckCircle2, color: 'text-emerald-600 bg-emerald-100 border-emerald-300 shadow-[0_3px_0_#86efac]', tag: 'Chọn điều cải thiện' },
  '1.71': { icon: Flame, color: 'text-orange-600 bg-orange-100 border-orange-300 shadow-[0_3px_0_#fdba74]', tag: 'Việc nhà khi đang học' },
  '1.72': { icon: Heart, color: 'text-pink-600 bg-pink-100 border-pink-300 shadow-[0_3px_0_#f9a8d4]', tag: 'Chọn ngành & Gia đình' },
  '1.73': { icon: Compass, color: 'text-indigo-600 bg-indigo-100 border-indigo-300 shadow-[0_3px_0_#a5b4fc]', tag: 'Chọn hướng học' },
  '1.74': { icon: AlertTriangle, color: 'text-amber-600 bg-amber-100 border-amber-300 shadow-[0_3px_0_#fcd34d]', tag: 'Lo chọn sai tổ hợp' },
  '1.75': { icon: Layers, color: 'text-blue-600 bg-blue-100 border-blue-300 shadow-[0_3px_0_#93c5fd]', tag: 'Cách học từng môn lớp 10' },
  '1.76': { icon: HeartPulse, color: 'text-rose-600 bg-rose-100 border-rose-300 shadow-[0_3px_0_#fda4af]', tag: 'Ngại tham gia nhóm' },
  '1.77': { icon: Compass, color: 'text-teal-600 bg-teal-100 border-teal-300 shadow-[0_3px_0_#5eead4]', tag: 'Làm quen cách học THPT' },
  '1.78': { icon: CalendarRange, color: 'text-purple-600 bg-purple-100 border-purple-300 shadow-[0_3px_0_#d8b4fe]', tag: 'Theo dõi lịch học & bài' },
  '1.79': { icon: HelpCircle, color: 'text-sky-600 bg-sky-100 border-sky-300 shadow-[0_3px_0_#7dd3fc]', tag: 'Chưa biết hỏi ai' },
  '1.80': { icon: Clock, color: 'text-orange-600 bg-orange-100 border-orange-300 shadow-[0_3px_0_#fdba74]', tag: 'Áp lực lịch học thêm' },
};

const ITEMS_PER_PAGE = 6;

export default function TopicSelector({ 
  problems, 
  isStarted,
  setIsStarted,
  onSelectProblem,
  onOpenBreathingModal
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [previewProblem, setPreviewProblem] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [isMascotSpeaking, setIsMascotSpeaking] = useState(false);

  // Tự động phát giọng chào mừng của StudyZen ở màn hình đầu
  useEffect(() => {
    if (!isStarted) {
      let hasSpoken = false;

      const triggerGreeting = () => {
        if (hasSpoken) return;
        hasSpoken = true;
        setIsMascotSpeaking(true);
        mascotVoice.speak(
          "Mình là trợ lý gỡ rối học tập, hôm nay mình và bạn cùng gỡ rối học tập nha!",
          () => setIsMascotSpeaking(false)
        );
      };

      // 1. Tự động phát sau 600ms
      const timer = setTimeout(() => {
        triggerGreeting();
      }, 600);

      // 2. Dự phòng: nếu trình duyệt chặn autoplay trước khi người dùng tương tác,
      // tự động phát ngay ở lần chạm/click đầu tiên của học sinh
      const handleFirstInteraction = () => {
        triggerGreeting();
        window.removeEventListener('click', handleFirstInteraction);
        window.removeEventListener('touchstart', handleFirstInteraction);
      };

      window.addEventListener('click', handleFirstInteraction, { once: true });
      window.addEventListener('touchstart', handleFirstInteraction, { once: true });

      return () => {
        clearTimeout(timer);
        window.removeEventListener('click', handleFirstInteraction);
        window.removeEventListener('touchstart', handleFirstInteraction);
        mascotVoice.stop();
        setIsMascotSpeaking(false);
      };
    }
  }, [isStarted]);

  // Phân loại danh mục
  const categorizedProblems = useMemo(() => {
    return problems.map(prob => {
      const code = String(prob.Code);
      const iconMeta = PROBLEM_ICONS[code] || { 
        icon: HelpCircle, 
        color: 'text-blue-600 bg-blue-100 border-blue-300 shadow-[0_3px_0_#93c5fd]', 
        tag: 'Khó khăn học tập' 
      };

      let category = prob.Category || 'other';
      if (category === 'other') {
        if (['1.1', '1.1a', '1.1b', '1.1c', '1.2', '1.2a', '1.2b', '1.2c', '1.5', '1.6', '1.7', '1.8', '1.23', '1.37', '1.39'].includes(code)) {
          category = 'homework';
        } else if (['1.3', '1.4', '1.9', '1.18', '1.40'].includes(code)) {
          category = 'submission';
        } else if (['1.10', '1.11', '1.12', '1.13', '1.14', '1.15', '1.21', '1.32', '1.34'].includes(code)) {
          category = 'exam';
        } else if (['1.16', '1.17', '1.19', '1.20', '1.22', '1.24', '1.25', '1.26', '1.27', '1.28', '1.29', '1.30', '1.31', '1.33', '1.35', '1.36', '1.38', '1.41', '1.42'].includes(code)) {
          category = 'mindset';
        }
      }

      const enriched = {
        ...prob,
        Title: formatSentenceCase(prob.Title),
        Branches: (prob.Branches || []).map(b => ({
          ...b,
          BranchTitle: formatSentenceCase(b.BranchTitle || b.OptionText)
        })),
        category,
        IconComponent: iconMeta.icon,
        colorClass: iconMeta.color,
        tag: iconMeta.tag
      };
      enriched._searchMeta = buildSearchMeta(enriched);
      return enriched;
    });
  }, [problems]);

  // Đếm số lượng tình huống theo từng danh mục
  const categoryCounts = useMemo(() => {
    const counts = { all: categorizedProblems.length, homework: 0, submission: 0, exam: 0, mindset: 0 };
    categorizedProblems.forEach(p => {
      if (counts[p.category] !== undefined) counts[p.category]++;
    });
    return counts;
  }, [categorizedProblems]);

  const filteredProblems = useMemo(() => {
    return filterAndRankProblems(categorizedProblems, searchQuery, activeCategory);
  }, [categorizedProblems, activeCategory, searchQuery]);

  // Reset về trang 1 khi tìm kiếm hoặc đổi danh mục
  useEffect(() => {
    setCurrentPage(1);
    setPreviewProblem(null);
  }, [searchQuery, activeCategory]);

  const totalPages = Math.ceil(filteredProblems.length / ITEMS_PER_PAGE) || 1;
  const paginatedProblems = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredProblems.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredProblems, currentPage]);

  const handleStart = () => {
    soundFx.playChime();
    setIsStarted(true);
  };

  const handleOpenPreview = (e, prob) => {
    e.stopPropagation();
    soundFx.playChime();
    setPreviewProblem(prob);
  };

  const handleResumeRecent = () => {
    const lastId = localStorage.getItem('studyzen_last_problem_id');
    const found = lastId ? categorizedProblems.find((p) => p.Id === lastId) : null;
    if (found) {
      onSelectProblem(found);
    } else {
      handleStart();
    }
  };

  return (
    <div className="py-4 sm:py-8">
      
      {/* ============================================================== */}
      {/* 1. MÀN HÌNH CHÀO ĐÓN (HERO THOÁNG TRÊN NỀN STUDY-ZEN)          */}
      {/* ============================================================== */}
      {!isStarted ? (
        <div className="max-w-5xl mx-auto px-2 sm:px-4 py-2 sm:py-6 animate-fade-in-up">

          {/* Hero 2 cột thoáng trực tiếp trên nền minh họa */}
          <div className="py-4 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Cột trái: Thông điệp đồng cảm */}
            <div className="lg:col-span-7 space-y-4 sm:space-y-5 text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/85 dark:bg-[#12384a] backdrop-blur-sm text-pink-700 dark:text-[#1cb0f6] text-xs font-extrabold border border-pink-200/80 dark:border-[#1c7aa6] shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
                <span>Góc nhỏ bình tâm · Không chấm điểm · Không phán xét</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-black text-slate-900 dark:text-[#e6eef2] tracking-tight leading-[1.18]">
                Chào bạn, hôm nay{' '}
                <span className="relative inline-block text-pink-600 dark:text-[#1cb0f6]">
                  việc học
                  <svg
                    className="absolute -bottom-1.5 left-0 w-full h-2.5 text-amber-400"
                    viewBox="0 0 120 12"
                    preserveAspectRatio="none"
                  >
                    <path d="M2 8 Q 60 1, 118 7" stroke="currentColor" strokeWidth="4" fill="none" strokeLinecap="round" />
                  </svg>
                </span>{' '}
                của bạn thế nào?
              </h1>

              <div className="rounded-2xl bg-white/75 dark:bg-[#1c2b33]/90 backdrop-blur-md border border-pink-100/90 dark:border-[#37464f] p-4 sm:p-5 shadow-[0_6px_20px_-6px_rgba(236,72,153,0.1)]">
                <p className="text-sm sm:text-base font-bold text-slate-700 dark:text-[#d1e1ea] leading-relaxed italic">
                  “Bạn không cần phải giỏi ngay từ đầu. Bạn chỉ cần có một nơi giúp mình hiểu rõ hơn và tiến bộ từng ngày.”
                </p>
              </div>

              <p className="text-sm sm:text-base text-slate-600 dark:text-[#b2c4ce] leading-relaxed font-medium">
                Trợ lý gỡ rối học tập luôn ở đây để lắng nghe, giải đáp và đồng hành cùng bạn tháo gỡ từng nút thắt trong học tập.
              </p>

              {/* 2 Nút hành động chính */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <button
                  onClick={handleStart}
                  className="px-6 py-3.5 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 hover:brightness-105 active:translate-y-0.5 text-white text-sm sm:text-base font-black shadow-[0_8px_20px_-4px_rgba(236,72,153,0.45)] transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4 text-yellow-200 shrink-0" />
                  <span>Bắt đầu gỡ rối nhé!</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>

                <button
                  onClick={handleResumeRecent}
                  className="px-5 py-3.5 rounded-full bg-white/90 dark:bg-[#243640] hover:bg-white dark:hover:bg-[#2e424e] text-slate-700 dark:text-[#e6eef2] border border-pink-200/80 dark:border-[#37464f] shadow-sm font-extrabold text-sm sm:text-base transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Clock className="w-4 h-4 text-pink-600 dark:text-[#1cb0f6] shrink-0" />
                  <span>Học lại gần đây</span>
                </button>
              </div>
            </div>

            {/* Cột phải: Mascot giọt nước đội mũ cử nhân & Lời chào */}
            <div className="lg:col-span-5 flex flex-col items-center text-center relative">
              {/* Bong bóng hội thoại */}
              <div className="relative mb-2 bg-white/95 dark:bg-[#243640] px-4 py-2.5 rounded-2xl border border-pink-100 dark:border-[#37464f] shadow-md max-w-[300px]">
                <p className="text-xs sm:text-sm font-extrabold text-slate-800 dark:text-[#e6eef2] leading-snug">
                  “Mình là trợ lý gỡ rối học tập, hôm nay mình và bạn cùng gỡ rối học tập nha” ✨
                </p>
                <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-white dark:bg-[#243640] border-r border-b border-pink-100 dark:border-[#37464f] rotate-45"></div>
              </div>

              {/* Hình Mascot ngồi bàn học màu hồng */}
              <div
                className="cursor-pointer transition-transform hover:scale-103 active:scale-97 rounded-3xl overflow-hidden bg-white/85 dark:bg-white/95 p-2 border border-pink-100/90 dark:border-[#37464f] shadow-[0_10px_28px_-8px_rgba(236,72,153,0.18)]"
                onClick={() => {
                  soundFx.playPop();
                  setIsMascotSpeaking(true);
                  mascotVoice.speak(
                    "Mình là trợ lý gỡ rối học tập, hôm nay mình và bạn cùng gỡ rối học tập nha!",
                    () => setIsMascotSpeaking(false)
                  );
                }}
                title="Bấm vào Trợ lý gỡ rối học tập để nghe lời chào!"
              >
                <img
                  src="/assets/mascot-desk-pink.jpg"
                  alt="Trợ lý gỡ rối học tập ngồi bàn học màu hồng"
                  className="w-64 sm:w-80 h-auto object-contain rounded-2xl"
                />
              </div>

              {/* Nút nghe lời chào */}
              <button
                type="button"
                onClick={() => {
                  if (isMascotSpeaking) {
                    mascotVoice.stop();
                    setIsMascotSpeaking(false);
                  } else {
                    soundFx.playChime();
                    setIsMascotSpeaking(true);
                    mascotVoice.speak(
                      "Mình là trợ lý gỡ rối học tập, hôm nay mình và bạn cùng gỡ rối học tập nha!",
                      () => setIsMascotSpeaking(false)
                    );
                  }
                }}
                className={`mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-full transition-all border shadow-xs cursor-pointer text-xs font-bold ${
                  isMascotSpeaking
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white/90 hover:bg-white dark:bg-[#12384a] dark:hover:bg-[#18485e] text-blue-700 dark:text-[#1cb0f6] border-blue-200 dark:border-[#1c7aa6]'
                }`}
              >
                <Volume2 className={`w-3.5 h-3.5 ${isMascotSpeaking ? 'animate-bounce text-white' : 'animate-pulse'}`} />
                <span>{isMascotSpeaking ? 'Trợ lý đang nói...' : 'Nghe lời chào từ Trợ lý ✨'}</span>
              </button>
            </div>

          </div>

          {/* 4 Thẻ tiện ích bấm được trực tiếp (theo mẫu Hình 2) */}
          <div className="mt-4 sm:mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 text-left">
            <button
              type="button"
              onClick={handleStart}
              className="p-3.5 sm:p-4 rounded-2xl bg-white/88 dark:bg-[#1c2b33] backdrop-blur-md border border-blue-100/90 dark:border-[#37464f] shadow-[0_8px_22px_-8px_rgba(37,99,235,0.12)] hover:-translate-y-0.5 hover:border-blue-300 transition-all flex items-center justify-between gap-3 cursor-pointer text-left"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-blue-100/80 dark:bg-[#12384a] text-blue-600 dark:text-[#1cb0f6] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="font-black text-slate-900 dark:text-[#e6eef2] text-[13px] sm:text-sm leading-snug">Tình huống đa dạng</div>
                  <p className="text-xs text-slate-500 dark:text-[#8fa5b1] font-medium whitespace-nowrap">
                    Gỡ rối từng bước
                  </p>
                </div>
              </div>
              <span className="w-7 h-7 rounded-full bg-blue-50 dark:bg-[#243640] text-blue-600 dark:text-[#1cb0f6] flex items-center justify-center shrink-0">
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenBreathingModal}
              className="p-3.5 sm:p-4 rounded-2xl bg-white/88 dark:bg-[#1c2b33] backdrop-blur-md border border-blue-100/90 dark:border-[#37464f] shadow-[0_8px_22px_-8px_rgba(37,99,235,0.12)] hover:-translate-y-0.5 hover:border-teal-300 transition-all flex items-center justify-between gap-3 cursor-pointer text-left"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-teal-100/80 dark:bg-[#12384a] text-teal-600 dark:text-[#2dd4bf] flex items-center justify-center shrink-0">
                  <Wind className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="font-black text-slate-900 dark:text-[#e6eef2] text-[13px] sm:text-sm whitespace-nowrap">Hạ nhiệt 60 giây</div>
                  <p className="text-xs text-slate-500 dark:text-[#8fa5b1] font-medium whitespace-nowrap">
                    Thư giãn & thở đều
                  </p>
                </div>
              </div>
              <span className="w-7 h-7 rounded-full bg-teal-50 dark:bg-[#243640] text-teal-600 dark:text-[#2dd4bf] flex items-center justify-center shrink-0">
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundFx.playChime();
                setIsMascotSpeaking(true);
                mascotVoice.speak(
                  "Mỗi bước hướng dẫn đều có nút Nghe đọc dịu êm bằng tiếng Việt để đồng hành cùng bạn.",
                  () => setIsMascotSpeaking(false)
                );
              }}
              className="p-3.5 sm:p-4 rounded-2xl bg-white/88 dark:bg-[#1c2b33] backdrop-blur-md border border-blue-100/90 dark:border-[#37464f] shadow-[0_8px_22px_-8px_rgba(37,99,235,0.12)] hover:-translate-y-0.5 hover:border-indigo-300 transition-all flex items-center justify-between gap-3 cursor-pointer text-left"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-indigo-100/80 dark:bg-[#12384a] text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                  <Volume2 className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="font-black text-slate-900 dark:text-[#e6eef2] text-[13px] sm:text-sm whitespace-nowrap">Nghe đọc dịu êm</div>
                  <p className="text-xs text-slate-500 dark:text-[#8fa5b1] font-medium whitespace-nowrap">
                    Đọc từng bước
                  </p>
                </div>
              </div>
              <span className="w-7 h-7 rounded-full bg-indigo-50 dark:bg-[#243640] text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('studyzen:open-chat'))}
              className="p-3.5 sm:p-4 rounded-2xl bg-white/88 dark:bg-[#1c2b33] backdrop-blur-md border border-blue-100/90 dark:border-[#37464f] shadow-[0_8px_22px_-8px_rgba(37,99,235,0.12)] hover:-translate-y-0.5 hover:border-pink-300 transition-all flex items-center justify-between gap-3 cursor-pointer text-left"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-pink-100/80 dark:bg-[#12384a] text-pink-600 dark:text-pink-400 flex items-center justify-center shrink-0">
                  <Heart className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="font-black text-slate-900 dark:text-[#e6eef2] text-[13px] sm:text-sm whitespace-nowrap">Luôn đồng hành</div>
                  <p className="text-xs text-slate-500 dark:text-[#8fa5b1] font-medium whitespace-nowrap">
                    Chat ẩn danh 0đ
                  </p>
                </div>
              </div>
              <span className="w-7 h-7 rounded-full bg-pink-50 dark:bg-[#243640] text-pink-600 dark:text-pink-400 flex items-center justify-center shrink-0">
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          </div>

        </div>
      ) : (
        /* ============================================================== */
        /* 2. DANH SÁCH TÌNH HUỐNG (DUOLINGO 3D + PHÂN TRANG 6 VẤN ĐỀ)     */
        /* ============================================================== */
        <div className="animate-fade-in-up pb-16 sm:pb-8">
          
          {/* Header danh sách kiểu Hình 3: nút quay lại bên trái, tiêu đề giữa, mascot kính lúp bên phải */}
          <div className="relative max-w-5xl mx-auto mb-6 sm:mb-8 px-2 sm:px-4">
            <div className="flex items-center justify-center sm:justify-start mb-4">
              <button
                onClick={() => {
                  soundFx.playBack();
                  setIsStarted(false);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/90 dark:bg-[#1c2b33] backdrop-blur-md text-slate-700 dark:text-[#e6eef2] hover:text-blue-600 dark:hover:text-[#1cb0f6] border border-blue-100 dark:border-[#37464f] shadow-sm text-xs sm:text-sm font-bold transition-all cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 text-slate-400" />
                <span>Quay lại trang giới thiệu</span>
              </button>
            </div>

            <div className="text-center max-w-2xl mx-auto relative">
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 dark:text-[#e6eef2] tracking-tight">
                Chọn vấn đề bạn đang cần{' '}
                <span className="relative inline-block text-pink-600 dark:text-[#1cb0f6]">
                  gỡ rối
                  <svg
                    className="absolute -bottom-1 left-0 w-full h-2 text-amber-400"
                    viewBox="0 0 120 12"
                    preserveAspectRatio="none"
                  >
                    <path d="M2 8 Q 60 1, 118 7" stroke="currentColor" strokeWidth="4" fill="none" strokeLinecap="round" />
                  </svg>
                </span>
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-[#8fa5b1] font-medium">
                Hãy chọn tình huống gần nhất với hoàn cảnh hiện tại của bạn. Trợ lý gỡ rối học tập luôn sẵn sàng đồng hành.
              </p>

              {/* Ô tìm kiếm thông minh dạng pill với nút tròn hồng bên phải */}
              <div className="mt-5 relative max-w-xl mx-auto">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-pink-500">
                  <Search className="w-5 h-5" />
                </div>
                <input
                  type="text"
                  placeholder="Bạn đang gặp khó khăn gì? Hãy chia sẻ với Trợ lý gỡ rối học tập..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-11 pr-20 py-3.5 rounded-full bg-white/95 dark:bg-[#1c2b33] backdrop-blur-md border border-pink-100/90 dark:border-[#37464f] shadow-[0_8px_24px_-6px_rgba(236,72,153,0.14)] dark:shadow-none text-slate-900 dark:text-[#e6eef2] focus:outline-hidden focus:border-pink-400 text-sm font-semibold transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Xóa tìm kiếm"
                    className="absolute inset-y-0 right-12 pr-2 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                <span className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-pink-100/90 dark:bg-[#12384a] text-pink-600 dark:text-[#1cb0f6] flex items-center justify-center pointer-events-none">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>
              {searchQuery.trim() && (
                <p className="mt-2 text-xs font-bold text-slate-500 dark:text-[#8fa5b1]">
                  Tìm thấy <span className="text-blue-600 dark:text-[#1cb0f6]">{filteredProblems.length}</span> tình huống phù hợp
                </p>
              )}
            </div>

            {/* Mascot cầm kính lúp góc phải trên Desktop */}
            <div className="hidden lg:flex flex-col items-center absolute right-2 top-6 pointer-events-none select-none">
              <div className="bg-white/95 dark:bg-[#243640] px-3 py-1.5 rounded-2xl border border-blue-100 dark:border-[#37464f] shadow-sm text-[11px] font-extrabold text-slate-700 dark:text-[#e6eef2] mb-1">
                Mình luôn ở đây để giúp bạn nhé! 💙
              </div>
              <img
                src="/assets/mascot-search.jpg"
                alt="Trợ lý gỡ rối học tập cầm kính lúp"
                className="w-28 h-28 object-contain mix-blend-multiply dark:mix-blend-normal dark:bg-white/95 dark:p-1.5 dark:rounded-2xl [mask-image:radial-gradient(circle,black_64%,transparent_78%)] dark:[mask-image:none]"
              />
            </div>

            {/* Phân loại Pills mềm mại */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-5">
              {[
                { id: 'all', label: `Tất cả (${categoryCounts.all})` },
                { id: 'homework', label: `Bài tập (${categoryCounts.homework})` },
                { id: 'submission', label: `Nộp bài (${categoryCounts.submission})` },
                { id: 'exam', label: `Kiểm tra (${categoryCounts.exam})` },
                { id: 'mindset', label: `Tâm lý & Gia đình (${categoryCounts.mindset})` },
              ].map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => {
                    soundFx.playChime();
                    setActiveCategory(cat.id);
                  }}
                  className={`px-3.5 py-2 sm:px-4 rounded-full text-xs font-extrabold transition-all cursor-pointer ${
                    activeCategory === cat.id
                      ? 'bg-pink-600 text-white shadow-[0_4px_12px_rgba(236,72,153,0.35)] border border-pink-600'
                      : 'bg-white/90 dark:bg-[#1c2b33] backdrop-blur-sm text-slate-600 dark:text-[#8fa5b1] border border-pink-100/90 dark:border-[#37464f] hover:bg-white dark:hover:bg-[#243640]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Grid danh sách: Thẻ ngang gọn đẹp kiểu StudyZen-Website, tối ưu cả Mobile & Desktop */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 px-3 sm:px-4">
            {paginatedProblems.map((prob) => {
              const Icon = prob.IconComponent;

              return (
                <div
                  key={prob.Id}
                  className="card-3d p-4 sm:p-5 flex flex-col sm:flex-row sm:items-stretch gap-3.5 sm:gap-4"
                >
                  {/* Icon trái trên Desktop, gộp cùng Tag trên Mobile để tiêu đề luôn rộng thoáng */}
                  <div className="flex items-center justify-between sm:block shrink-0">
                    <div className={`w-11 h-11 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center border-2 ${prob.colorClass}`}>
                      <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
                    </div>

                    <div className="flex items-center gap-2 sm:hidden">
                      <span className="px-2.5 py-1 rounded-xl text-[11px] font-black uppercase tracking-wide bg-blue-50 dark:bg-[#243640] text-blue-700 dark:text-[#8fa5b1] border border-blue-100 dark:border-[#37464f]">
                        {prob.tag}
                      </span>
                      <span className="text-[11px] font-bold text-slate-400 dark:text-[#6a808c]">
                        {prob.Mode === 'guided_group'
                          ? `${prob.SubProblems?.length || 3} hướng · 10 màn hình`
                          : prob.Mode === 'guided10'
                          ? `${prob.Screens?.length || 10} màn hình`
                          : `${prob.Branches?.length || 0} hướng`}
                      </span>
                    </div>
                  </div>

                  {/* Nội dung bên phải */}
                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div>
                      <div className="hidden sm:flex items-center justify-between gap-2 mb-2">
                        <span className="px-2.5 py-0.5 rounded-xl text-[11px] font-black uppercase tracking-wide bg-blue-50 dark:bg-[#243640] text-blue-700 dark:text-[#8fa5b1] border border-blue-100 dark:border-[#37464f]">
                          {prob.tag}
                        </span>
                        <span className="text-[11px] font-bold text-slate-400 dark:text-[#6a808c] shrink-0">
                          {prob.Mode === 'guided_group'
                            ? `${prob.SubProblems?.length || 3} hướng · 10 màn hình`
                            : prob.Mode === 'guided10'
                            ? `${prob.Screens?.length || 10} màn hình`
                            : `${prob.Branches?.length || 0} hướng gỡ`}
                        </span>
                      </div>

                      <h3 className="font-black text-slate-900 dark:text-[#e6eef2] text-base sm:text-[17px] leading-snug">
                        {prob.Title}
                      </h3>

                      <div className="mt-2">
                        <button
                          type="button"
                          onClick={(e) => handleOpenPreview(e, prob)}
                          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-blue-600 dark:text-[#1cb0f6] hover:text-blue-800 dark:hover:text-[#38bdf8] transition-colors py-1 cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                          <span>Bấm để xem chi tiết hoàn cảnh</span>
                        </button>
                      </div>
                    </div>

                    <div className="mt-3.5 pt-3 border-t-2 border-slate-100 dark:border-[#2b3c46] flex items-center justify-between gap-2">
                      <span className="text-xs text-slate-400 dark:text-[#6a808c] font-bold hidden lg:inline">
                        Giải pháp từng bước
                      </span>
                      <button
                        onClick={() => onSelectProblem(prob)}
                        className="w-full sm:w-auto sm:ml-auto px-5 py-2.5 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 hover:brightness-105 text-white font-black text-xs sm:text-sm shadow-[0_4px_0_#be185d] border-2 border-pink-500 transition-all flex items-center justify-center gap-2 cursor-pointer btn-3d"
                      >
                        <span>Bắt đầu gỡ rối ngay</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredProblems.length === 0 && (
            <div className="mx-3 sm:mx-4 mt-4 p-8 rounded-3xl bg-white dark:bg-[#1c2b33] border-2 border-slate-200 dark:border-[#37464f] text-center space-y-3">
              <p className="text-base sm:text-lg font-black text-slate-800 dark:text-[#e6eef2]">
                Chưa tìm thấy tình huống khớp với “{searchQuery}”
              </p>
              <p className="text-sm text-slate-500 dark:text-[#8fa5b1] font-medium">
                Bạn thử diễn đạt ngắn hơn (vd: “mất ngủ”, “sợ thi”, “quá nhiều bài”, “nản lòng”) hoặc chuyển về danh mục Tất cả nhé.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('all');
                }}
                className="px-5 py-2.5 rounded-2xl bg-blue-600 text-white text-xs sm:text-sm font-black shadow-[0_3px_0_#1d4ed8] cursor-pointer btn-3d"
              >
                Xem tất cả tình huống
              </button>
            </div>
          )}

          {/* BỘ ĐIỀU KHIỂN PHÂN TRANG (3D CONTROLS) */}
          {totalPages > 1 && (
            <div className="mt-8 sm:mt-10 mx-3 sm:mx-4 px-4 py-3.5 bg-white dark:bg-[#1c2b33] rounded-2xl border-2 border-slate-200 dark:border-[#37464f] shadow-[0_3px_0_#e2e8f0] dark:shadow-none flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="text-xs sm:text-sm text-slate-500 dark:text-[#8fa5b1] font-bold">
                Hiển thị <strong>{(currentPage - 1) * ITEMS_PER_PAGE + 1} - {Math.min(currentPage * ITEMS_PER_PAGE, filteredProblems.length)}</strong> / <strong>{filteredProblems.length}</strong> tình huống
              </div>

              <div className="flex flex-wrap items-center justify-center gap-1.5 max-w-full">
                <button
                  onClick={() => {
                    soundFx.playBack();
                    setCurrentPage(p => Math.max(1, p - 1));
                    window.scrollTo({ top: 340, behavior: 'smooth' });
                  }}
                  disabled={currentPage === 1}
                  className="p-2 rounded-xl border-2 border-slate-200 dark:border-[#37464f] text-slate-700 dark:text-[#e6eef2] bg-white dark:bg-[#243640] shadow-[0_2px_0_#e2e8f0] dark:shadow-none disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer btn-3d"
                  title="Trang trước"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                  <button
                    key={num}
                    onClick={() => {
                      soundFx.playChime();
                      setCurrentPage(num);
                      window.scrollTo({ top: 340, behavior: 'smooth' });
                    }}
                    className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl text-xs font-black transition-all cursor-pointer btn-3d ${
                      currentPage === num
                        ? 'bg-blue-600 text-white border-2 border-blue-600 shadow-[0_3px_0_#1d4ed8]'
                        : 'bg-white dark:bg-[#243640] text-slate-700 dark:text-[#e6eef2] border-2 border-slate-200 dark:border-[#37464f] shadow-[0_2px_0_#e2e8f0] dark:shadow-none hover:bg-slate-50 dark:hover:bg-[#2e424e]'
                    }`}
                  >
                    {num}
                  </button>
                ))}

                <button
                  onClick={() => {
                    soundFx.playChime();
                    setCurrentPage(p => Math.min(totalPages, p + 1));
                    window.scrollTo({ top: 340, behavior: 'smooth' });
                  }}
                  disabled={currentPage === totalPages}
                  className="p-2 rounded-xl border-2 border-slate-200 dark:border-[#37464f] text-slate-700 dark:text-[#e6eef2] bg-white dark:bg-[#243640] shadow-[0_2px_0_#e2e8f0] dark:shadow-none disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer btn-3d"
                  title="Trang sau"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {filteredProblems.length === 0 && (
            <div className="text-center py-6 text-slate-500 dark:text-[#8fa5b1]">
              <button 
                onClick={() => { setSearchQuery(''); setActiveCategory('all'); }}
                className="px-4 py-2 rounded-xl bg-blue-50 dark:bg-[#12384a] text-sm text-blue-600 dark:text-[#1cb0f6] border border-blue-200 dark:border-[#1c7aa6] font-bold cursor-pointer"
              >
                Xem lại toàn bộ tình huống ({categorizedProblems.length})
              </button>
            </div>
          )}

        </div>
      )}

      {/* ============================================================== */}
      {/* 3. KHU VỰC HỖ TRỢ NHANH (3 TAB FAQ, MẸO HỌC, CHẠM CẢM XÚC)      */}
      {/* ============================================================== */}
      <QuickSupport onOpenBreathModal={onOpenBreathingModal} />

      {/* POPUP XEM NHANH CHI TIẾT HOÀN CẢNH (TIỆN CHO CẢ ĐIỆN THOẠI & MÁY TÍNH) */}
      {previewProblem && (
        <div
          onClick={() => setPreviewProblem(null)}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-xl bg-white dark:bg-[#1c2b33] rounded-t-3xl sm:rounded-3xl border-2 border-slate-200 dark:border-[#37464f] shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in slide-in-from-bottom-4 duration-200"
          >
            {/* Header Modal */}
            <div className="px-5 py-4 border-b-2 border-slate-100 dark:border-[#2b3c46] flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                {(() => {
                  const PreviewIcon = previewProblem.IconComponent;
                  return (
                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center border-2 shrink-0 ${previewProblem.colorClass}`}>
                      <PreviewIcon className="w-5 h-5" />
                    </div>
                  );
                })()}
                <div className="min-w-0">
                  <span className="text-[11px] font-black uppercase tracking-wide text-blue-600 dark:text-[#1cb0f6]">
                    {previewProblem.tag} · {previewProblem.Mode === 'guided10' ? `${previewProblem.Screens?.length || 10} màn hình` : `${previewProblem.Branches?.length || 0} hướng gỡ`}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundFx.playBack();
                  setPreviewProblem(null);
                }}
                aria-label="Đóng xem chi tiết"
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#243640] transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Nội dung cuộn mượt */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
              <h3 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-[#e6eef2] leading-snug">
                {previewProblem.Title}
              </h3>

              <div className="flex flex-col sm:flex-row gap-4 items-start">
                <div className="flex-1 p-4 rounded-2xl bg-blue-50/70 dark:bg-[#12384a]/60 border-2 border-blue-200 dark:border-[#1c7aa6]/50 text-slate-700 dark:text-[#d1e1ea] text-sm sm:text-base leading-relaxed whitespace-pre-line font-medium">
                  {previewProblem.Intro || 'Hướng dẫn từng bước giúp bạn tháo gỡ nhẹ nhàng.'}
                </div>

                {(previewProblem.ImageCode || previewProblem.Code) && (
                  <img
                    src={`/scenarios/${previewProblem.ImageCode || previewProblem.Code}_before.jpg`}
                    alt={previewProblem.Title}
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                    className="w-36 sm:w-40 aspect-square object-cover rounded-2xl border-2 border-blue-100 dark:border-[#37464f] shadow-md shrink-0 mx-auto sm:mx-0"
                  />
                )}
              </div>
            </div>

            {/* Footer nút hành động ngay tầm ngón cái */}
            <div className="px-5 py-4 border-t-2 border-slate-100 dark:border-[#2b3c46] bg-slate-50/70 dark:bg-[#162229] flex items-center justify-between gap-3 shrink-0">
              <button
                type="button"
                onClick={() => {
                  soundFx.playBack();
                  setPreviewProblem(null);
                }}
                className="px-4 py-3 rounded-2xl border-2 border-slate-200 dark:border-[#37464f] bg-white dark:bg-[#243640] text-slate-700 dark:text-[#e6eef2] text-xs sm:text-sm font-bold cursor-pointer btn-3d"
              >
                Đóng
              </button>
              <button
                type="button"
                onClick={() => {
                  const chosen = previewProblem;
                  setPreviewProblem(null);
                  onSelectProblem(chosen);
                }}
                className="flex-1 sm:flex-initial px-6 py-3 rounded-2xl bg-blue-600 hover:brightness-105 text-white font-black text-sm sm:text-base shadow-[0_4px_0_#1d4ed8] border-2 border-blue-600 transition-all flex items-center justify-center gap-2 cursor-pointer btn-3d"
              >
                <span>Bắt đầu gỡ rối này</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
