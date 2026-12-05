import React, { useState, useEffect } from 'react';
import { MessageCircle, X, ExternalLink, ShieldCheck, PhoneCall, Send, ArrowLeft, Maximize2, Minimize2, RefreshCw } from 'lucide-react';
import { CHAT_CONFIG, getAnonymousStudentId, getCrispSessionToken, resetAnonymousChatSession } from '../lib/chatConfig';
import { soundFx } from '../lib/sound';
import StudyZenMascot from './StudyZenMascot';

export default function LiveChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeMode, setActiveMode] = useState('menu'); // 'menu' | 'crisp'
  const [isExpanded, setIsExpanded] = useState(false);
  const [anonId, setAnonId] = useState(() => getAnonymousStudentId());
  const [sessionToken, setSessionToken] = useState(() => getCrispSessionToken());

  useEffect(() => {
    const handleOpenChatEvent = () => {
      soundFx.playChime();
      setIsOpen(true);
      setActiveMode('menu');
    };
    window.addEventListener('studyzen:open-chat', handleOpenChatEvent);
    return () => window.removeEventListener('studyzen:open-chat', handleOpenChatEvent);
  }, []);

  const isCrispConfigured = Boolean(CHAT_CONFIG.crispWebsiteId && CHAT_CONFIG.crispWebsiteId.trim() !== '');

  const crispEmbedUrl = isCrispConfigured
    ? `https://go.crisp.chat/chat/embed/?website_id=${encodeURIComponent(CHAT_CONFIG.crispWebsiteId)}&user_nickname=${encodeURIComponent(`Học sinh (${anonId})`)}&token_id=${encodeURIComponent(sessionToken)}&session_merge=false`
    : '';

  const handleNewSession = () => {
    soundFx.playPop();
    const next = resetAnonymousChatSession();
    setAnonId(next.anonId);
    setSessionToken(next.tokenId);
  };

  const handleOpenWebChat = () => {
    soundFx.playChime();
    setActiveMode('crisp');
  };

  const handleClose = () => {
    soundFx.playBack();
    setIsOpen(false);
    setActiveMode('menu');
    setIsExpanded(false);
  };

  const containerSizeClass =
    activeMode === 'crisp'
      ? isExpanded
        ? 'w-[calc(100vw-1.5rem)] sm:w-[640px] md:w-[740px] h-[80vh] max-h-[800px] min-h-[520px]'
        : 'w-[calc(100vw-1.5rem)] sm:w-[460px] md:w-[500px] h-[72vh] max-h-[680px] min-h-[500px]'
      : 'w-[calc(100vw-2rem)] sm:w-[380px]';

  return (
    <div className="fixed bottom-20 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end">
      
      {/* Cửa sổ Chat 3D StudyZen */}
      {isOpen && (
        <div className={`mb-3 bg-white dark:bg-[#1c2b33] rounded-3xl border-2 border-pink-200 dark:border-[#37464f] shadow-[0_12px_35px_rgba(236,72,153,0.25)] overflow-hidden animate-in slide-in-from-bottom-4 fade-in duration-200 flex flex-col transition-all ${containerSizeClass}`}>
          
          {/* Header khung chat */}
          <div className="bg-gradient-to-r from-pink-500 via-rose-500 to-pink-600 p-3.5 sm:p-4 text-white flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              {activeMode === 'crisp' ? (
                <button
                  onClick={() => {
                    soundFx.playBack();
                    setActiveMode('menu');
                    setIsExpanded(false);
                  }}
                  className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 transition-colors cursor-pointer"
                  title="Quay lại chọn kênh"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
              ) : (
                <div className="w-10 h-10 rounded-2xl bg-white/15 backdrop-blur-xs flex items-center justify-center border border-white/25 shrink-0">
                  <StudyZenMascot className="w-8 h-8" variant="happy" animated={false} />
                </div>
              )}
              <div>
                <h4 className="font-black text-sm sm:text-base leading-tight">
                  {activeMode === 'crisp' ? `Chat với ${CHAT_CONFIG.teacherName}` : 'Nhắn trực tiếp với thầy cô'}
                </h4>
                <div className="flex items-center gap-1.5 text-xs text-pink-100 font-semibold mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span>Ẩn danh hoàn toàn · Mã: {anonId}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleNewSession}
                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-[11px] font-bold transition-colors cursor-pointer"
                title="Tạo mã ẩn danh mới (nếu dùng chung máy)"
                aria-label="Tạo phiên chat mới"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Phiên mới</span>
              </button>
              {activeMode === 'crisp' && (
                <button
                  onClick={() => {
                    soundFx.playPop();
                    setIsExpanded(prev => !prev);
                  }}
                  className="hidden sm:inline-flex p-1.5 rounded-xl hover:bg-white/15 transition-colors cursor-pointer"
                  title={isExpanded ? 'Thu nhỏ khung chat' : 'Phóng to khung chat'}
                  aria-label={isExpanded ? 'Thu nhỏ khung chat' : 'Phóng to khung chat'}
                >
                  {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
              )}
              <button
                onClick={handleClose}
                className="p-1.5 rounded-xl hover:bg-white/15 transition-colors cursor-pointer"
                aria-label="Đóng khung chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Chế độ Menu chọn kênh */}
          {activeMode === 'menu' && (
            <div className="p-4 sm:p-5 space-y-3.5">
              <p className="text-sm text-slate-600 dark:text-[#d1e1ea] font-medium leading-relaxed">
                Nếu bạn chưa biết gọi tên khó khăn của mình hoặc cần người lắng nghe trực tiếp, cứ nhắn cho cô nhé!
              </p>

              {/* Nút 1: Chat trực tiếp trên web (Crisp Embed) */}
              <button
                onClick={handleOpenWebChat}
                className="w-full p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 hover:brightness-105 active:translate-y-0.5 text-white shadow-[0_4px_0_#be185d] transition-all flex items-center justify-between gap-2 cursor-pointer text-left btn-3d"
              >
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-white/15">
                    <MessageCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm sm:text-base font-black">Chat trực tiếp trên web</div>
                  </div>
                </div>
                <Send className="w-4 h-4 shrink-0" />
              </button>

              {/* Nút 2: Nhắn trực tiếp qua Zalo cô Khánh Nga */}
              <a
                href={`https://zalo.me/${CHAT_CONFIG.teacherZaloPhone}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => soundFx.playChime()}
                className="w-full p-3.5 sm:p-4 rounded-2xl bg-pink-50/40 hover:bg-pink-50 dark:bg-[#243640] dark:hover:bg-[#2c404c] border-2 border-pink-100 dark:border-[#37464f] shadow-[0_3px_0_#fbcfe8] dark:shadow-none transition-all flex items-center justify-between gap-2 text-left btn-3d"
              >
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-pink-100 dark:bg-[#12384a] text-pink-600 dark:text-[#1cb0f6]">
                    <PhoneCall className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm sm:text-base font-black text-slate-800 dark:text-[#e6eef2]">
                      Nhắn qua Zalo {CHAT_CONFIG.teacherName}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-[#8fa5b1] font-semibold">
                      SĐT: {CHAT_CONFIG.teacherZaloPhone}
                    </div>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-slate-400 shrink-0" />
              </a>

              <div className="pt-1 flex items-center gap-1.5 text-xs text-emerald-700 dark:text-[#58cc02] font-bold justify-center">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Bảo mật danh tính · Tin nhắn được giữ kín</span>
              </div>
            </div>
          )}

          {/* Chế độ khung Chat trực tiếp Crisp Embedded */}
          {activeMode === 'crisp' && (
            <div className="flex-1 w-full h-full bg-slate-50 dark:bg-[#131f24] relative">
              {isCrispConfigured ? (
                <iframe
                  key={sessionToken}
                  title="Khung chat trực tiếp StudyZen"
                  src={crispEmbedUrl}
                  className="w-full h-full border-0"
                  allow="microphone; camera"
                />
              ) : (
                <div className="p-6 text-center text-xs text-slate-600 dark:text-[#8fa5b1]">
                  Chưa cấu hình mã Crisp Website ID.
                </div>
              )}
            </div>
          )}

        </div>
      )}

      {/* Nút Chat nổi 3D StudyZen */}
      <button
        onClick={() => {
          soundFx.playPop();
          setIsOpen(!isOpen);
        }}
        className="group flex items-center gap-2 px-4 py-3 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 hover:brightness-105 text-white font-black text-xs sm:text-sm shadow-[0_4px_0_#be185d,0_8px_20px_rgba(236,72,153,0.35)] border-2 border-white/20 transition-all active:translate-y-0.5 cursor-pointer btn-3d"
        title="Nhắn tin trực tiếp với thầy cô"
      >
        <div className="relative">
          <MessageCircle className="w-5 h-5" />
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-blue-600 animate-pulse"></span>
        </div>
        <span>Nhắn với cô</span>
      </button>

    </div>
  );
}
