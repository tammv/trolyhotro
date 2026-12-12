import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Sparkles,
  Volume2,
  Eye,
  CheckCircle2,
  MessageCircle,
  Heart,
  MessageSquare,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { soundFx } from '../lib/sound';
import { mascotVoice, formatSentenceCase } from '../lib/ttsVoice';
import { saveStudentSession, saveStudentFeedback } from '../lib/supabase';
import StudyZenMascot from './StudyZenMascot';
import confetti from 'canvas-confetti';

const ENCOURAGEMENTS = [
  'Bạn đã chọn đối diện với nút thắt của mình. Đó là bước đầu tiên rất dũng cảm!',
  'Mỗi bước nhỏ bạn đọc và thử hôm nay đều giúp đầu óc nhẹ hơn một chút.',
  'Không cần vội vàng, cứ đi từng màn hình một theo nhịp của bạn nhé!',
  'Bạn đang làm rất tốt! Cứ bình tĩnh thử từng bước nhỏ thôi.',
];

function ContentBlocks({ blocks }) {
  if (!blocks || blocks.length === 0) return null;
  return (
    <div className="space-y-3.5">
      {blocks.map((block, idx) => {
        if (block.type === 'table') {
          return (
            <div
              key={idx}
              className="overflow-x-auto rounded-2xl border-2 border-slate-200 dark:border-[#37464f] bg-white dark:bg-[#1c2b33] shadow-xs"
            >
              <table className="w-full text-left border-collapse min-w-[420px]">
                <thead>
                  <tr className="bg-blue-50 dark:bg-[#12384a] border-b-2 border-slate-200 dark:border-[#37464f]">
                    {(block.headers || []).map((h, hIdx) => (
                      <th
                        key={hIdx}
                        className="px-3.5 py-2.5 text-xs sm:text-sm font-black text-blue-900 dark:text-[#bae6fd] align-top"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-[#2b3c46]">
                  {(block.rows || []).map((rawRow, rIdx) => {
                    const row = Array.isArray(rawRow) ? rawRow : [rawRow];
                    return (
                    <tr
                      key={rIdx}
                      className={
                        rIdx % 2 === 0
                          ? 'bg-white dark:bg-[#1c2b33]'
                          : 'bg-slate-50/70 dark:bg-[#22333d]'
                      }
                    >
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`px-3.5 py-2.5 text-sm sm:text-[15px] leading-relaxed whitespace-pre-line align-top ${
                            cIdx === 0
                              ? 'font-bold text-slate-900 dark:text-[#e6eef2]'
                              : 'font-medium text-slate-700 dark:text-[#d1e1ea]'
                          }`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          );
        }

        const text = block.content || '';
        const isQuoteOrSample =
          text.includes('“') ||
          /^(Ví dụ|Gợi ý|Mẫu câu|Cô hiểu|Cô biết|Cô cảm ơn)/i.test(text);

        return (
          <p
            key={idx}
            className={`text-[15px] sm:text-[17px] leading-relaxed whitespace-pre-line ${
              isQuoteOrSample
                ? 'p-3.5 sm:p-4 rounded-2xl bg-blue-50/70 dark:bg-[#162d3a] border-l-4 border-blue-500 text-slate-800 dark:text-[#e6eef2] font-medium'
                : 'text-slate-800 dark:text-[#e6eef2] font-medium'
            }`}
          >
            {text}
          </p>
        );
      })}
    </div>
  );
}

export default function Guided10Flow({ problem, onBackToTopics }) {
  const screens = problem.Screens || [];
  const totalScreens = screens.length;
  const [screenIndex, setScreenIndex] = useState(0);
  const [isRevealed, setIsRevealed] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [scratchpad, setScratchpad] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Feedback state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [isFeedbackSubmitted, setIsFeedbackSubmitted] = useState(false);
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);

  useEffect(() => {
    setScreenIndex(0);
    setIsRevealed(false);
    setIsCompleted(false);
    setScratchpad('');
    setIsFeedbackSubmitted(false);
    mascotVoice.stop();
    setIsSpeaking(false);
  }, [problem.Id]);

  useEffect(() => {
    return () => {
      mascotVoice.stop();
    };
  }, []);

  const currentScreen = screens[screenIndex] || {
    screenNumber: screenIndex + 1,
    title: '',
    blocks: [],
    buttons: ['Tiếp tục'],
    revealBlocks: [],
  };

  const progressPercent = isCompleted
    ? 100
    : Math.round(((screenIndex + 1) / Math.max(totalScreens, 1)) * 100);

  const imgCode = problem.ImageCode || problem.Code;

  const completeGuidedFlow = () => {
    setIsCompleted(true);
    soundFx.playSuccess();
    confetti({ particleCount: 55, spread: 65, origin: { y: 0.7 } });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    saveStudentSession({
      student_name: 'Học sinh',
      grade_class: 'Chung',
      school_name: 'Trường học',
      problem_id: problem.Code,
      problem_title: problem.Title,
      selected_branches: {
        mode: 'guided10',
        completed_screens: totalScreens,
      },
    });
  };

  const handleGoNext = () => {
    mascotVoice.stop();
    setIsSpeaking(false);
    soundFx.playChime();
    if (screenIndex + 1 < totalScreens) {
      setScreenIndex((prev) => prev + 1);
      setIsRevealed(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      completeGuidedFlow();
    }
  };

  const handleGoBack = () => {
    mascotVoice.stop();
    setIsSpeaking(false);
    soundFx.playBack();
    if (isCompleted) {
      setIsCompleted(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (screenIndex > 0) {
      setScreenIndex((prev) => prev - 1);
      setIsRevealed(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      onBackToTopics();
    }
  };

  const extractReadableText = (blocks = []) =>
    blocks.flatMap((b) => {
      if (b.type === 'text') return [b.content];
      if (b.type === 'table') {
        return (b.rows || []).map((rawRow) => {
          const row = Array.isArray(rawRow) ? rawRow : [rawRow];
          return row.filter(Boolean).join(': ');
        });
      }
      return [];
    });

  const handleSpeakScreen = () => {
    if (isSpeaking) {
      mascotVoice.stop();
      setIsSpeaking(false);
      return;
    }
    soundFx.playChime();
    const parts = [
      currentScreen.title,
      ...extractReadableText(currentScreen.blocks || []),
    ];
    if (isRevealed && currentScreen.revealBlocks?.length) {
      parts.push(...extractReadableText(currentScreen.revealBlocks));
    }
    setIsSpeaking(true);
    mascotVoice.speak(parts.join('. '), () => setIsSpeaking(false));
  };

  const handleButtonAction = (btnLabel) => {
    const lower = (btnLabel || '').toLowerCase();
    if (lower.includes('nhắn riêng') || lower.includes('khung chat')) {
      soundFx.playChime();
      window.dispatchEvent(new CustomEvent('studyzen:open-chat'));
      return;
    }
    if (
      currentScreen.revealBlocks?.length > 0 &&
      !isRevealed &&
      !lower.includes('kết thúc') &&
      !lower.includes('hoàn tất')
    ) {
      soundFx.playChime();
      setIsRevealed(true);
      return;
    }
    if (lower.includes('kết thúc') || lower.includes('hoàn tất')) {
      mascotVoice.stop();
      setIsSpeaking(false);
      completeGuidedFlow();
      return;
    }
    handleGoNext();
  };

  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    setIsSubmittingFeedback(true);
    soundFx.playSuccess();
    try {
      await saveStudentFeedback({
        student_name: 'Học sinh',
        grade_class: 'Chung',
        school_name: 'Trường học',
        problem_id: problem.Code,
        problem_title: problem.Title,
        rating,
        comment: comment.trim(),
      });
      setIsFeedbackSubmitted(true);
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.8 },
      });
    } catch (err) {
      console.error('Lỗi gửi đánh giá:', err);
    } finally {
      setIsSubmittingFeedback(false);
    }
  };

  const encouragement = ENCOURAGEMENTS[screenIndex % ENCOURAGEMENTS.length];

  return (
    <div className="max-w-3xl mx-auto px-3 sm:px-4 py-4 sm:py-8 animate-fade-in-up">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2 mb-5">
        <button
          onClick={handleGoBack}
          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-white dark:bg-[#1c2b33] border-2 border-slate-200 dark:border-[#37464f] text-slate-700 dark:text-[#e6eef2] shadow-[0_3px_0_#e2e8f0] dark:shadow-none text-xs sm:text-sm font-bold transition-all cursor-pointer btn-3d"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại</span>
        </button>

        <button
          onClick={() => {
            mascotVoice.stop();
            onBackToTopics();
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-white dark:bg-[#1c2b33] border-2 border-slate-200 dark:border-[#37464f] text-slate-700 dark:text-[#e6eef2] shadow-[0_3px_0_#e2e8f0] dark:shadow-none text-xs sm:text-sm font-bold transition-all cursor-pointer btn-3d"
        >
          <RotateCcw className="w-4 h-4 text-blue-600 dark:text-[#1cb0f6]" />
          <span>Đổi vấn đề</span>
        </button>
      </div>

      {/* Thanh tiến trình 10 màn hình */}
      <div className="bg-white dark:bg-[#1c2b33] rounded-3xl p-4 sm:p-5 border-2 border-slate-200 dark:border-[#37464f] shadow-[0_4px_0_#e2e8f0] dark:shadow-none mb-5">
        <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-black text-slate-600 dark:text-[#8fa5b1] mb-2.5">
          <span>{formatSentenceCase(problem.Title)}</span>
          <span className="text-blue-600 dark:text-[#1cb0f6] shrink-0">
            {isCompleted ? 'Hoàn thành ✨' : `Màn hình ${screenIndex + 1} / ${totalScreens}`}
          </span>
        </div>
        <div className="bar-3d-container">
          <div className="bar-3d-fill" style={{ width: `${progressPercent}%` }}></div>
        </div>
      </div>

      {/* Lời động viên nhỏ */}
      {!isCompleted && (
        <div className="mb-5 p-3.5 sm:p-4 rounded-3xl bg-amber-50 dark:bg-[#322714] border-2 border-amber-200 dark:border-[#634b1a] flex items-center gap-3">
          <div className="p-2 rounded-2xl bg-amber-100 dark:bg-[#4d3810] text-amber-700 dark:text-[#f7cd46] shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <p className="text-sm sm:text-base text-amber-950 dark:text-[#fef08a] font-bold leading-snug">
            “{encouragement}”
          </p>
        </div>
      )}

      {/* NỘI DUNG MÀN HÌNH HIỆN TẠI */}
      {!isCompleted ? (
        <div className="bg-white dark:bg-[#1c2b33] rounded-3xl p-5 sm:p-7 border-2 border-slate-200 dark:border-[#37464f] shadow-[0_4px_0_#e2e8f0] dark:shadow-none space-y-5 animate-in fade-in duration-200">
          {/* Header màn hình + nút nghe đọc */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1.5 flex-1 min-w-[200px]">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-blue-50 dark:bg-[#12384a] text-blue-700 dark:text-[#1cb0f6] text-xs font-black border border-blue-200 dark:border-[#1c7aa6]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Màn hình {currentScreen.screenNumber}</span>
              </span>
              <h2 className="text-xl sm:text-2xl lg:text-[26px] font-black text-slate-900 dark:text-[#e6eef2] leading-snug">
                {currentScreen.title}
              </h2>
            </div>

            <button
              type="button"
              onClick={handleSpeakScreen}
              className="px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 dark:bg-[#12384a] text-blue-700 dark:text-[#1cb0f6] border border-blue-200 dark:border-[#1c7aa6] text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Volume2 className={`w-4 h-4 ${isSpeaking ? 'animate-bounce' : ''}`} />
              <span>{isSpeaking ? 'Đang đọc...' : 'Nghe đọc'}</span>
            </button>
          </div>

          {/* Ở Màn hình 1: kèm ảnh _before.jpg */}
          {screenIndex === 0 && imgCode ? (
            <div className="flex flex-col md:flex-row md:items-start gap-5">
              <div className="flex-1 min-w-0">
                <ContentBlocks blocks={currentScreen.blocks} />
              </div>
              <div className="shrink-0 mx-auto md:mx-0">
                <img
                  src={`/scenarios/${imgCode}_before.jpg`}
                  alt={`Minh họa ${formatSentenceCase(problem.Title)}`}
                  onError={(e) => {
                    e.currentTarget.parentElement.style.display = 'none';
                  }}
                  className="w-48 sm:w-52 md:w-56 aspect-square object-cover rounded-2xl border-2 border-blue-100 dark:border-[#37464f] shadow-md bg-slate-100 dark:bg-[#243640]"
                />
              </div>
            </div>
          ) : (
            <ContentBlocks blocks={currentScreen.blocks} />
          )}

          {/* Ở màn hình có revealBlocks (thường là Màn hình 10): Góc nháp cho học sinh tự thử */}
          {currentScreen.revealBlocks?.length > 0 && (
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#243640] border-2 border-dashed border-slate-300 dark:border-[#37464f] space-y-2">
              <label
                htmlFor="guided-scratchpad"
                className="block text-xs sm:text-sm font-black text-slate-700 dark:text-[#e6eef2] uppercase tracking-wider"
              >
                ✍️ Góc nháp tự thử của em (không ai chấm điểm dòng này):
              </label>
              <textarea
                id="guided-scratchpad"
                rows={3}
                value={scratchpad}
                onChange={(e) => setScratchpad(e.target.value)}
                placeholder="Em thử viết câu trả lời hoặc lời nhắn của mình trước khi bấm xem đối chiếu nhé..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#1c2b33] border-2 border-slate-200 dark:border-[#37464f] focus:outline-hidden focus:border-blue-500 text-sm sm:text-base text-slate-800 dark:text-[#e6eef2] font-medium"
              />
            </div>
          )}

          {/* Nội dung hiện sau khi bấm (ở Màn hình 10) */}
          {isRevealed && currentScreen.revealBlocks?.length > 0 && (
            <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/70 dark:bg-[#122b24] border-2 border-emerald-200 dark:border-[#226744] space-y-4 animate-in fade-in duration-300">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-black text-emerald-800 dark:text-[#58cc02] uppercase tracking-wider">
                <Eye className="w-4 h-4" />
                <span>Phần đối chiếu & gợi ý tiếp theo</span>
              </div>
              <ContentBlocks blocks={currentScreen.revealBlocks} />
            </div>
          )}

          {/* Các nút bấm điều hướng theo đúng quy trình của cô */}
          <div className="pt-4 border-t-2 border-slate-100 dark:border-[#2b3c46] flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-end gap-3">
            {currentScreen.revealBlocks?.length > 0 && !isRevealed ? (
              <button
                type="button"
                onClick={() => handleButtonAction(currentScreen.buttons[0])}
                className="px-6 py-3.5 rounded-2xl bg-blue-600 hover:brightness-105 text-white font-black text-sm sm:text-base shadow-[0_4px_0_#1d4ed8] border-2 border-blue-600 transition-all flex items-center justify-center gap-2 cursor-pointer btn-3d"
              >
                <Eye className="w-4 h-4" />
                <span>{currentScreen.buttons[0] || 'Xem gợi ý đối chiếu'}</span>
              </button>
            ) : (
              (currentScreen.buttons || ['Tiếp tục']).map((btnLabel, bIdx) => {
                const isChat = btnLabel.toLowerCase().includes('nhắn riêng') || btnLabel.toLowerCase().includes('khung chat');
                const isFinish = btnLabel.toLowerCase().includes('kết thúc') || btnLabel.toLowerCase().includes('hoàn tất');
                // Ẩn nút "Xem cách em..." nếu đã reveal rồi và có các nút Kết thúc / Nhắn riêng bên dưới
                if (
                  currentScreen.revealBlocks?.length > 0 &&
                  isRevealed &&
                  bIdx === 0 &&
                  currentScreen.buttons.length > 1 &&
                  !isFinish &&
                  !isChat
                ) {
                  return null;
                }
                return (
                  <button
                    key={bIdx}
                    type="button"
                    onClick={() => handleButtonAction(btnLabel)}
                    className={`px-6 py-3.5 rounded-2xl font-black text-sm sm:text-base transition-all flex items-center justify-center gap-2 cursor-pointer btn-3d ${
                      isChat
                        ? 'bg-white dark:bg-[#243640] text-blue-700 dark:text-[#1cb0f6] border-2 border-blue-300 dark:border-[#1c7aa6] shadow-[0_3px_0_#bfdbfe] dark:shadow-none'
                        : isFinish
                        ? 'bg-emerald-600 hover:brightness-105 text-white border-2 border-emerald-600 shadow-[0_4px_0_#059669]'
                        : 'bg-blue-600 hover:brightness-105 text-white border-2 border-blue-600 shadow-[0_4px_0_#1d4ed8]'
                    }`}
                  >
                    {isChat && <MessageCircle className="w-4 h-4" />}
                    <span>{btnLabel}</span>
                    {!isChat && <ArrowRight className="w-4 h-4" />}
                  </button>
                );
              })
            )}
            {screenIndex === totalScreens - 1 &&
              (!currentScreen.revealBlocks?.length || isRevealed) &&
              (currentScreen.buttons || []).every((b) => {
                const l = (b || '').toLowerCase();
                return l.includes('nhắn riêng') || l.includes('khung chat');
              }) && (
                <button
                  type="button"
                  onClick={() => handleButtonAction('Hoàn tất hướng dẫn')}
                  className="px-6 py-3.5 rounded-2xl font-black text-sm sm:text-base transition-all flex items-center justify-center gap-2 cursor-pointer btn-3d bg-emerald-600 hover:brightness-105 text-white border-2 border-emerald-600 shadow-[0_4px_0_#059669]"
                >
                  <span>Hoàn tất hướng dẫn</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
          </div>
        </div>
      ) : (
        /* MÀN HÌNH HOÀN THÀNH + ẢNH AFTER + ĐÁNH GIÁ */
        <div className="bg-white dark:bg-[#1c2b33] rounded-3xl p-5 sm:p-7 border-2 border-emerald-200 dark:border-[#226744] shadow-[0_4px_0_#a7f3d0] dark:shadow-none space-y-6 animate-in fade-in duration-300">
          <div className="flex flex-col md:flex-row md:items-center gap-5">
            <div className="flex-1 space-y-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-50 dark:bg-[#133929] text-emerald-700 dark:text-[#58cc02] text-xs font-black border border-emerald-200 dark:border-[#226744]">
                <CheckCircle2 className="w-4 h-4" />
                <span>Hoàn thành quy trình gỡ rối</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-[#e6eef2]">
                Bạn vừa đi trọn vẹn 10 bước rồi đấy! ✨
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-[#d1e1ea] font-medium leading-relaxed">
                Hãy giữ lại một việc nhỏ vừa sức nhất để áp dụng ngay hôm nay. Nếu vẫn còn vướng, đừng ngại nhắn riêng cho cô qua khung chat ở góc phải nhé!
              </p>
            </div>

            {imgCode && (
              <div className="shrink-0 mx-auto md:mx-0 flex flex-col items-center gap-1.5">
                <img
                  src={`/scenarios/${imgCode}_after.jpg`}
                  alt={`Sau khi tháo gỡ ${formatSentenceCase(problem.Title)}`}
                  onError={(e) => {
                    e.currentTarget.parentElement.style.display = 'none';
                  }}
                  className="w-48 sm:w-52 aspect-square object-cover rounded-2xl border-2 border-emerald-200 dark:border-[#226744] shadow-md bg-slate-100 dark:bg-[#243640]"
                />
                <span className="text-xs font-bold text-emerald-700 dark:text-[#58cc02]">
                  Khi nút thắt được tháo gỡ ✨
                </span>
              </div>
            )}
          </div>

          <div className="p-4 rounded-2xl bg-blue-50 dark:bg-[#12384a] border-2 border-blue-200 dark:border-[#1c7aa6] flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-blue-600 dark:text-[#1cb0f6] shrink-0 mt-0.5" />
            <div className="text-sm sm:text-base text-blue-900 dark:text-[#bae6fd] leading-relaxed font-medium">
              <strong>Nhắn nhủ từ cô:</strong> Bạn không phải chịu đựng áp lực một mình. Khi cần người lắng nghe hoặc hỗ trợ trực tiếp, bấm nút chat bên dưới để nhắn riêng cho cô nhé.
            </div>
          </div>

          {/* Đánh giá & Góp ý */}
          <div className="p-5 rounded-3xl bg-slate-50 dark:bg-[#243640] border-2 border-slate-200 dark:border-[#37464f]">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="p-2 rounded-2xl bg-blue-600 text-white">
                <MessageSquare className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-black text-slate-900 dark:text-[#e6eef2] text-sm sm:text-base">
                  Đánh Giá Độ Hài Lòng & Góp Ý
                </h3>
                <p className="text-xs text-slate-500 dark:text-[#8fa5b1] font-medium">
                  Quy trình 10 bước này có giúp bạn thấy rõ hướng làm tiếp hơn không?
                </p>
              </div>
            </div>

            {!isFeedbackSubmitted ? (
              <form onSubmit={handleSubmitFeedback} className="space-y-4 mt-3">
                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { score: 1, label: 'Chưa ổn', emoji: '😞' },
                    { score: 2, label: 'Tàm tạm', emoji: '😐' },
                    { score: 3, label: 'Có ích chút', emoji: '🙂' },
                    { score: 4, label: 'Rất hữu ích', emoji: '😊' },
                    { score: 5, label: 'Tuyệt vời!', emoji: '🤩' },
                  ].map((item) => (
                    <button
                      key={item.score}
                      type="button"
                      onClick={() => {
                        soundFx.playChime();
                        setRating(item.score);
                      }}
                      className={`px-3 py-2 rounded-2xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer btn-3d ${
                        rating === item.score
                          ? 'bg-blue-600 text-white border-2 border-blue-600 shadow-[0_3px_0_#1d4ed8] scale-105'
                          : 'bg-white dark:bg-[#1c2b33] text-slate-700 dark:text-[#e6eef2] border-2 border-slate-200 dark:border-[#37464f]'
                      }`}
                    >
                      <span className="text-base">{item.emoji}</span>
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>

                <textarea
                  rows={2}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Chia sẻ cảm xúc hoặc góp ý của bạn..."
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-white dark:bg-[#1c2b33] border-2 border-slate-200 dark:border-[#37464f] focus:outline-hidden focus:border-blue-500 text-xs sm:text-sm text-slate-800 dark:text-[#e6eef2] font-medium"
                />

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={isSubmittingFeedback}
                    className="px-6 py-3 rounded-2xl bg-emerald-600 hover:brightness-105 text-white font-black text-xs sm:text-sm shadow-[0_4px_0_#059669] flex items-center gap-2 cursor-pointer btn-3d disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                    <span>{isSubmittingFeedback ? 'Đang gửi...' : 'Gửi đánh giá & Góp ý'}</span>
                  </button>
                </div>
              </form>
            ) : (
              <div className="p-4 rounded-2xl bg-emerald-100 dark:bg-[#133929] border-2 border-emerald-300 dark:border-[#226744] text-emerald-950 dark:text-[#58cc02] flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 shrink-0" />
                <span className="text-xs sm:text-sm font-bold">
                  Cảm ơn bạn đã gửi đánh giá! Chúc bạn luôn bình tĩnh và tự tin ✨
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('studyzen:open-chat'))}
              className="w-full sm:w-auto px-5 py-3 rounded-2xl border-2 border-blue-300 dark:border-[#1c7aa6] bg-white dark:bg-[#243640] text-blue-700 dark:text-[#1cb0f6] text-xs sm:text-sm font-black flex items-center justify-center gap-2 cursor-pointer btn-3d"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Nhắn riêng cho cô qua khung chat</span>
            </button>

            <button
              type="button"
              onClick={onBackToTopics}
              className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-blue-600 hover:brightness-105 text-white font-black text-xs sm:text-sm shadow-[0_4px_0_#1d4ed8] flex items-center justify-center gap-1.5 cursor-pointer btn-3d"
            >
              <Heart className="w-4 h-4 text-pink-300" />
              <span>Quay lại danh sách tình huống</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
