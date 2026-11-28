const CANVAS_WIDTH = 1240;
const CANVAS_HEIGHT = 1754; // 直式 A4 比例 (210:297)

const SANS_FONT =
  '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
const SERIF_FONT =
  '"Noto Serif TC", "Songti TC", "PMingLiU", serif';

const TEMPLATES = {
  usd: {
    id: 'usd',
    title: '美元日冠軍',
    bgImageSrc: 'assets/usd-bg.jpg',
    bannerText: '挑戰極限  •  超越自己  •  創造巔峰',
    subLinePrefix: '北二區域中心',
    subLineSuffix: '成交分享',
    bgTop: '#BBDDF5',
    bgMid: '#FBF7EE',
    bgBottom: '#EAEFF5',
    titleColor: '#0F2B5B',
    bannerBg: '#0F2B5B',
    bannerTextColor: '#FFFFFF',
    subLineColor: '#B46914',
    heroColor: '#A8550A',
    sectionTitleColor: '#1E293B',
    dividerColor: '#D9534F',
    bodyColor: '#273444',
  },
  medical: {
    id: 'medical',
    title: '醫療險日冠軍',
    bannerText: '守護健康  •  專業陪伴  •  成就卓越',
    subLinePrefix: '北二區域中心',
    subLineSuffix: '成交分享',
    bgTop: '#BBEAE2',
    bgMid: '#F6FCFA',
    bgBottom: '#E6F2F0',
    titleColor: '#0B4F4A',
    bannerBg: '#0B4F4A',
    bannerTextColor: '#FFFFFF',
    subLineColor: '#0F6B63',
    heroColor: '#0D5C55',
    sectionTitleColor: '#16302E',
    dividerColor: '#2EC4B6',
    bodyColor: '#243B38',
  },
};

const SAMPLES = {
  usd: {
    date: '11/28',
    branch: '玉山',
    name: '',
    product: '鑫長鴻',
    premium: '126413',
    term: '6',
    background: '既有客戶',
    key:
      '先協助客戶盤點家庭財務缺口，清楚比較台幣與美元利率優勢，並搭配彈性提領規劃，讓客戶一次看懂並安心投保。',
  },
  medical: {
    date: '11/28',
    branch: '玉山',
    name: '',
    product: '基富利',
    premium: '68500',
    term: '6',
    background: '既有客戶',
    key:
      '用實際醫療雜費與實支實付案例說明風險缺口，幫客戶檢視舊保單後補足一次性給付與實支額度，當場決定投保。',
  },
};

const GOOGLE_CLIENT_ID =
  '191975354214-j38l9lns40ubeanqmeetsk0gjijbukh.apps.googleusercontent.com';
const ADMIN_EMAILS = ['yutingcs@gmail.com'];

const DEFAULT_LAYOUT = {
  dateX: 664,
  dateY: 528,
  heroY: 638,
  heroSize: 104,
  productY: 746,
  productSize: 74,
  dealY: 846,
  dealSize: 70,
  bgY: 1002,
  bgMaxH: 146,
  keyY: 1222,
  keyMaxH: 470,
};

let adminLayout = { ...DEFAULT_LAYOUT };
let adminCustomBgImg = null;
let currentTemplate = 'usd';
const loadedBgImages = {};

function getBgImage(tpl) {
  if (adminCustomBgImg && adminCustomBgImg.complete && adminCustomBgImg.naturalWidth > 0) {
    return adminCustomBgImg;
  }
  const inlineSrc = window.BG_DATA && window.BG_DATA[tpl.id];
  const src = inlineSrc || tpl.bgImageSrc;
  if (!src) return null;
  if (!loadedBgImages[tpl.id]) {
    const img = new Image();
    img.onload = () => {
      renderPoster();
    };
    img.src = src;
    loadedBgImages[tpl.id] = img;
  }
  const img = loadedBgImages[tpl.id];
  return img.complete && img.naturalWidth > 0 ? img : null;
}

const canvas = document.getElementById('posterCanvas');
const ctx = canvas.getContext('2d');
const previewImage = document.getElementById('previewImage');

const fields = {
  date: document.getElementById('fieldDate'),
  branch: document.getElementById('fieldBranch'),
  name: document.getElementById('fieldName'),
  product: document.getElementById('fieldProduct'),
  premium: document.getElementById('fieldPremium'),
  term: document.getElementById('fieldTerm'),
  background: document.getElementById('fieldBackground'),
  key: document.getElementById('fieldKey'),
};

const keySizeSlider = document.getElementById('fieldKeySizeOffset');
const keySizeBadge = document.getElementById('keySizeBadge');

function formatBranch(raw) {
  const val = (raw || '').trim();
  if (!val) return '';
  return val.endsWith('通訊處') ? val : `${val}通訊處`;
}

function formatPremium(raw) {
  const val = (raw || '').trim();
  if (!val) return '';
  const digitsOnly = val.replace(/,/g, '');
  if (/^\d+(\.\d+)?$/.test(digitsOnly)) {
    const num = Number(digitsOnly);
    const formatted = Number.isFinite(num) ? num.toLocaleString('en-US') : val;
    return `保費 ${formatted}元`;
  }
  let result = val;
  if (!result.startsWith('保費')) result = `保費 ${result}`;
  if (!result.endsWith('元')) result = `${result}元`;
  return result;
}

function formatTerm(raw) {
  const val = (raw || '').trim();
  if (!val) return '';
  if (/^\d+$/.test(val)) {
    return `${val}年期`;
  }
  return val.endsWith('年期') ? val : `${val}年期`;
}

function drawFittedTextAt(text, x, y, maxWidth, startSize, minSize, fontStr, color, strokeColor) {
  ctx.save();
  let size = startSize;
  ctx.font = fontStr(size);
  while (size > minSize && ctx.measureText(text).width > maxWidth) {
    size -= 2;
    ctx.font = fontStr(size);
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (strokeColor) {
    ctx.lineJoin = 'round';
    ctx.lineWidth = 8;
    ctx.strokeStyle = strokeColor;
    ctx.strokeText(text, x, y);
  }
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function drawFittedCenteredText(text, y, maxWidth, startSize, minSize, fontStr, color, strokeColor) {
  drawFittedTextAt(text, CANVAS_WIDTH / 2, y, maxWidth, startSize, minSize, fontStr, color, strokeColor);
}

function drawTaperedDivider(y, width, color) {
  ctx.save();
  const xStart = (CANVAS_WIDTH - width) / 2;
  const xEnd = xStart + width;
  const grad = ctx.createLinearGradient(xStart, y, xEnd, y);
  grad.addColorStop(0, 'rgba(217, 83, 79, 0)');
  grad.addColorStop(0.2, color);
  grad.addColorStop(0.5, color);
  grad.addColorStop(0.8, color);
  grad.addColorStop(1, 'rgba(217, 83, 79, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(xStart, y - 2, width, 4);
  ctx.restore();
}

function wrapLinesForWidth(text, maxWidth, fontSize) {
  ctx.font = `500 ${fontSize}px ${SANS_FONT}`;
  const paragraphs = text.split(/\r?\n/);
  const lines = [];

  for (const para of paragraphs) {
    if (para === '') {
      lines.push('');
      continue;
    }
    let current = '';
    for (const char of para) {
      const testLine = current + char;
      if (ctx.measureText(testLine).width > maxWidth && current !== '') {
        lines.push(current);
        current = char;
      } else {
        current = testLine;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

function drawAutoFittedStory({
  text,
  placeholder,
  xCenter,
  startY,
  maxWidth,
  maxHeight,
  minSize,
  maxSize,
  sizeOffset = 0,
  lineHeightRatio = 1.44,
  color,
}) {
  const safeText = (text || '').trim();
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';

  if (!safeText) {
    ctx.font = `500 32px ${SANS_FONT}`;
    ctx.fillStyle = '#94A3B8';
    ctx.fillText(placeholder, xCenter, startY + 10);
    ctx.restore();
    return minSize;
  }

  // 自動尋找最飽滿且不超出高度的字級
  let autoSize = minSize;
  for (let s = maxSize; s >= minSize; s -= 2) {
    const testLines = wrapLinesForWidth(safeText, maxWidth, s);
    const totalH = testLines.length * (s * lineHeightRatio);
    if (totalH <= maxHeight) {
      autoSize = s;
      break;
    }
  }

  const finalSize = Math.max(22, Math.min(maxSize + 18, autoSize + sizeOffset));
  const lineHeight = Math.round(finalSize * lineHeightRatio);
  const lines = wrapLinesForWidth(safeText, maxWidth, finalSize);
  const maxLines = Math.max(1, Math.floor(maxHeight / lineHeight));

  const visibleLines = lines.slice(0, maxLines);
  if (lines.length > maxLines && visibleLines.length > 0) {
    let last = visibleLines[maxLines - 1];
    ctx.font = `500 ${finalSize}px ${SANS_FONT}`;
    while (last.length > 1 && ctx.measureText(last + '…').width > maxWidth) {
      last = last.slice(0, -1);
    }
    visibleLines[maxLines - 1] = last + '…';
  }

  ctx.font = `500 ${finalSize}px ${SANS_FONT}`;
  ctx.fillStyle = color;
  visibleLines.forEach((line, idx) => {
    ctx.fillText(line, xCenter, startY + idx * lineHeight);
  });

  ctx.restore();
  return finalSize;
}

function renderPoster() {
  const tpl = TEMPLATES[currentTemplate];
  const bgImg = getBgImage(tpl);

  const dateVal = (fields.date.value || '').trim();
  const branchStr = formatBranch(fields.branch.value);
  const nameStr = (fields.name.value || '').trim();
  const heroLine = nameStr
    ? [branchStr, nameStr].filter(Boolean).join('  ')
    : branchStr
      ? `${branchStr}  \u3000\u3000\u3000`
      : '（通訊處  姓名）';
  const productStr = (fields.product.value || '').trim() || '（商品名稱）';
  const premiumStr = formatPremium(fields.premium.value);
  const termStr = formatTerm(fields.term.value);
  const dealLine = [premiumStr, termStr].filter(Boolean).join('   ') || '（保費  年期）';

  const keyOffset = Number(keySizeSlider ? keySizeSlider.value : 0) || 0;

  if (bgImg) {
    // 套用正式無文字底圖
    ctx.drawImage(bgImg, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // 日期填入「北二區域中心」與「成交分享」中間預留空位（精準對齊）
    if (dateVal) {
      drawFittedTextAt(
        dateVal,
        adminLayout.dateX,
        adminLayout.dateY,
        150,
        42,
        24,
        (s) => `700 ${s}px ${SANS_FONT}`,
        tpl.subLineColor,
        'rgba(255,255,255,0.92)'
      );
    }

    // 通訊處 + 姓名（再放大）
    drawFittedCenteredText(
      heroLine,
      adminLayout.heroY,
      CANVAS_WIDTH - 100,
      adminLayout.heroSize,
      44,
      (s) => `900 ${s}px ${SERIF_FONT}`,
      tpl.heroColor,
      'rgba(255,255,255,0.85)'
    );

    // 商品名稱（再放大）
    drawFittedCenteredText(
      productStr,
      adminLayout.productY,
      CANVAS_WIDTH - 120,
      adminLayout.productSize,
      34,
      (s) => `700 ${s}px ${SANS_FONT}`,
      tpl.heroColor,
      'rgba(255,255,255,0.8)'
    );

    // 保費 OOO元  OO年期（再放大）
    drawFittedCenteredText(
      dealLine,
      adminLayout.dealY,
      CANVAS_WIDTH - 120,
      adminLayout.dealSize,
      34,
      (s) => `900 ${s}px ${SANS_FONT}`,
      tpl.heroColor,
      'rgba(255,255,255,0.8)'
    );

    // 客戶背景內容（自動調整大小與換行）
    drawAutoFittedStory({
      text: fields.background.value,
      placeholder: '（請於表單輸入客戶背景）',
      xCenter: CANVAS_WIDTH / 2,
      startY: adminLayout.bgY,
      maxWidth: 1040,
      maxHeight: adminLayout.bgMaxH,
      minSize: 34,
      maxSize: 52,
      lineHeightRatio: 1.34,
      color: tpl.bodyColor,
    });

    // 成交關鍵內容（自動調整大小＋拉軸微調）
    const finalKeySize = drawAutoFittedStory({
      text: fields.key.value,
      placeholder: '（請於表單輸入成交關鍵）',
      xCenter: CANVAS_WIDTH / 2,
      startY: adminLayout.keyY,
      maxWidth: 980,
      maxHeight: adminLayout.keyMaxH,
      minSize: 32,
      maxSize: 56,
      sizeOffset: keyOffset,
      lineHeightRatio: 1.44,
      color: tpl.bodyColor,
    });

    if (keySizeBadge) {
      keySizeBadge.textContent =
        keyOffset === 0 ? `自動 (${finalKeySize}px)` : `${finalKeySize}px`;
    }

    previewImage.src = canvas.toDataURL('image/png');
    return;
  }

  // 尚無正式底圖時（例如醫療險日冠軍測試版），使用程式繪製測試底版
  const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  grad.addColorStop(0, tpl.bgTop);
  grad.addColorStop(0.32, tpl.bgMid);
  grad.addColorStop(0.75, tpl.bgMid);
  grad.addColorStop(1, tpl.bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  ctx.save();
  ctx.fillStyle = tpl.titleColor;
  ctx.font = `900 124px ${SERIF_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.strokeText(tpl.title, CANVAS_WIDTH / 2, 220);
  ctx.fillText(tpl.title, CANVAS_WIDTH / 2, 220);

  const bannerW = 860;
  const bannerH = 58;
  ctx.fillStyle = tpl.bannerBg;
  ctx.beginPath();
  ctx.roundRect((CANVAS_WIDTH - bannerW) / 2, 314, bannerW, bannerH, 29);
  ctx.fill();

  ctx.fillStyle = tpl.bannerTextColor;
  ctx.font = `700 30px ${SANS_FONT}`;
  ctx.fillText(tpl.bannerText, CANVAS_WIDTH / 2, 314 + bannerH / 2 + 1);
  ctx.restore();

  const subLine = `${tpl.subLinePrefix}  ${dateVal || '日期'}  ${tpl.subLineSuffix}`;
  drawFittedCenteredText(
    subLine,
    432,
    CANVAS_WIDTH - 140,
    36,
    24,
    (s) => `700 ${s}px ${SANS_FONT}`,
    tpl.subLineColor,
    'rgba(255,255,255,0.9)'
  );

  drawFittedCenteredText(
    heroLine,
    538,
    CANVAS_WIDTH - 100,
    98,
    42,
    (s) => `900 ${s}px ${SERIF_FONT}`,
    tpl.heroColor,
    'rgba(255,255,255,0.8)'
  );

  drawFittedCenteredText(
    productStr,
    644,
    CANVAS_WIDTH - 120,
    70,
    32,
    (s) => `700 ${s}px ${SANS_FONT}`,
    tpl.heroColor,
    'rgba(255,255,255,0.75)'
  );

  drawFittedCenteredText(
    dealLine,
    744,
    CANVAS_WIDTH - 120,
    66,
    32,
    (s) => `900 ${s}px ${SANS_FONT}`,
    tpl.heroColor,
    'rgba(255,255,255,0.75)'
  );

  drawFittedCenteredText(
    '客戶背景',
    860,
    600,
    46,
    32,
    (s) => `900 ${s}px ${SERIF_FONT}`,
    tpl.sectionTitleColor,
    'rgba(255,255,255,0.95)'
  );
  drawTaperedDivider(902, 760, tpl.dividerColor);
  drawAutoFittedStory({
    text: fields.background.value,
    placeholder: '（請於表單輸入客戶背景）',
    xCenter: CANVAS_WIDTH / 2,
    startY: 934,
    maxWidth: 1040,
    maxHeight: 220,
    minSize: 34,
    maxSize: 52,
    lineHeightRatio: 1.38,
    color: tpl.bodyColor,
  });

  drawFittedCenteredText(
    '成交關鍵',
    1204,
    600,
    46,
    32,
    (s) => `900 ${s}px ${SERIF_FONT}`,
    tpl.sectionTitleColor,
    'rgba(255,255,255,0.95)'
  );
  drawTaperedDivider(1246, 760, tpl.dividerColor);
  const finalKeySizeFallback = drawAutoFittedStory({
    text: fields.key.value,
    placeholder: '（請於表單輸入成交關鍵）',
    xCenter: CANVAS_WIDTH / 2,
    startY: 1278,
    maxWidth: 980,
    maxHeight: 430,
    minSize: 32,
    maxSize: 56,
    sizeOffset: keyOffset,
    lineHeightRatio: 1.44,
    color: tpl.bodyColor,
  });

  if (keySizeBadge) {
    keySizeBadge.textContent =
      keyOffset === 0 ? `自動 (${finalKeySizeFallback}px)` : `${finalKeySizeFallback}px`;
  }

  previewImage.src = canvas.toDataURL('image/png');
}

function getYesterdayDateStr() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${month}/${day}`;
}

function applySample(tplId) {
  const sample = SAMPLES[tplId];
  fields.date.value = getYesterdayDateStr();
  fields.branch.value = sample.branch;
  fields.name.value = sample.name;
  fields.product.value = sample.product;
  fields.premium.value = sample.premium;
  fields.term.value = sample.term;
  fields.background.value = sample.background;
  fields.key.value = sample.key;
}

function clearFields() {
  Object.values(fields).forEach((el) => {
    el.value = '';
  });
}

function downloadPoster(format) {
  const tpl = TEMPLATES[currentTemplate];
  const namePart = (fields.name.value || '未命名').trim();
  const ext = format === 'jpeg' ? 'jpg' : 'png';
  const mime = format === 'jpeg' ? 'image/jpeg' : 'image/png';
  const quality = format === 'jpeg' ? 0.94 : undefined;

  const dataUrl = canvas.toDataURL(mime, quality);
  const link = document.createElement('a');
  link.download = `${tpl.title}_${namePart}.${ext}`;
  link.href = dataUrl;
  link.click();
}

// 綁定模版切換
document.querySelectorAll('.tpl-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document
      .querySelectorAll('.tpl-btn')
      .forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currentTemplate = btn.dataset.template;
    renderPoster();
  });
});

function syncProductChips() {
  const val = (fields.product.value || '').trim();
  document.querySelectorAll('.chip-btn[data-product]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.product === val);
  });
}

function syncTermChips() {
  const val = (fields.term.value || '').trim().replace(/年期$/, '');
  document.querySelectorAll('.term-chip').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.term === val);
  });
}

// 綁定輸入即時更新
Object.values(fields).forEach((el) => {
  el.addEventListener('input', () => {
    if (el === fields.product) syncProductChips();
    if (el === fields.term) syncTermChips();
    renderPoster();
  });
});

document.querySelectorAll('.chip-btn[data-product]').forEach((btn) => {
  btn.addEventListener('click', () => {
    fields.product.value = btn.dataset.product;
    syncProductChips();
    renderPoster();
  });
});

document.querySelectorAll('.term-chip').forEach((btn) => {
  btn.addEventListener('click', () => {
    fields.term.value = btn.dataset.term;
    syncTermChips();
    renderPoster();
  });
});

if (keySizeSlider) {
  keySizeSlider.addEventListener('input', renderPoster);
}

const btnResetKeySize = document.getElementById('btnResetKeySize');
if (btnResetKeySize && keySizeSlider) {
  btnResetKeySize.addEventListener('click', () => {
    keySizeSlider.value = '0';
    renderPoster();
  });
}

// 帶入範例／清空／下載按鈕
document.getElementById('btnSample').addEventListener('click', () => {
  applySample(currentTemplate);
  renderPoster();
});

document.getElementById('btnClear').addEventListener('click', () => {
  clearFields();
  renderPoster();
});

document
  .getElementById('btnUpdatePoster')
  .addEventListener('click', () => {
    renderPoster();
    const statusEl = document.getElementById('updateStatus');
    statusEl.textContent = '✅ 已更新右側／下方海報預覽';
    setTimeout(() => {
      statusEl.textContent = '';
    }, 2500);
    if (window.innerWidth <= 860) {
      document
        .querySelector('.preview-panel')
        .scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

document
  .getElementById('btnDownloadPng')
  .addEventListener('click', () => downloadPoster('png'));

document
  .getElementById('btnDownloadJpg')
  .addEventListener('click', () => downloadPoster('jpeg'));

// 初始化並等待雲端字體載入後重繪
applySample(currentTemplate);
syncProductChips();
syncTermChips();
renderPoster();
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => {
    renderPoster();
  });
}

// ---------- 管理員登入與版面調校 ----------
const adminPanel = document.getElementById('adminPanel');
const adminAuthBox = document.getElementById('adminAuthBox');
const adminAuthMsg = document.getElementById('adminAuthMsg');
const adminUserEmail = document.getElementById('adminUserEmail');
const btnAdminEntry = document.getElementById('btnAdminEntry');
let gsiInitialized = false;

function parseJwtPayload(token) {
  const base64Url = token.split('.')[1];
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  const jsonPayload = decodeURIComponent(
    atob(base64)
      .split('')
      .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
      .join('')
  );
  return JSON.parse(jsonPayload);
}

function handleGoogleCredential(response) {
  try {
    const payload = parseJwtPayload(response.credential);
    const email = (payload.email || '').toLowerCase();
    if (!payload.email_verified || !ADMIN_EMAILS.includes(email)) {
      adminAuthMsg.textContent = `帳號 ${email || '未知'} 無管理員權限`;
      return;
    }
    adminAuthMsg.textContent = '';
    adminAuthBox.hidden = true;
    adminPanel.hidden = false;
    adminUserEmail.textContent = `已登入：${email}`;
    adminPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (err) {
    adminAuthMsg.textContent = 'Google 登入驗證失敗，請重試';
  }
}

function initGoogleSignIn() {
  if (gsiInitialized) return;
  if (!window.google || !window.google.accounts || !window.google.accounts.id) {
    adminAuthMsg.textContent = 'Google 登入元件載入中，請稍候再點一次';
    return;
  }
  window.google.accounts.id.initialize({
    client_id: GOOGLE_CLIENT_ID,
    callback: handleGoogleCredential,
  });
  window.google.accounts.id.renderButton(document.getElementById('gSignInBtn'), {
    theme: 'outline',
    size: 'large',
    text: 'signin_with',
    locale: 'zh_TW',
  });
  gsiInitialized = true;
}

btnAdminEntry.addEventListener('click', () => {
  adminAuthBox.hidden = !adminAuthBox.hidden;
  if (!adminAuthBox.hidden) {
    initGoogleSignIn();
  }
});

document.getElementById('btnAdminLogout').addEventListener('click', () => {
  adminPanel.hidden = true;
  adminAuthBox.hidden = true;
  if (window.google && window.google.accounts && window.google.accounts.id) {
    window.google.accounts.id.disableAutoSelect();
  }
});

function syncAdminSliders() {
  document.querySelectorAll('[data-coord]').forEach((input) => {
    const key = input.dataset.coord;
    input.value = adminLayout[key];
    const labelId = 'val' + key.charAt(0).toUpperCase() + key.slice(1);
    const valEl = document.getElementById(labelId);
    if (valEl) valEl.textContent = adminLayout[key];
  });
}

document.querySelectorAll('[data-coord]').forEach((input) => {
  input.addEventListener('input', () => {
    const key = input.dataset.coord;
    adminLayout[key] = Number(input.value);
    const labelId = 'val' + key.charAt(0).toUpperCase() + key.slice(1);
    const valEl = document.getElementById(labelId);
    if (valEl) valEl.textContent = input.value;
    renderPoster();
  });
});

document.getElementById('adminBgUpload').addEventListener('change', (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    const img = new Image();
    img.onload = () => {
      adminCustomBgImg = img;
      renderPoster();
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
});

document.getElementById('btnAdminResetBg').addEventListener('click', () => {
  adminCustomBgImg = null;
  document.getElementById('adminBgUpload').value = '';
  renderPoster();
});

document.getElementById('btnAdminResetCoords').addEventListener('click', () => {
  adminLayout = { ...DEFAULT_LAYOUT };
  syncAdminSliders();
  renderPoster();
});

document.getElementById('btnAdminCopyConfig').addEventListener('click', () => {
  const text = JSON.stringify(adminLayout, null, 2);
  const statusEl = document.getElementById('adminCopyStatus');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      statusEl.textContent = '✅ 已複製座標設定，可直接貼給 AI 更新正式版';
      setTimeout(() => {
        statusEl.textContent = '';
      }, 3000);
    });
  } else {
    prompt('請複製以下座標設定：', text);
  }
});
