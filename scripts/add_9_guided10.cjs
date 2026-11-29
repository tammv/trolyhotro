const fs = require('fs');
const path = require('path');

const rawTextPath = path.join(__dirname, 'raw_9_scenarios.txt');
const qPath = path.join(__dirname, '../src/data/questions_data.json');

const lines = fs.readFileSync(rawTextPath, 'utf8').replace(/\r\n/g, '\n').split('\n');
let problems = JSON.parse(fs.readFileSync(qPath, 'utf8').replace(/^\uFEFF/, ''));

const METADATA = [
  { code: '1.43', category: 'mindset', titlePrefix: 'EM CHƯA THẤY MÔN HỌC NÀY LIÊN QUAN' },
  { code: '1.44', category: 'mindset', titlePrefix: 'EM HAY ĐỂ DỞ BÀI VÌ NỘI DUNG NÀY' },
  { code: '1.45', category: 'mindset', titlePrefix: 'EM HIỂU BÀI ĐƯỢC GIAO NHƯNG CHƯA THẤY' },
  { code: '1.46', category: 'homework', titlePrefix: 'EM HIỂU CÁCH THẦY CÔ GIẢI BÀI MẪU' },
  { code: '1.47', category: 'homework', titlePrefix: 'KHI ĐƯỢC GIAO ĐỌC TRƯỚC BÀI MỚI' },
  { code: '1.48', category: 'exam', titlePrefix: 'KHI ĐƯỢC HỎI VÌ SAO CHỌN ĐÁP ÁN' },
  { code: '1.49', category: 'homework', titlePrefix: 'KHI EM GẶP BÀI TẬP NHIỀU BƯỚC' },
  { code: '1.50', category: 'homework', titlePrefix: 'KHI EM HIỂU TỪNG NỘI DUNG NHƯNG CHƯA BIẾT VIẾT BÀI SO SÁNH' },
  { code: '1.51', category: 'homework', titlePrefix: 'KHI HAI NGUỒN HỌC TẬP GIẢI THÍCH KHÁC NHAU' },
];

const parsedItems = [];
let currentItem = null;
let currentScreen = null;
let inReveal = false;
let pendingTableRows = [];

function flushTable() {
  if (pendingTableRows.length === 0 || !currentScreen) return;
  const headers = pendingTableRows[0];
  const rows = pendingTableRows.slice(1);
  const block = { type: 'table', headers, rows };
  if (inReveal) currentScreen.revealBlocks.push(block);
  else currentScreen.blocks.push(block);
  pendingTableRows = [];
}

for (const rawLine of lines) {
  const line = rawLine.trim();
  if (!line) continue;

  const metaMatch = METADATA.find((m) => line.startsWith(m.titlePrefix));
  if (metaMatch) {
    flushTable();
    if (currentScreen && currentItem) currentItem.screens.push(currentScreen);
    if (currentItem) parsedItems.push(currentItem);
    currentItem = {
      code: metaMatch.code,
      category: metaMatch.category,
      title: line,
      screens: [],
    };
    currentScreen = null;
    inReveal = false;
    continue;
  }

  const mScreen = line.match(/^Màn hình\s+(\d+)\.\s*(.+)$/);
  if (mScreen && currentItem) {
    flushTable();
    if (currentScreen) currentItem.screens.push(currentScreen);
    currentScreen = {
      screenNumber: parseInt(mScreen[1], 10),
      title: mScreen[2].trim(),
      blocks: [],
      buttons: [],
      revealBlocks: [],
    };
    inReveal = false;
    continue;
  }

  if (!currentScreen) continue;

  if (/^Nút bấm\s*[·:\-]/.test(line)) {
    flushTable();
    const parts = line.split(/(?=Nút bấm\s*[·:\-])/).map((s) => s.trim()).filter(Boolean);
    for (const pt of parts) {
      const lbl = pt.replace(/^Nút bấm\s*[·:\-]\s*/, '').trim();
      if (lbl) currentScreen.buttons.push(lbl);
    }
    continue;
  }

  if (/^Nội dung hiện sau khi bấm/.test(line)) {
    flushTable();
    inReveal = true;
    continue;
  }

  if (line.startsWith('|') && line.endsWith('|')) {
    const cells = line
      .slice(1, -1)
      .split('|')
      .map((c) => c.trim());
    pendingTableRows.push(cells);
    continue;
  }

  flushTable();
  const block = { type: 'text', content: line };
  if (inReveal) currentScreen.revealBlocks.push(block);
  else currentScreen.blocks.push(block);
}

flushTable();
if (currentScreen && currentItem) currentItem.screens.push(currentScreen);
if (currentItem) parsedItems.push(currentItem);

if (parsedItems.length !== 9) {
  throw new Error(`Expected 9 scenarios, got ${parsedItems.length}`);
}

const converted = parsedItems.map((item) => {
  const screens = item.screens.map((sc, idx) => {
    let btns = sc.buttons.filter(Boolean);
    if (btns.length === 0) {
      btns = idx === item.screens.length - 1
        ? ['Kết thúc hướng dẫn', 'Nhắn riêng cho cô qua khung chat']
        : ['Tiếp tục bước tiếp theo'];
    }
    return {
      screenNumber: sc.screenNumber,
      title: sc.title,
      blocks: sc.blocks,
      buttons: btns,
      revealBlocks: sc.revealBlocks,
    };
  });

  const intro = (screens[0]?.blocks || [])
    .filter((b) => b.type === 'text')
    .slice(0, 2)
    .map((b) => b.content)
    .join('\n\n');

  return {
    Id: `p_${item.code.replace('.', '_')}`,
    Code: item.code,
    ImageCode: item.code,
    Category: item.category,
    FileName: `${item.title}.docx`,
    Title: item.title,
    Intro: intro,
    Mode: 'guided10',
    Screens: screens,
  };
});

// Remove existing 1.43..1.51 if re-running
const newCodes = new Set(converted.map((c) => c.Code));
problems = problems.filter((p) => !newCodes.has(String(p.Code)));
problems.push(...converted);

fs.writeFileSync(qPath, JSON.stringify(problems, null, 2), 'utf8');
console.log('Total problems after adding 9 scenarios:', problems.length);
converted.forEach((c) => {
  const tblCount = c.Screens.reduce(
    (acc, s) => acc + s.blocks.filter((b) => b.type === 'table').length + s.revealBlocks.filter((b) => b.type === 'table').length,
    0
  );
  console.log(`${c.Code} | ${c.Category.padEnd(8)} | screens:${c.Screens.length} | tables:${tblCount} | ${c.Title.slice(0, 50)}`);
});
