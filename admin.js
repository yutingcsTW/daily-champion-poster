const GOOGLE_CLIENT_ID =
  '191975354214-j388l9lns40ubeanqmeetsk0gjijbukh.apps.googleusercontent.com';
const ADMIN_EMAILS = ['yutingcs@gmail.com', 'skey2215@gmail.com'];
const ADMIN_SESSION_KEY = 'poster_admin_session';
const ADMIN_SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 保持登入 7 天

let adminLayout = { ...DEFAULT_LAYOUT };
let adminCustomBgImg = null;

const canvas = document.getElementById('posterCanvas');
const ctx = canvas.getContext('2d');
const previewImage = document.getElementById('previewImage');

const adminAuthGate = document.getElementById('adminAuthGate');
const adminWorkspace = document.getElementById('adminWorkspace');
const adminAuthMsg = document.getElementById('adminAuthMsg');
const adminUserEmail = document.getElementById('adminUserEmail');
const btnAdminLogout = document.getElementById('btnAdminLogout');

const testFields = {
  date: document.getElementById('adminDate'),
  branch: document.getElementById('adminBranch'),
  name: document.getElementById('adminName'),
  product: document.getElementById('adminProduct'),
  premium: document.getElementById('adminPremium'),
  term: document.getElementById('adminTerm'),
  background: document.getElementById('adminBackground'),
  key: document.getElementById('adminKey'),
};

function initTestValues() {
  const sample = SAMPLES.usd;
  testFields.date.value = getYesterdayDateStr();
  testFields.branch.value = sample.branch;
  testFields.name.value = '陳佳穎';
  testFields.product.value = sample.product;
  testFields.premium.value = sample.premium;
  testFields.term.value = sample.term;
  testFields.background.value = sample.background;
  testFields.key.value = sample.key;
}

function renderAdminPreview() {
  drawPosterToCanvas(canvas, ctx, previewImage, {
    templateId: 'usd',
    values: {
      date: testFields.date.value,
      branch: testFields.branch.value,
      name: testFields.name.value,
      product: testFields.product.value,
      premium: testFields.premium.value,
      term: testFields.term.value,
      background: testFields.background.value,
      key: testFields.key.value,
    },
    layout: adminLayout,
    customBgImg: adminCustomBgImg,
    onNeedRedraw: renderAdminPreview,
  });
}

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

function unlockAdminWorkspace(email) {
  adminAuthMsg.textContent = '';
  adminAuthGate.hidden = true;
  adminWorkspace.hidden = false;
  adminUserEmail.textContent = email;
  adminUserEmail.hidden = false;
  btnAdminLogout.hidden = false;
  renderAdminPreview();
}

function restoreAdminSession() {
  try {
    const raw = localStorage.getItem(ADMIN_SESSION_KEY);
    if (!raw) return false;
    const session = JSON.parse(raw);
    if (
      session &&
      ADMIN_EMAILS.includes(session.email) &&
      typeof session.expiresAt === 'number' &&
      Date.now() < session.expiresAt
    ) {
      unlockAdminWorkspace(session.email);
      return true;
    }
    localStorage.removeItem(ADMIN_SESSION_KEY);
  } catch (err) {
    localStorage.removeItem(ADMIN_SESSION_KEY);
  }
  return false;
}

function handleGoogleCredential(response) {
  try {
    const payload = parseJwtPayload(response.credential);
    const email = (payload.email || '').toLowerCase();
    if (!payload.email_verified || !ADMIN_EMAILS.includes(email)) {
      adminAuthMsg.textContent = `帳號 ${email || '未知'} 無管理員權限`;
      return;
    }
    localStorage.setItem(
      ADMIN_SESSION_KEY,
      JSON.stringify({ email, expiresAt: Date.now() + ADMIN_SESSION_TTL_MS })
    );
    unlockAdminWorkspace(email);
  } catch (err) {
    adminAuthMsg.textContent = 'Google 登入驗證失敗，請重試';
  }
}

function mountGoogleButton() {
  if (!window.google || !window.google.accounts || !window.google.accounts.id) {
    setTimeout(mountGoogleButton, 300);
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
}

btnAdminLogout.addEventListener('click', () => {
  localStorage.removeItem(ADMIN_SESSION_KEY);
  adminWorkspace.hidden = true;
  adminAuthGate.hidden = false;
  adminUserEmail.hidden = true;
  btnAdminLogout.hidden = true;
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
    renderAdminPreview();
  });
});

Object.values(testFields).forEach((el) => {
  el.addEventListener('input', renderAdminPreview);
});

document.getElementById('adminBgUpload').addEventListener('change', (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    const img = new Image();
    img.onload = () => {
      adminCustomBgImg = img;
      renderAdminPreview();
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
});

document.getElementById('btnAdminResetBg').addEventListener('click', () => {
  adminCustomBgImg = null;
  document.getElementById('adminBgUpload').value = '';
  renderAdminPreview();
});

document.getElementById('btnAdminResetCoords').addEventListener('click', () => {
  adminLayout = { ...DEFAULT_LAYOUT };
  syncAdminSliders();
  renderAdminPreview();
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

document.querySelectorAll('.admin-tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document
      .querySelectorAll('.admin-tab-btn')
      .forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const tab = btn.dataset.tab;
    document.getElementById('tabLayout').hidden = tab !== 'layout';
    document.getElementById('tabSample').hidden = tab !== 'sample';
  });
});

initTestValues();
syncAdminSliders();
if (!restoreAdminSession()) {
  mountGoogleButton();
} else {
  mountGoogleButton();
}
