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
  const { finalKeySize } = drawPosterToCanvas(canvas, ctx, previewImage, {
    templateId: currentTemplate,
    values: getFormValues(),
    layout: DEFAULT_LAYOUTS[currentTemplate] || DEFAULT_LAYOUT,
    keyOffset,
    onNeedRedraw: renderPoster,
  });

  if (keySizeBadge) {
    keySizeBadge.textContent =
      keyOffset === 0 ? `自動 (${finalKeySize}px)` : `${finalKeySize}px`;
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

document
  .getElementById('btnDownloadPng')
  .addEventListener('click', () => downloadPoster('png'));

document
  .getElementById('btnDownloadJpg')
  .addEventListener('click', () => downloadPoster('jpeg'));

applySample(currentTemplate);
syncProductChips();
syncTermChips();
renderPoster();
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => {
    renderPoster();
  });
}
