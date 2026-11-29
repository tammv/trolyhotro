const fs = require('fs');
const path = require('path');

const v2Path = path.join(__dirname, '../src/data/scenarios_v2.json');
const qPath = path.join(__dirname, '../src/data/questions_data.json');

const v2Raw = JSON.parse(fs.readFileSync(v2Path, 'utf8').replace(/^\uFEFF/, ''));
const oldRaw = JSON.parse(fs.readFileSync(qPath, 'utf8').replace(/^\uFEFF/, ''));

// Giữ lại tình huống 1.23 từ dữ liệu cũ theo yêu cầu
const keep123 = oldRaw.find((p) => String(p.Code) === '1.23');
if (!keep123) throw new Error('Could not find 1.23 in existing questions_data.json');

function cleanTitle(item) {
  const rel = item.relPath || '';
  if (rel.startsWith('EM CHƯA HIỂU YÊU CẦU BÀI TẬP ĐƯỢC GIAO\\')) {
    const sub = item.headerLines.find((l) => !l.toUpperCase().startsWith('BỘ CÂU')) || item.fileName;
    return sub.replace(/^Tình huống(?:\s+\d+)?[\.:·]?\s*/i, 'Chưa hiểu yêu cầu bài tập: ');
  }
  if (rel.startsWith('KHI EM CÓ NHIỀU BÀI TẬP SẮP ĐẾN HẠN NỘP\\')) {
    const sub = item.headerLines.find((l) => l.includes('·') || l.startsWith('TÌNH HUỐNG')) || item.headerLines[0] || item.fileName;
    if (/^KHI EM CÓ NHIỀU BÀI TẬP SẮP ĐẾN HẠN NỘP$/i.test(sub.trim())) {
      return 'Khi em có nhiều bài tập sắp đến hạn nộp (Ưu tiên việc cần trước)';
    }
    return sub.replace(/^Tình huống\s+\d+\s*[·:\.]\s*/i, 'Nhiều bài tập sắp đến hạn: ');
  }
  let t = (item.firstTitleLine || item.fileName.replace(/\.docx$/i, '')).trim();
  t = t.replace(/\s*\(BỘ CÂU\s+[0-9.]+\)\s*$/i, '').trim();
  return t;
}

// Map mã số Code & ImageCode & Category theo nội dung chuẩn
function resolveMeta(item, title) {
  const f = (item.fileName || '').toUpperCase();
  const r = (item.relPath || '').toUpperCase();

  // Check BỘ CÂU 1.x in firstTitleLine
  const mCode = (item.firstTitleLine || '').match(/BỘ CÂU\s+(1\.\d+)/i);
  let code = mCode ? mCode[1] : null;
  let imageCode = code;

  if (r.startsWith('EM CHƯA HIỂU YÊU CẦU')) {
    if (r.includes('TÌNH HUỐNG 1')) code = '1.2a';
    else if (r.includes('TÌNH HUỐNG 2')) code = '1.2b';
    else code = '1.2c';
    imageCode = '1.2';
  } else if (r.startsWith('KHI EM CÓ NHIỀU BÀI TẬP')) {
    if (r.includes('TÌNH HUỐNG 1')) code = '1.1a';
    else if (r.includes('TÌNH HUỐNG 2')) code = '1.1b';
    else code = '1.1c';
    imageCode = '1.1';
  } else if (!code) {
    if (f.includes('MUỐN CÓ NGƯỜI LẮNG NGHE')) { code = '1.22'; imageCode = '1.22'; }
    else if (f.includes('CHA MẸ HOẶC NGƯỜI CHĂM SÓC')) { code = '1.24'; imageCode = '1.24'; }
    else if (f.includes('ẢNH HƯỞNG ĐẾN GIẤC NGỦ')) { code = '1.25'; imageCode = '1.25'; }
    else if (f.includes('ÍT HÀO HỨNG')) { code = '1.26'; imageCode = '1.26'; }
    else if (f.includes('HỒI HỘP KHI THUYẾT TRÌNH')) { code = '1.27'; imageCode = '1.27'; }
    else if (f.includes('THU XẾP HỌC PHÍ')) { code = '1.28'; imageCode = '1.28'; }
    else if (f.includes('THỬ LÀM LẠI NHIỀU LẦN')) { code = '1.29'; imageCode = '1.29'; }
    else if (f.includes('KẾ HOẠCH HỌC TẬP BỊ GIÁN ĐOẠN')) { code = '1.30'; imageCode = '1.30'; }
    else if (f.includes('THƯỜNG DỜI BUỔI HỌC')) { code = '1.31'; imageCode = '1.31'; }
    else if (f.includes('SỐ CÂU ĐÚNG VẪN CHƯA TĂNG')) { code = '1.32'; imageCode = '1.32'; }
    else if (f.includes('SO SÁNH ĐIỂM')) { code = '1.33'; imageCode = '1.33'; }
    else if (f.includes('CHƯA YÊN TÂM TRƯỚC BÀI KIỂM TRA')) { code = '1.34'; imageCode = '1.34'; }
    else if (f.includes('MẤT TỰ TIN VÀ NGẠI PHÁT BIỂU')) { code = '1.35'; imageCode = '1.35'; }
    else if (f.includes('NỖ LỰC ẢO')) { code = '1.36'; imageCode = '1.36'; }
    else if (f.includes('HỌC BÙ')) { code = '1.37'; imageCode = '1.37'; }
    else if (f.includes('HỌC Ở TRƯỜNG VÀ HỌC THÊM')) { code = '1.38'; imageCode = '1.38'; }
    else if (f.includes('VẬN DỤNG KIẾN THỨC')) { code = '1.39'; imageCode = '1.39'; }
    else if (f.includes('BÀI NHÓM SẮP ĐẾN HẠN')) { code = '1.40'; imageCode = '1.40'; }
    else if (f.includes('KHÓ DỪNG CHƠI GAME')) { code = '1.41'; imageCode = '1.41'; }
    else if (f.includes('GIẢM CHƠI GAME ĐỂ NGỦ ĐÚNG GIỜ')) { code = '1.42'; imageCode = '1.42'; }
    else throw new Error('Unmapped file: ' + item.relPath);
  }

  let category = 'mindset';
  if (['1.1a', '1.1b', '1.1c', '1.2a', '1.2b', '1.2c', '1.5', '1.6', '1.7', '1.8', '1.23', '1.37', '1.39'].includes(code)) {
    category = 'homework';
  } else if (['1.3', '1.4', '1.9', '1.18', '1.40'].includes(code)) {
    category = 'submission';
  } else if (['1.10', '1.11', '1.12', '1.13', '1.14', '1.15', '1.21', '1.32', '1.34'].includes(code)) {
    category = 'exam';
  }

  return { code, imageCode, category };
}

function normalizeScreens(screens) {
  return screens.map((sc, i) => {
    let btns = Array.isArray(sc.buttons) ? sc.buttons.filter(Boolean) : [];
    const isLast = i === screens.length - 1;
    if (btns.length === 0) {
      btns = isLast
        ? ['Kết thúc hướng dẫn', 'Nhắn riêng cho cô qua khung chat']
        : ['Tiếp tục bước tiếp theo'];
    }
    return {
      screenNumber: sc.screenNumber || (i + 1),
      title: sc.title || `Bước ${i + 1}`,
      blocks: sc.blocks || [],
      buttons: btns,
      revealBlocks: sc.revealBlocks || [],
    };
  });
}

const converted = v2Raw.map((item) => {
  const title = cleanTitle(item);
  const { code, imageCode, category } = resolveMeta(item, title);
  const screens = normalizeScreens(item.screens);
  const firstScreenTexts = (screens[0]?.blocks || [])
    .filter((b) => b.type === 'text')
    .map((b) => b.content);
  const intro = firstScreenTexts.slice(0, 2).join('\n\n');

  return {
    Id: `p_${code.replace('.', '_')}`,
    Code: code,
    ImageCode: imageCode,
    Category: category,
    FileName: item.fileName,
    Title: title,
    Intro: intro,
    Mode: 'guided10',
    Screens: screens,
  };
});

// Thêm 1.23 (giữ nguyên cấu trúc cũ)
const old123 = {
  ...keep123,
  ImageCode: '1.23',
  Category: 'homework',
  Mode: 'tree3',
};

const all45 = [...converted, old123];

// Sort theo số thứ tự Code tự nhiên: 1.1a, 1.1b, 1.1c, 1.2a, 1.2b, 1.2c, 1.3..1.42
function codeSortKey(code) {
  const m = String(code).match(/^(\d+)\.(\d+)([a-z]*)$/);
  if (!m) return [999, 999, code];
  return [parseInt(m[1], 10), parseInt(m[2], 10), m[3] || ''];
}
all45.sort((a, b) => {
  const ka = codeSortKey(a.Code);
  const kb = codeSortKey(b.Code);
  if (ka[0] !== kb[0]) return ka[0] - kb[0];
  if (ka[1] !== kb[1]) return ka[1] - kb[1];
  return ka[2].localeCompare(kb[2]);
});

fs.writeFileSync(qPath, JSON.stringify(all45, null, 2), 'utf8');
console.log('Saved total scenarios:', all45.length);
all45.forEach((p) => {
  const scCount = p.Mode === 'guided10' ? p.Screens.length : `tree3(${p.Branches.length})`;
  console.log(`${p.Code.padEnd(5)} | ${p.Category.padEnd(10)} | img:${p.ImageCode.padEnd(4)} | ${String(scCount).padEnd(8)} | ${p.Title}`);
});
