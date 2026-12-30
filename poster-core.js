const CANVAS_WIDTH = 1240;
const CANVAS_HEIGHT = 1754; // 直式 A4 比例 (210:297)

const SANS_FONT =
  '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
const SERIF_FONT =
  '"Noto Serif TC", "Songti TC", "PMingLiU", serif';

const TEMPLATES = {
  usd: {
    id: 'usd',
    title: '6P+日冠軍',
    bgImageSrc: 'assets/usd-bg.jpg',
    bannerText: '挑戰極限  •  超越自己  •  創造巔峰',
    subLinePrefix: '北二區域中心',
    subLineSuffix: '成交分享',
    bgTop: '#BBDDF5',
    bgMid: '#FBF7EE',
    bgBottom: '#EAEFF5',
    titleColor: '#0E3A7A',
    bannerBg: '#0E3A7A',
    bannerTextColor: '#FFFFFF',
    subLineColor: '#0E3A7A',
    dateFontSize: 54,
    heroColor: '#C81E2B',
    heroFont: SANS_FONT,
    productColor: '#0E3A7A',
    dealColor: '#B86B00',
    sectionTitleColor: '#0E3A7A',
    sectionTitleSize: 54,
    dividerColor: '#E09F1F',
    bodyColor: '#1E293B',
    bgMinSize: 40,
    bgMaxSize: 58,
    keyMinSize: 38,
    keyMaxSize: 62,
    drawFullHeaderAndSections: true,
    keyMaxWidth: 1040,
    keyBackdrop: null,
  },
  medical: {
    id: 'medical',
    title: '醫療險日冠軍',
    bgImageSrc: 'assets/medical-bg.jpg',
    bannerText: '守護健康  •  專業陪伴  •  成就卓越',
    subLinePrefix: '北二區域中心',
    subLineSuffix: '成交分享',
    bgTop: '#E6F5F8',
    bgMid: '#FFFFFF',
    bgBottom: '#DCEEF2',
    titleColor: '#0E3A7A',
    bannerBg: '#0A6678',
    bannerTextColor: '#FFFFFF',
    subLineColor: '#0A6678',
    dateFontSize: 54,
    heroColor: '#C81E2B',
    heroFont: SANS_FONT,
    productColor: '#0E3A7A',
    dealColor: '#B86B00',
    sectionTitleColor: '#0A6678',
    sectionTitleSize: 54,
    dividerColor: '#E09F1F',
    bodyColor: '#1E293B',
    bgMinSize: 40,
    bgMaxSize: 58,
    keyMinSize: 38,
    keyMaxSize: 62,
    drawFullHeaderAndSections: true,
    keyMaxWidth: 1040,
    keyBackdrop: null,
  },
};

const SAMPLES = {
  usd: {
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
    branch: '玉山',
    name: '',
    product: '愛有溢靠',
    premium: '53831',
    term: '20',
    background: '既有客戶',
    key:
      '透過保單健檢找出醫療缺口，透過說明強化危機意識，加上平常用心定聯，客戶信任感十足，因此果斷投保補強缺口。',
  },
};

const QUICK_CHIPS = {
  usd: {
    products: ['鑫長鴻', '基富利', '美利盈家', '美利成臻', '臻享退'],
    terms: [
      { value: '6', label: '6年' },
      { value: '10', label: '10年' },
      { value: '20', label: '20年' },
    ],
  },
  medical: {
    products: ['元氣樂活', '健康樂活', '享安心', '享順心', '樂活雙享'],
    terms: [
      { value: '10', label: '10年期' },
      { value: '20', label: '20年期' },
      { value: '30', label: '30年期' },
    ],
  },
};

const DEFAULT_LAYOUTS = {
  usd: {
    dateX: 620,
    dateY: 400,
    heroY: 512,
    heroSize: 116,
    productY: 624,
    productSize: 82,
    dealY: 722,
    dealSize: 76,
    bgY: 888,
    bgMaxH: 112,
    keyY: 1112,
    keyMaxH: 608,
  },
  medical: {
    dateX: 620,
    dateY: 426,
    heroY: 534,
    heroSize: 116,
    productY: 642,
    productSize: 82,
    dealY: 736,
    dealSize: 76,
    bgY: 894,
    bgMaxH: 102,
    keyY: 1096,
    keyMaxH: 624,
  },
};

const DEFAULT_LAYOUT = DEFAULT_LAYOUTS.usd;

const loadedBgImages = {};

function getYesterdayDateStr() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${month}/${day}`;
}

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

function getBgImage(tpl, customBgImg, onLoadCallback) {
  if (customBgImg && customBgImg.complete && customBgImg.naturalWidth > 0) {
    return customBgImg;
  }
  const inlineSrc = window.BG_DATA && window.BG_DATA[tpl.id];
  const src = inlineSrc || tpl.bgImageSrc;
  if (!src) return null;
  if (!loadedBgImages[tpl.id]) {
    const img = new Image();
    img.onload = () => {
      if (onLoadCallback) onLoadCallback();
    };
    img.src = src;
    loadedBgImages[tpl.id] = img;
  }
  const img = loadedBgImages[tpl.id];
  return img.complete && img.naturalWidth > 0 ? img : null;
}

function drawFittedTextAt(ctx, text, x, y, maxWidth, startSize, minSize, fontStr, color, strokeColor) {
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

function drawTaperedDivider(ctx, y, width, color) {
  ctx.save();
  const xStart = (CANVAS_WIDTH - width) / 2;
  const xEnd = xStart + width;
  const grad = ctx.createLinearGradient(xStart, y, xEnd, y);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
  grad.addColorStop(0.2, color);
  grad.addColorStop(0.5, color);
  grad.addColorStop(0.8, color);
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(xStart, y - 2, width, 4);
  ctx.restore();
}

function wrapLinesForWidth(ctx, text, maxWidth, fontSize, fontWeight = 500) {
  ctx.font = `${fontWeight} ${fontSize}px ${SANS_FONT}`;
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

function drawAutoFittedStory(ctx, {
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
  align = 'center',
  fontWeight = 500,
  strokeColor = null,
  strokeWidth = 7,
  softMist = false,
  mistStartY = 1320,
}) {
  const safeText = (text || '').trim();
  ctx.save();
  ctx.textBaseline = 'top';

  if (!safeText) {
    ctx.textAlign = 'center';
    ctx.font = `500 32px ${SANS_FONT}`;
    ctx.fillStyle = '#94A3B8';
    ctx.fillText(placeholder, xCenter, startY + 10);
    ctx.restore();
    return minSize;
  }

  let autoSize = minSize;
  for (let s = maxSize; s >= minSize; s -= 2) {
    const testLines = wrapLinesForWidth(ctx, safeText, maxWidth, s, fontWeight);
    const totalH = testLines.length * (s * lineHeightRatio);
    if (totalH <= maxHeight) {
      autoSize = s;
      break;
    }
  }

  const finalSize = Math.max(22, Math.min(maxSize + 18, autoSize + sizeOffset));
  const lineHeight = Math.round(finalSize * lineHeightRatio);
  const lines = wrapLinesForWidth(ctx, safeText, maxWidth, finalSize, fontWeight);
  const maxLines = Math.max(1, Math.floor(maxHeight / lineHeight));

  const visibleLines = lines.slice(0, maxLines);
  if (lines.length > maxLines && visibleLines.length > 0) {
    let last = visibleLines[maxLines - 1];
    ctx.font = `${fontWeight} ${finalSize}px ${SANS_FONT}`;
    while (last.length > 1 && ctx.measureText(last + '…').width > maxWidth) {
      last = last.slice(0, -1);
    }
    visibleLines[maxLines - 1] = last + '…';
  }

  // 當文字延伸進入下方插畫區時，動態鋪上無框柔霧羽化遮罩，讓文字清晰又不生硬
  const textBottom = startY + visibleLines.length * lineHeight;
  if (softMist && textBottom > mistStartY) {
    const veilTop = Math.max(startY - 16, mistStartY - 56);
    const veilBottom = Math.min(CANVAS_HEIGHT - 12, textBottom + 24);
    const veilX = xCenter - maxWidth / 2 - 36;
    const veilW = maxWidth + 72;
    const veilH = Math.max(40, veilBottom - veilTop);

    ctx.save();
    const grad = ctx.createLinearGradient(0, veilTop, 0, veilBottom);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    grad.addColorStop(0.18, 'rgba(255, 255, 255, 0.82)');
    grad.addColorStop(0.85, 'rgba(255, 255, 255, 0.85)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.shadowColor = 'rgba(255, 255, 255, 0.92)';
    ctx.shadowBlur = 36;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(veilX, veilTop, veilW, veilH, 36);
    ctx.fill();
    ctx.restore();
  }

  ctx.textAlign = align;
  const drawX = align === 'left' ? xCenter - maxWidth / 2 : xCenter;
  ctx.font = `${fontWeight} ${finalSize}px ${SANS_FONT}`;
  ctx.fillStyle = color;
  visibleLines.forEach((line, idx) => {
    const lineY = startY + idx * lineHeight;
    if (strokeColor) {
      ctx.lineJoin = 'round';
      ctx.lineWidth = strokeWidth;
      ctx.strokeStyle = strokeColor;
      ctx.strokeText(line, drawX, lineY);
    }
    ctx.fillText(line, drawX, lineY);
  });

  ctx.restore();
  return finalSize;
}

function drawPosterToCanvas(canvas, ctx, previewImage, {
  templateId,
  values,
  layout,
  customBgImg = null,
  keyOffset = 0,
  heroOffset = 0,
  onNeedRedraw,
}) {
  const tpl = TEMPLATES[templateId];
  const activeLayout = layout || DEFAULT_LAYOUTS[templateId] || DEFAULT_LAYOUT;
  const bgImg = getBgImage(tpl, customBgImg, onNeedRedraw);
  const effectiveHeroSize = Math.max(48, Math.min(148, activeLayout.heroSize + heroOffset));

  const dateVal = (values.date || '').trim();
  const branchStr = formatBranch(values.branch);
  const nameStr = (values.name || '').trim();
  const heroLine = nameStr
    ? [branchStr, nameStr].filter(Boolean).join('  ')
    : branchStr
      ? `${branchStr}  \u3000\u3000\u3000`
      : '（通訊處  姓名）';
  const productStr = (values.product || '').trim() || '（商品名稱）';
  const premiumStr = formatPremium(values.premium);
  const termStr = formatTerm(values.term);
  const dealLine = [premiumStr, termStr].filter(Boolean).join('   ') || '（保費  年期）';

  if (bgImg) {
    ctx.drawImage(bgImg, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    if (tpl.drawFullHeaderAndSections) {
      const subLine = `${tpl.subLinePrefix}  ${dateVal || '日期'}  ${tpl.subLineSuffix}`;
      drawFittedTextAt(
        ctx,
        subLine,
        activeLayout.dateX,
        activeLayout.dateY,
        CANVAS_WIDTH - 140,
        tpl.dateFontSize || 40,
        24,
        (s) => `700 ${s}px ${SANS_FONT}`,
        tpl.subLineColor,
        'rgba(255,255,255,0.85)'
      );
    } else if (dateVal) {
      drawFittedTextAt(
        ctx,
        dateVal,
        activeLayout.dateX,
        activeLayout.dateY,
        180,
        tpl.dateFontSize || 42,
        24,
        (s) => `700 ${s}px ${SANS_FONT}`,
        tpl.subLineColor,
        'rgba(255,255,255,0.85)'
      );
    }

    drawFittedTextAt(
      ctx,
      heroLine,
      CANVAS_WIDTH / 2,
      activeLayout.heroY,
      CANVAS_WIDTH - 100,
      effectiveHeroSize,
      44,
      (s) => `900 ${s}px ${tpl.heroFont || SERIF_FONT}`,
      tpl.heroColor,
      'rgba(255,252,245,0.9)'
    );

    drawFittedTextAt(
      ctx,
      productStr,
      CANVAS_WIDTH / 2,
      activeLayout.productY,
      CANVAS_WIDTH - 120,
      activeLayout.productSize,
      34,
      (s) => `700 ${s}px ${SANS_FONT}`,
      tpl.productColor || tpl.heroColor,
      'rgba(255,252,245,0.85)'
    );

    drawFittedTextAt(
      ctx,
      dealLine,
      CANVAS_WIDTH / 2,
      activeLayout.dealY,
      CANVAS_WIDTH - 120,
      activeLayout.dealSize,
      34,
      (s) => `900 ${s}px ${SANS_FONT}`,
      tpl.dealColor || tpl.heroColor,
      'rgba(255,252,245,0.85)'
    );

    if (tpl.drawFullHeaderAndSections) {
      drawFittedTextAt(
        ctx,
        '客戶背景',
        CANVAS_WIDTH / 2,
        activeLayout.bgY - 68,
        460,
        tpl.sectionTitleSize || 44,
        30,
        (s) => `900 ${s}px ${SANS_FONT}`,
        tpl.sectionTitleColor,
        'rgba(255,255,255,0.9)'
      );
      drawTaperedDivider(ctx, activeLayout.bgY - 26, 740, tpl.dividerColor);

      drawFittedTextAt(
        ctx,
        '成交關鍵',
        CANVAS_WIDTH / 2,
        activeLayout.keyY - 68,
        460,
        tpl.sectionTitleSize || 44,
        30,
        (s) => `900 ${s}px ${SANS_FONT}`,
        tpl.sectionTitleColor,
        'rgba(255,255,255,0.9)'
      );
      drawTaperedDivider(ctx, activeLayout.keyY - 26, 740, tpl.dividerColor);
    }

    drawAutoFittedStory(ctx, {
      text: values.background,
      placeholder: '（請於表單輸入客戶背景）',
      xCenter: CANVAS_WIDTH / 2,
      startY: activeLayout.bgY,
      maxWidth: 1040,
      maxHeight: activeLayout.bgMaxH,
      minSize: tpl.bgMinSize || 34,
      maxSize: tpl.bgMaxSize || 52,
      lineHeightRatio: 1.34,
      color: tpl.bodyColor,
    });

    // 醫療險底圖下半部插畫細節較多，加上極柔和半透明米白霧面底襯確保閱讀清晰
    if (tpl.keyBackdrop) {
      const boxW = 1040;
      const boxX = (CANVAS_WIDTH - boxW) / 2;
      const boxY = activeLayout.keyY - 22;
      const boxH = activeLayout.keyMaxH + 34;
      ctx.save();
      ctx.fillStyle = tpl.keyBackdrop;
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxW, boxH, 22);
      ctx.fill();
      if (tpl.keyBackdropBorder) {
        ctx.lineWidth = 2;
        ctx.strokeStyle = tpl.keyBackdropBorder;
        ctx.stroke();
      }
      ctx.restore();
    }

    const finalKeySize = drawAutoFittedStory(ctx, {
      text: values.key,
      placeholder: '（請於表單輸入成交關鍵）',
      xCenter: CANVAS_WIDTH / 2,
      startY: activeLayout.keyY,
      maxWidth: tpl.keyMaxWidth || 980,
      maxHeight: activeLayout.keyMaxH,
      minSize: tpl.keyMinSize || 32,
      maxSize: tpl.keyMaxSize || 56,
      sizeOffset: keyOffset,
      lineHeightRatio: 1.44,
      color: tpl.bodyColor,
      align: 'left',
      fontWeight: 600,
      strokeColor: 'rgba(255, 255, 255, 0.95)',
      strokeWidth: 5,
      softMist: true,
      mistStartY: templateId === 'usd' ? 1360 : 1330,
    });

    previewImage.src = canvas.toDataURL('image/png');
    return { finalKeySize, finalHeroSize: effectiveHeroSize };
  }

  // 尚無正式底圖時（醫療險測試版）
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
  drawFittedTextAt(
    ctx,
    subLine,
    CANVAS_WIDTH / 2,
    432,
    CANVAS_WIDTH - 140,
    36,
    24,
    (s) => `700 ${s}px ${SANS_FONT}`,
    tpl.subLineColor,
    'rgba(255,255,255,0.9)'
  );

  drawFittedTextAt(
    ctx,
    heroLine,
    CANVAS_WIDTH / 2,
    538,
    CANVAS_WIDTH - 100,
    98,
    42,
    (s) => `900 ${s}px ${SERIF_FONT}`,
    tpl.heroColor,
    'rgba(255,255,255,0.8)'
  );

  drawFittedTextAt(
    ctx,
    productStr,
    CANVAS_WIDTH / 2,
    644,
    CANVAS_WIDTH - 120,
    70,
    32,
    (s) => `700 ${s}px ${SANS_FONT}`,
    tpl.heroColor,
    'rgba(255,255,255,0.75)'
  );

  drawFittedTextAt(
    ctx,
    dealLine,
    CANVAS_WIDTH / 2,
    744,
    CANVAS_WIDTH - 120,
    66,
    32,
    (s) => `900 ${s}px ${SANS_FONT}`,
    tpl.heroColor,
    'rgba(255,255,255,0.75)'
  );

  drawFittedTextAt(
    ctx,
    '客戶背景',
    CANVAS_WIDTH / 2,
    860,
    600,
    46,
    32,
    (s) => `900 ${s}px ${SERIF_FONT}`,
    tpl.sectionTitleColor,
    'rgba(255,255,255,0.95)'
  );
  drawTaperedDivider(ctx, 902, 760, tpl.dividerColor);
  drawAutoFittedStory(ctx, {
    text: values.background,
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

  drawFittedTextAt(
    ctx,
    '成交關鍵',
    CANVAS_WIDTH / 2,
    1204,
    600,
    46,
    32,
    (s) => `900 ${s}px ${SERIF_FONT}`,
    tpl.sectionTitleColor,
    'rgba(255,255,255,0.95)'
  );
  drawTaperedDivider(ctx, 1246, 760, tpl.dividerColor);
  const finalKeySize = drawAutoFittedStory(ctx, {
    text: values.key,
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
    align: 'left',
  });

  previewImage.src = canvas.toDataURL('image/png');
  return { finalKeySize };
}
