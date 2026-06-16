// ============================================================
//  CyberAcademy — script.js
//  Telegram Bot Token & Chat ID sozlamalari
// ============================================================
const BOT_TOKEN = '8858737351:AAEY7YiD2kOzktwZpJ_pBKMk7niU_uAIHIo';
const CHAT_ID   = '8709273671';

// ============================================================
//  1. MATRIX RAIN ANIMATION
// ============================================================
(function initMatrix() {
  const canvas = document.getElementById('matrix');
  const ctx    = canvas.getContext('2d');

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const chars  = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%^&*()アイウエオカキクケコサシスセソ';
  const fontSize = 14;
  let columns  = Math.floor(canvas.width / fontSize);
  let drops    = Array(columns).fill(1);

  function draw() {
    ctx.fillStyle = 'rgba(3,10,15,0.05)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#00ff88';
    ctx.font      = fontSize + 'px Share Tech Mono';

    for (let i = 0; i < drops.length; i++) {
      const ch = chars[Math.floor(Math.random() * chars.length)];
      ctx.fillText(ch, i * fontSize, drops[i] * fontSize);
      if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) drops[i] = 0;
      drops[i]++;
    }
  }

  setInterval(draw, 50);
  window.addEventListener('resize', () => {
    resize();
    columns = Math.floor(canvas.width / fontSize);
    drops   = Array(columns).fill(1);
  });
})();

// ============================================================
//  2. FLOATING PARTICLES
// ============================================================
(function initParticles() {
  const container = document.getElementById('particles');
  const count = 40;

  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 3 + 1;
    p.style.cssText = `
      left: ${Math.random() * 100}%;
      width: ${size}px;
      height: ${size}px;
      animation-duration: ${Math.random() * 15 + 10}s;
      animation-delay: ${Math.random() * 10}s;
      opacity: 0;
    `;
    container.appendChild(p);
  }
})();

// ============================================================
//  3. PHONE INPUT FORMATTER  (+998 XX XXX XX XX)
// ============================================================
document.getElementById('phone').addEventListener('input', function () {
  let val = this.value.replace(/\D/g, '');
  if (val.length > 9) val = val.slice(0, 9);

  let formatted = '';
  if (val.length > 0) formatted += val.slice(0, 2);
  if (val.length > 2) formatted += ' ' + val.slice(2, 5);
  if (val.length > 5) formatted += ' ' + val.slice(5, 7);
  if (val.length > 7) formatted += ' ' + val.slice(7, 9);
  this.value = formatted;
});

// ============================================================
//  4. TELEGRAM BOT — xabar yuborish
// ============================================================
async function sendToTelegram(name, phone) {
  const now  = new Date();
  const time = now.toLocaleString('uz-UZ', {
    timeZone: 'Asia/Tashkent',
    dateStyle: 'short',
    timeStyle: 'short'
  });

  const text =
    `🛡️ *CyberAcademy — Yangi ro'yxat!*\n\n` +
    `👤 *Ism:* ${name}\n` +
    `📱 *Telefon:* +998 ${phone}\n` +
    `🕐 *Vaqt:* ${time}\n\n` +
    `✅ Yangi talabgor kursga qo'shilmoqchi!`;

  const url  = `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`;
  const body = JSON.stringify({
    chat_id    : CHAT_ID,
    text       : text,
    parse_mode : 'Markdown'
  });

  const response = await fetch(url, {
    method  : 'POST',
    headers : { 'Content-Type': 'application/json' },
    body    : body
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.description || 'Telegram xatosi');
  }
  return await response.json();
}

// ============================================================
//  5. FORM SUBMIT
// ============================================================
const form      = document.getElementById('registerForm');
const submitBtn = document.getElementById('submitBtn');
const btnText   = submitBtn.querySelector('.btn-text');
const btnLoader = submitBtn.querySelector('.btn-loader');
const btnArrow  = submitBtn.querySelector('.btn-arrow');

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const name  = document.getElementById('name').value.trim();
  const phone = document.getElementById('phone').value.trim();

  // --- Validation ---
  if (!name || name.length < 3) {
    shakeInput('name', "Iltimos, to'liq ismingizni kiriting");
    return;
  }
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 9) {
    shakeInput('phone', "Telefon raqamini to'liq kiriting");
    return;
  }

  // --- Loading state ---
  setLoading(true);

  try {
    await sendToTelegram(name, phone);
    form.reset();
    showModal();
  } catch (err) {
    console.error(err);
    showErrorToast('Xatolik yuz berdi. Qaytadan urinib ko\'ring.');
  } finally {
    setLoading(false);
  }
});

function setLoading(state) {
  submitBtn.disabled = state;
  btnText.style.display  = state ? 'none' : 'inline';
  btnLoader.style.display = state ? 'flex' : 'none';
  btnArrow.style.display  = state ? 'none' : 'inline';
}

// ============================================================
//  6. INPUT SHAKE (xato animatsiyasi)
// ============================================================
function shakeInput(id, msg) {
  const wrapper = document.getElementById(id).closest('.input-wrapper');
  const input   = document.getElementById(id);

  input.style.borderColor = '#ff4444';
  wrapper.style.animation  = 'none';
  wrapper.offsetHeight; // reflow
  wrapper.style.animation  = 'shake 0.4s ease';

  // Avvalgi xato xabarini o'chirish
  const old = wrapper.parentElement.querySelector('.error-msg');
  if (old) old.remove();

  const span = document.createElement('span');
  span.className = 'error-msg';
  span.style.cssText = 'color:#ff4444;font-size:12px;margin-top:6px;display:block;font-family:var(--font-mono)';
  span.textContent = '⚠ ' + msg;
  wrapper.parentElement.appendChild(span);

  input.addEventListener('focus', () => {
    input.style.borderColor = '';
    span.remove();
  }, { once: true });
}

// Shake keyframe qo'shish
const styleEl = document.createElement('style');
styleEl.textContent = `
  @keyframes shake {
    0%,100% { transform: translateX(0); }
    20%      { transform: translateX(-8px); }
    40%      { transform: translateX(8px); }
    60%      { transform: translateX(-5px); }
    80%      { transform: translateX(5px); }
  }
`;
document.head.appendChild(styleEl);

// ============================================================
//  7. MODAL
// ============================================================
const modalOverlay = document.getElementById('modalOverlay');
const modalClose   = document.getElementById('modalClose');

function showModal() {
  modalOverlay.classList.add('show');
  document.body.style.overflow = 'hidden';
}

function hideModal() {
  modalOverlay.classList.remove('show');
  document.body.style.overflow = '';
}

modalClose.addEventListener('click', hideModal);
modalOverlay.addEventListener('click', function (e) {
  if (e.target === modalOverlay) hideModal();
});
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') hideModal();
});

// ============================================================
//  8. ERROR TOAST
// ============================================================
function showErrorToast(msg) {
  const existing = document.querySelector('.error-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'error-toast';
  toast.style.cssText = `
    position: fixed; bottom: 30px; left: 50%; transform: translateX(-50%);
    background: #1a0a0a; border: 1px solid #ff4444; color: #ff8888;
    padding: 14px 28px; border-radius: 10px; font-family: var(--font-mono);
    font-size: 13px; z-index: 9999; animation: toastIn 0.3s ease;
    box-shadow: 0 8px 24px rgba(255,0,0,0.2);
  `;
  toast.innerHTML = '❌ ' + msg;
  document.body.appendChild(toast);

  const toastStyle = document.createElement('style');
  toastStyle.textContent = `@keyframes toastIn { from { opacity:0; transform: translateX(-50%) translateY(20px); } to { opacity:1; transform: translateX(-50%) translateY(0); } }`;
  document.head.appendChild(toastStyle);

  setTimeout(() => toast.remove(), 4000);
}

// ============================================================
//  9. SCROLL REVEAL (Intersection Observer)
// ============================================================
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity    = '1';
      entry.target.style.transform  = 'translateY(0)';
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.about-card, .feature-item, .info-item').forEach(el => {
  el.style.cssText += 'opacity:0; transform:translateY(30px); transition: opacity 0.6s ease, transform 0.6s ease;';
  observer.observe(el);
});

// ============================================================
//  10. TYPING EFFECT — hero badge
// ============================================================
(function typingEffect() {
  const texts = [
    'Yangi guruh boshlanyapti — 2024',
    'Faqat 20 ta joy bor!',
    'Hoziroq ro\'yxatdan o\'ting!'
  ];
  let ti = 0, ci = 0, deleting = false;
  const el = document.querySelector('.badge');
  if (!el) return;

  const dot  = el.querySelector('.badge-dot');
  let   base = '';

  function type() {
    const full = texts[ti];

    if (!deleting) {
      base = full.slice(0, ++ci);
    } else {
      base = full.slice(0, --ci);
    }

    // badge-dot ni saqlagan holda matni yangilash
    el.innerHTML = '';
    el.appendChild(dot);
    el.append(' ' + base);

    if (!deleting && ci === full.length) {
      setTimeout(() => { deleting = true; }, 2200);
    } else if (deleting && ci === 0) {
      deleting = false;
      ti = (ti + 1) % texts.length;
    }

    setTimeout(type, deleting ? 40 : 80);
  }
  setTimeout(type, 1000);
})();
