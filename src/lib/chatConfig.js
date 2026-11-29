/**
 * Cấu hình kênh Chat trực tiếp hỗ trợ học sinh (Crisp Chat + Zalo)
 * Học sinh không cần đăng nhập - tự động gán mã phiên ẩn danh & token tách phiên an toàn.
 */

export const CHAT_CONFIG = {
  crispWebsiteId: import.meta.env.VITE_CRISP_WEBSITE_ID || 'a8e006f6-f74b-4cc4-92c2-a5f7af523ddf',
  teacherZaloPhone: '0935320230',
  teacherName: 'Cô Khánh Nga',
};

const ANON_ID_KEY = 'studyzen_anon_student_id';
const CRISP_TOKEN_KEY = 'studyzen_crisp_token_v2';

// Tránh các ký tự dễ nhầm (0/O, 1/I/L)
const SAFE_CHARS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

function generateRandomCode(length = 8) {
  const bytes = new Uint8Array(length);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  let out = '';
  for (let i = 0; i < length; i++) {
    out += SAFE_CHARS[bytes[i] % SAFE_CHARS.length];
  }
  return out;
}

function generateSecureUuid() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

// Fallback trong RAM nếu trình duyệt chặn localStorage (không dùng chung chuỗi cố định)
let memorySession = null;

function getMemorySession() {
  if (!memorySession) {
    memorySession = {
      anonId: `HS-${generateRandomCode(8)}`,
      tokenId: generateSecureUuid(),
    };
  }
  return memorySession;
}

/**
 * Lấy hoặc tạo Mã học sinh ẩn danh (8 ký tự ngẫu nhiên cryptographically-safe, xác suất trùng ~ 0).
 * Tự động nâng cấp nếu người dùng đang giữ mã 4 số cũ (dễ trùng).
 */
export function getAnonymousStudentId() {
  try {
    let id = localStorage.getItem(ANON_ID_KEY);
    // Nâng cấp mã cũ 4 chữ số (HS-1000..HS-9999) hoặc mã mặc định cũ sang mã 8 ký tự an toàn
    if (!id || /^HS-\d{4}$/.test(id) || id === 'HS-ẨnDanh') {
      id = `HS-${generateRandomCode(8)}`;
      localStorage.setItem(ANON_ID_KEY, id);
    }
    return id;
  } catch {
    return getMemorySession().anonId;
  }
}

/**
 * Lấy hoặc tạo Token tách phiên Crisp riêng biệt cho từng học sinh (UUID v4).
 * Đảm bảo Crisp không gộp nhầm hội thoại khi trùng tên hoặc dùng chung máy.
 */
export function getCrispSessionToken() {
  try {
    let token = localStorage.getItem(CRISP_TOKEN_KEY);
    if (!token || token.length < 16) {
      token = generateSecureUuid();
      localStorage.setItem(CRISP_TOKEN_KEY, token);
    }
    return token;
  } catch {
    return getMemorySession().tokenId;
  }
}

/**
 * Tạo phiên chat ẩn danh hoàn toàn mới (dùng khi học sinh dùng chung máy trường học/gia đình).
 */
export function resetAnonymousChatSession() {
  const nextId = `HS-${generateRandomCode(8)}`;
  const nextToken = generateSecureUuid();
  memorySession = { anonId: nextId, tokenId: nextToken };
  try {
    localStorage.setItem(ANON_ID_KEY, nextId);
    localStorage.setItem(CRISP_TOKEN_KEY, nextToken);
  } catch {
    // ignore storage errors
  }
  return { anonId: nextId, tokenId: nextToken };
}
