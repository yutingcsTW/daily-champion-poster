let currentTemplate = 'usd';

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
const heroSizeSlider = document.getElementById('fieldHeroSizeOffset');
const heroSizeBadge = document.getElementById('heroSizeBadge');

function getFormValues() {
  return {
    date: fields.date.value,
    branch: fields.branch.value,
    name: fields.name.value,
    product: fields.product.value,
    premium: fields.premium.value,
    term: fields.term.value,
    background: fields.background.value,
    key: fields.key.value,
  };
}

function renderPoster() {
  const keyOffset = Number(keySizeSlider ? keySizeSlider.value : 0) || 0;
  const heroOffset = Number(heroSizeSlider ? heroSizeSlider.value : 0) || 0;
  const { finalKeySize, finalHeroSize } = drawPosterToCanvas(canvas, ctx, previewImage, {
    templateId: currentTemplate,
    values: getFormValues(),
    layout: DEFAULT_LAYOUTS[currentTemplate] || DEFAULT_LAYOUT,
    keyOffset,
    heroOffset,
    onNeedRedraw: renderPoster,
  });

  if (keySizeBadge) {
    keySizeBadge.textContent =
      keyOffset === 0 ? `自動 (${finalKeySize}px)` : `${finalKeySize}px`;
  }
  if (heroSizeBadge) {
    const sizeVal = finalHeroSize || (DEFAULT_LAYOUTS[currentTemplate] || DEFAULT_LAYOUT).heroSize + heroOffset;
    heroSizeBadge.textContent =
      heroOffset === 0 ? `預設 (${sizeVal}px)` : `${sizeVal}px`;
  }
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

function renderQuickChips(tplId) {
  const cfg = QUICK_CHIPS[tplId] || QUICK_CHIPS.usd;
  const productBox = document.getElementById('productChips');
  const termBox = document.getElementById('termChips');
  const productList = document.getElementById('productList');

  if (productBox) {
    productBox.innerHTML = '';
    cfg.products.forEach((name) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip-btn';
      btn.dataset.product = name;
      btn.textContent = name;
      btn.addEventListener('click', () => {
        fields.product.value = name;
        syncProductChips();
        renderPoster();
      });
      productBox.appendChild(btn);
    });
  }

  if (productList) {
    productList.innerHTML = '';
    const defaultProduct = SAMPLES[tplId] ? SAMPLES[tplId].product : '';
    const allOptions = Array.from(new Set([defaultProduct, ...cfg.products].filter(Boolean)));
    allOptions.forEach((name) => {
      const opt = document.createElement('option');
      opt.value = name;
      productList.appendChild(opt);
    });
  }

  if (termBox) {
    termBox.innerHTML = '';
    cfg.terms.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip-btn term-chip';
      btn.dataset.term = item.value;
      btn.textContent = item.label;
      btn.addEventListener('click', () => {
        fields.term.value = item.value;
        syncTermChips();
        renderPoster();
      });
      termBox.appendChild(btn);
    });
  }

  syncProductChips();
  syncTermChips();
}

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

async function sharePoster() {
  const tpl = TEMPLATES[currentTemplate];
  const namePart = (fields.name.value || '未命名').trim();
  const fileName = `${tpl.title}_${namePart}.png`;
  const statusEl = document.getElementById('shareStatus');

  const showShareMsg = (msg) => {
    if (!statusEl) return;
    statusEl.textContent = msg;
    setTimeout(() => {
      statusEl.textContent = '';
    }, 3000);
  };

  try {
    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, 'image/png')
    );
    if (!blob) {
      downloadPoster('png');
      return;
    }

    const file = new File([blob], fileName, { type: 'image/png' });
    if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        files: [file],
        title: `${tpl.title} ${namePart}`.trim(),
      });
      return;
    }

    // 瀏覽器不支援直接分享檔案時，自動改為下載 PNG
    downloadPoster('png');
    showShareMsg('此瀏覽器不支援系統分享，已直接為您下載 PNG 圖片');
  } catch (err) {
    if (err && err.name === 'AbortError') return;
    downloadPoster('png');
    showShareMsg('分享失敗，已改為下載 PNG 圖片');
  }
}

document.querySelectorAll('.tpl-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const nextTemplate = btn.dataset.template;
    if (nextTemplate === currentTemplate) return;
    const prevSample = SAMPLES[currentTemplate];
    const nextSample = SAMPLES[nextTemplate];

    document
      .querySelectorAll('.tpl-btn')
      .forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currentTemplate = nextTemplate;

    // 切換模版時帶入該模版的商品、年期、預設成交關鍵與範例保費
    fields.product.value = nextSample.product;
    fields.term.value = nextSample.term;
    if (!fields.premium.value.trim() || fields.premium.value.trim() === prevSample.premium) {
      fields.premium.value = nextSample.premium;
    }
    if (!fields.key.value.trim() || fields.key.value.trim() === prevSample.key) {
      fields.key.value = nextSample.key;
    }

    renderQuickChips(currentTemplate);
    renderPoster();
  });
});

Object.values(fields).forEach((el) => {
  el.addEventListener('input', () => {
    if (el === fields.product) syncProductChips();
    if (el === fields.term) syncTermChips();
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

if (heroSizeSlider) {
  heroSizeSlider.addEventListener('input', renderPoster);
}

const btnResetHeroSize = document.getElementById('btnResetHeroSize');
if (btnResetHeroSize && heroSizeSlider) {
  btnResetHeroSize.addEventListener('click', () => {
    heroSizeSlider.value = '0';
    renderPoster();
  });
}

document.getElementById('btnSample').addEventListener('click', () => {
  applySample(currentTemplate);
  syncProductChips();
  syncTermChips();
  renderPoster();
});

document.getElementById('btnClear').addEventListener('click', () => {
  clearFields();
  syncProductChips();
  syncTermChips();
  renderPoster();
});

document.getElementById('btnUpdatePoster').addEventListener('click', () => {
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

const btnSharePoster = document.getElementById('btnSharePoster');
if (btnSharePoster) {
  btnSharePoster.addEventListener('click', sharePoster);
}

document
  .getElementById('btnDownloadPng')
  .addEventListener('click', () => downloadPoster('png'));

document
  .getElementById('btnDownloadJpg')
  .addEventListener('click', () => downloadPoster('jpeg'));

function initBrowserTipModal() {
  const modal = document.getElementById('browserTipModal');
  const urlInput = document.getElementById('modalUrlInput');
  const copyBtn = document.getElementById('btnCopyUrl');
  const closeBtn = document.getElementById('btnCloseTipModal');
  const copyStatus = document.getElementById('modalCopyStatus');
  if (!modal || !urlInput || !copyBtn || !closeBtn) return;

  const isWebUrl =
    window.location.protocol === 'http:' || window.location.protocol === 'https:';
  const targetUrl = isWebUrl
    ? `${window.location.origin}${window.location.pathname}`
    : urlInput.value;
  urlInput.value = targetUrl;

  const closeModal = () => {
    modal.hidden = true;
    try {
      sessionStorage.setItem('browser_tip_dismissed', '1');
    } catch (err) {
      // 忽略無痕模式或受限瀏覽器的 storage 例外
    }
  };

  let dismissed = false;
  try {
    dismissed = sessionStorage.getItem('browser_tip_dismissed') === '1';
  } catch (err) {
    dismissed = false;
  }
  if (!dismissed) {
    modal.hidden = false;
  }

  urlInput.addEventListener('click', () => {
    urlInput.select();
    urlInput.setSelectionRange(0, urlInput.value.length);
  });

  copyBtn.addEventListener('click', async () => {
    let copied = false;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(targetUrl);
        copied = true;
      } catch (err) {
        copied = false;
      }
    }
    if (!copied) {
      try {
        urlInput.focus();
        urlInput.select();
        urlInput.setSelectionRange(0, urlInput.value.length);
        copied = document.execCommand('copy');
      } catch (err) {
        copied = false;
      }
    }
    if (copyStatus) {
      copyStatus.textContent = copied
        ? '✅ 已複製網址！請貼到 Chrome / Safari 開啟'
        : '請長按上方網址欄位手動複製';
    }
  });

  closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  });
}

applySample(currentTemplate);
renderQuickChips(currentTemplate);
renderPoster();
initBrowserTipModal();
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => {
    renderPoster();
  });
}
