/* =====================================================
   AUTH MODULE - MHP Builders Login / Logout
   Credentials: mhpbuilders0579@gmail.com / MHPBUILDERS0579
   Persistence: localStorage (stays logged in until logout)
   ===================================================== */

const AUTH_EMAIL    = 'mhpbuilders0579@gmail.com';
const AUTH_PASSWORD = 'MHPBUILDERS0579';
const AUTH_KEY      = 'mhp_auth_session';

/* On page load - check if already logged in */
document.addEventListener('DOMContentLoaded', function () {
  if (localStorage.getItem(AUTH_KEY) === 'true') {
    showApp();
  }
});

/* Handle login form submit */
function handleLogin(e) {
  e.preventDefault();

  var email = document.getElementById('loginEmail').value.trim();
  var pw    = document.getElementById('loginPassword').value;
  var btn   = document.getElementById('loginBtn');
  var btext = document.getElementById('loginBtnText');
  var errEl = document.getElementById('loginError');
  var errMsg= document.getElementById('loginErrorMsg');

  /* Hide previous error */
  errEl.style.display = 'none';

  /* Show loading state */
  btn.disabled = true;
  btext.textContent = '';
  btn.innerHTML = '<span class="btn-spinner"></span>';

  /* Simulate brief auth delay for UX */
  setTimeout(function () {
    if (email === AUTH_EMAIL && pw === AUTH_PASSWORD) {
      /* Save session */
      localStorage.setItem(AUTH_KEY, 'true');
      showApp();
    } else {
      /* Restore button */
      btn.disabled = false;
      btn.innerHTML = '<span id="loginBtnText">Sign In</span>' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="18" height="18">' +
        '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>';

      /* Show error */
      if (email !== AUTH_EMAIL) {
        errMsg.textContent = 'Email address not recognised. Please try again.';
      } else {
        errMsg.textContent = 'Incorrect password. Please try again.';
      }
      errEl.style.display = 'flex';

      /* Shake the card */
      var card = document.querySelector('.login-card');
      card.style.animation = 'none';
      card.offsetHeight; /* reflow */
      card.style.animation = 'shakeError 0.4s ease';
    }
  }, 600);
}

/* Show the main app, hide login */
function showApp() {
  document.getElementById('loginOverlay').style.display  = 'none';
  document.getElementById('appContent').style.display    = 'block';
}

/* Logout: clear session, show login again */
function logout() {
  if (!confirm('Are you sure you want to logout?')) return;
  localStorage.removeItem(AUTH_KEY);
  document.getElementById('appContent').style.display   = 'none';
  document.getElementById('loginOverlay').style.display = 'flex';
  /* Clear form */
  document.getElementById('loginEmail').value    = '';
  document.getElementById('loginPassword').value = '';
  document.getElementById('loginError').style.display = 'none';
}

/* Toggle password visibility */
function togglePw() {
  var inp  = document.getElementById('loginPassword');
  var icon = document.getElementById('eyeIcon');
  if (inp.type === 'password') {
    inp.type = 'text';
    /* crossed-eye SVG paths */
    icon.innerHTML =
      '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>' +
      '<path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>' +
      '<line x1="1" y1="1" x2="23" y2="23"/>';
  } else {
    inp.type = 'password';
    icon.innerHTML =
      '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>' +
      '<circle cx="12" cy="12" r="3"/>';
  }
}

/**
 * ────────────────────────────────────────────────────────────────
 *  MHP BUILDERS — BRICK ESTIMATION  |  calculator.js
 *  Inputs : Wall L × H × Thickness (ft) | Block Type | Mortar Ratio
 *           Doors & Windows (optional) with W × H deductions
 *  Outputs: No. of Bricks, Cement (KG & Bags), Sand (CUM / CFT / Unit)
 * ────────────────────────────────────────────────────────────────
 */

/* ── 1. BLOCK DATABASE ── */
const BLOCKS = {
  red_brick: {
    label: 'Standard Red Brick',
    l: 0.190, h: 0.090, w: 0.090,
    joint: 0.010,
    wastage: 5,
    info: 'Standard Red Brick — Mortar Joint: 10 mm | Wastage: 5%'
  },
  modular_brick: {
    label: 'Modular Red Brick',
    l: 0.200, h: 0.100, w: 0.100,
    joint: 0.010,
    wastage: 5,
    info: 'Modular Red Brick — Mortar Joint: 10 mm | Wastage: 5%'
  },
  fly_ash: {
    label: 'Fly Ash Brick',
    l: 0.230, h: 0.075, w: 0.110,
    joint: 0.010,
    wastage: 5,
    info: 'Fly Ash Brick — Mortar Joint: 10 mm | Wastage: 5%'
  },
  aac_4: {
    label: 'AAC Block – 4″',
    l: 0.600, h: 0.200, w: 0.100,
    joint: 0.003,
    wastage: 3,
    info: 'AAC Block 4″ — Thin-bed Mortar Joint: 3 mm | Wastage: 3%'
  },
  aac_6: {
    label: 'AAC Block – 6″',
    l: 0.600, h: 0.200, w: 0.150,
    joint: 0.003,
    wastage: 3,
    info: 'AAC Block 6″ — Thin-bed Mortar Joint: 3 mm | Wastage: 3%'
  },
  aac_8: {
    label: 'AAC Block – 8″',
    l: 0.600, h: 0.200, w: 0.200,
    joint: 0.003,
    wastage: 3,
    info: 'AAC Block 8″ — Thin-bed Mortar Joint: 3 mm | Wastage: 3%'
  },
  solid_4: {
    label: 'Concrete Solid Block – 4″',
    l: 0.400, h: 0.200, w: 0.100,
    joint: 0.010,
    wastage: 5,
    info: 'Concrete Solid Block 4″ — Mortar Joint: 10 mm | Wastage: 5%'
  },
  solid_6: {
    label: 'Concrete Solid Block – 6″',
    l: 0.400, h: 0.200, w: 0.150,
    joint: 0.010,
    wastage: 5,
    info: 'Concrete Solid Block 6″ — Mortar Joint: 10 mm | Wastage: 5%'
  },
  hollow_4: {
    label: 'Concrete Hollow Block – 4″',
    l: 0.400, h: 0.200, w: 0.100,
    joint: 0.010,
    wastage: 5,
    info: 'Concrete Hollow Block 4″ — Mortar Joint: 10 mm | Wastage: 5%'
  },
  hollow_6: {
    label: 'Concrete Hollow Block – 6″',
    l: 0.400, h: 0.200, w: 0.150,
    joint: 0.010,
    wastage: 5,
    info: 'Concrete Hollow Block 6″ — Mortar Joint: 10 mm | Wastage: 5%'
  }
};

/* ── 2. CONSTANTS ── */
const FT_TO_M            = 0.3048;
const CEMENT_DENSITY_KGM3 = 1440;
const BAG_KG             = 50;
const DRY_FACTOR         = 1.33;
const M3_TO_CFT          = 35.3147;
const CFT_PER_UNIT       = 100;

/* ── 3. INFO BAR ── */
document.getElementById('blockType').addEventListener('change', updateInfo);

function updateInfo() {
  const key = document.getElementById('blockType').value;
  const blk = BLOCKS[key];
  document.getElementById('blockInfoText').textContent = blk.info;
  const wastageInput = document.getElementById('wastage');
  if (!wastageInput._userEdited) wastageInput.value = blk.wastage;
}

document.getElementById('wastage').addEventListener('input', function () {
  this._userEdited = true;
});

/* ─────────────────────────────────────────────
   DOOR & WINDOW OPENINGS
   ───────────────────────────────────────────── */
let openingsEnabled = false;
let openingCount    = 0;

/** Toggle the openings panel on/off */
function setOpenings(state) {
  openingsEnabled = state;
  const panel  = document.getElementById('openingsPanel');
  const btnNo  = document.getElementById('openingNo');
  const btnYes = document.getElementById('openingYes');

  if (state) {
    btnYes.classList.add('active');
    btnNo.classList.remove('active');
    // display:block first, then add .open on next frame so CSS transition fires
    panel.style.display = 'block';
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        panel.classList.add('open');
      });
    });
    // seed one row if list is empty
    if (document.querySelectorAll('.opening-row').length === 0) addOpening();
  } else {
    btnNo.classList.add('active');
    btnYes.classList.remove('active');
    panel.classList.remove('open');
    // hide after transition ends
    panel.addEventListener('transitionend', function handler() {
      if (!panel.classList.contains('open')) panel.style.display = 'none';
      panel.removeEventListener('transitionend', handler);
    });
  }
}


/** Add a new opening row */
function addOpening() {
  openingCount++;
  const n    = openingCount;
  const list = document.getElementById('openingsList');
  const row  = document.createElement('div');
  row.className = 'opening-row';
  row.id        = `opening-${n}`;

  // count existing rows for the badge number
  const rowNum = list.querySelectorAll('.opening-row').length + 1;

  row.innerHTML = `
    <div>
      <div class="or-label">Opening ${rowNum} &mdash; Type</div>
      <select id="otype-${n}">
        <option value="door">🚪 Door</option>
        <option value="window">🪟 Window</option>
        <option value="ventilator">🌬️ Ventilator</option>
        <option value="other">⬜ Other</option>
      </select>
    </div>
    <div>
      <div class="or-label">Width (ft)</div>
      <div class="input-wrap">
        <input type="number" id="owidth-${n}" placeholder="e.g. 3.5" min="0.1" step="0.1" />
        <span class="unit-tag">ft</span>
      </div>
    </div>
    <div>
      <div class="or-label">Height (ft)</div>
      <div class="input-wrap">
        <input type="number" id="oheight-${n}" placeholder="e.g. 7" min="0.1" step="0.1" />
        <span class="unit-tag">ft</span>
      </div>
    </div>
    <button class="btn-remove-opening" title="Remove this opening" onclick="removeOpening(${n})">✕</button>
  `;
  list.appendChild(row);
}

/** Remove an opening row by ID */
function removeOpening(n) {
  const row = document.getElementById(`opening-${n}`);
  if (row) {
    row.style.opacity = '0';
    row.style.transform = 'translateY(-4px)';
    row.style.transition = 'opacity 0.2s, transform 0.2s';
    setTimeout(() => row.remove(), 200);
  }
}

/**
 * Collect all opening rows, validate, and return:
 *  { totalAreaFt2, totalVolM3, items[] }
 */
function getOpeningsDeduction(thickFt) {
  if (!openingsEnabled) return { totalAreaFt2: 0, totalVolM3: 0, items: [] };

  const rows = document.querySelectorAll('.opening-row');
  let totalAreaFt2 = 0;
  const items = [];

  rows.forEach(row => {
    const idNum  = row.id.split('-')[1];
    const type   = document.getElementById(`otype-${idNum}`);
    const wEl    = document.getElementById(`owidth-${idNum}`);
    const hEl    = document.getElementById(`oheight-${idNum}`);

    const w = parseFloat(wEl ? wEl.value : 0) || 0;
    const h = parseFloat(hEl ? hEl.value : 0) || 0;
    if (w > 0 && h > 0) {
      const area = w * h;
      totalAreaFt2 += area;
      items.push({
        type  : type ? type.options[type.selectedIndex].text : 'Opening',
        width : w,
        height: h,
        area
      });
    }
  });

  // Convert ft² × thickness (ft) → m³
  const totalVolM3 = totalAreaFt2 * thickFt * (FT_TO_M ** 3 / (1 / (FT_TO_M * FT_TO_M * FT_TO_M)));
  // Simpler: totalAreaFt2 * thickFt gives cft, convert to m³
  const totalVolCft = totalAreaFt2 * thickFt;
  const totalVolM3_correct = totalVolCft / M3_TO_CFT;

  return { totalAreaFt2, totalVolM3: totalVolM3_correct, totalVolCft, items };
}

/* ── 4. MAIN CALCULATION ── */
function calculate() {

  /* 4a. Read inputs */
  const lengthFt    = parseFloat(document.getElementById('wallLength').value);
  const heightFt    = parseFloat(document.getElementById('wallHeight').value);
  const thickFt     = parseFloat(document.getElementById('wallThickness').value);
  const mortarParts = parseInt(document.getElementById('mortarRatio').value);
  const wastagePC   = parseFloat(document.getElementById('wastage').value) || 5;
  const blockKey    = document.getElementById('blockType').value;
  const block       = BLOCKS[blockKey];

  /* 4b. Validation */
  if (!lengthFt || !heightFt || !thickFt || isNaN(lengthFt) || isNaN(heightFt) || isNaN(thickFt)) {
    showError('⚠️ Please enter valid Wall Length, Height and Thickness.');
    return;
  }
  if (lengthFt <= 0 || heightFt <= 0 || thickFt <= 0) {
    showError('⚠️ All dimensions must be greater than zero.');
    return;
  }

  /* 4c. Convert ft → metres */
  const L_m = lengthFt * FT_TO_M;
  const H_m = heightFt * FT_TO_M;
  const T_m = thickFt  * FT_TO_M;

  /* 4d. Gross wall volume */
  const wallVolGross_m3  = L_m * H_m * T_m;
  const wallVolGross_cft = lengthFt * heightFt * thickFt;
  const surfaceAreaGross = lengthFt * heightFt; // sq.ft

  /* 4e. Openings deduction */
  const ded = getOpeningsDeduction(thickFt);

  if (ded.totalAreaFt2 >= surfaceAreaGross) {
    showError('⚠️ Total opening area equals or exceeds the wall area. Please check dimensions.');
    return;
  }

  const wallVol_m3  = wallVolGross_m3  - ded.totalVolM3;
  const wallVol_cft = wallVolGross_cft - (ded.totalVolCft || 0);
  const surfaceAreaNet = surfaceAreaGross - ded.totalAreaFt2;

  /* 4f. Brick with mortar dimensions */
  const bL = block.l + block.joint;
  const bH = block.h + block.joint;
  const bW = block.w + block.joint;
  const brickVolWithMortar_m3    = bL * bH * bW;
  const brickVolWithoutMortar_m3 = block.l * block.h * block.w;

  /* 4g. Number of bricks */
  const bricksNet   = wallVol_m3 / brickVolWithMortar_m3;
  const wastageQty  = bricksNet * (wastagePC / 100);
  const bricksTotal = Math.ceil(bricksNet + wastageQty);

  /* 4h. Mortar volume */
  const totalBrickVol_m3 = bricksNet * brickVolWithoutMortar_m3;
  const mortarWet_m3     = wallVol_m3 - totalBrickVol_m3;
  const mortarDry_m3     = mortarWet_m3 * DRY_FACTOR;

  /* 4i. Cement & Sand */
  const totalParts   = 1 + mortarParts;
  const cementVol_m3 = (1 / totalParts) * mortarDry_m3;
  const sandVol_m3   = (mortarParts / totalParts) * mortarDry_m3;
  const cementKg     = cementVol_m3 * CEMENT_DENSITY_KGM3;
  const cementBags   = cementKg / BAG_KG;
  const sandCFT      = sandVol_m3 * M3_TO_CFT;
  const sandUnit     = sandCFT / CFT_PER_UNIT;

  /* ── 5. RENDER RESULTS ── */

  /* Wall Summary */
  const summaryEl = document.getElementById('wallSummary');

  const summaryItems = [
    { label: 'Gross Wall Area', val: fmt(surfaceAreaGross, 2), unit: 'sq.ft' },
  ];

  if (ded.totalAreaFt2 > 0) {
    summaryItems.push({ label: 'Openings Deducted', val: fmt(ded.totalAreaFt2, 2), unit: 'sq.ft' });
    summaryItems.push({ label: 'Net Wall Area',     val: fmt(surfaceAreaNet, 2),   unit: 'sq.ft' });
  } else {
    summaryItems.push({ label: 'Surface Area',      val: fmt(surfaceAreaGross, 2), unit: 'sq.ft' });
  }

  summaryItems.push(
    { label: 'Net Volume',   val: fmt(wallVol_cft, 2), unit: 'cft' },
    { label: 'Net Volume',   val: fmt(wallVol_m3,  3), unit: 'm³'  },
    { label: 'Mortar Ratio', val: `1 : ${mortarParts}`, unit: 'Mix' },
    { label: 'Block Spec',   val: block.label,          unit: 'Type' }
  );

  summaryEl.innerHTML = makeSummaryItems(summaryItems);

  /* Deduction bar */
  const existingBar = document.getElementById('deductionBar');
  if (existingBar) existingBar.remove();

  if (ded.items.length > 0) {
    const dedBar = document.createElement('div');
    dedBar.className = 'deduction-bar';
    dedBar.id        = 'deductionBar';
    const list = ded.items.map((it, i) =>
      `<strong>#${i + 1} ${it.type}</strong>: ${it.width} × ${it.height} ft = ${fmt(it.area, 2)} sq.ft`
    ).join(' &nbsp;|&nbsp; ');
    dedBar.innerHTML = `
      <span class="ded-icon">📐</span>
      <span class="ded-text">
        <strong>${ded.items.length} opening${ded.items.length > 1 ? 's' : ''}</strong> deducted — ${list}
        &nbsp;|&nbsp; Total: <strong>${fmt(ded.totalAreaFt2, 2)} sq.ft</strong>
      </span>
    `;
    document.querySelector('.summary-card').appendChild(dedBar);
  }

  /* Result cards */
  document.getElementById('bricksCount').textContent = bricksTotal.toLocaleString('en-IN');
  document.getElementById('bricksSub').innerHTML =
    `Net: ${Math.ceil(bricksNet).toLocaleString('en-IN')} nos &nbsp;|&nbsp; Wastage (${wastagePC}%): ${Math.ceil(wastageQty).toLocaleString('en-IN')} nos`;

  document.getElementById('cementKg').textContent  = fmt(cementKg, 2) + ' KG';
  document.getElementById('cementBags').innerHTML  =
    `<strong>${fmt(cementBags, 2)}</strong> Bags &nbsp;(50 kg/bag)`;

  document.getElementById('sandCum').textContent   = fmt(sandVol_m3, 3) + ' m³';
  document.getElementById('sandMore').innerHTML    =
    `${fmt(sandCFT, 2)} CFT &nbsp;|&nbsp; ${fmt(sandUnit, 3)} Unit`;

  /* Detailed Table */
  const tbody = document.getElementById('breakdownBody');
  tbody.innerHTML = '';

  const rows = [
    /* BRICKS */
    { icon: '🧱', mat: 'Bricks / Blocks (Net)',   val: fmt(Math.ceil(bricksNet), 0),        unit: 'Nos',  note: 'Before wastage' },
    { icon: '🧱', mat: `Wastage @ ${wastagePC}%`, val: fmt(Math.ceil(wastageQty), 0),       unit: 'Nos',  note: 'Breakage allowance' },
    { icon: '🧱', mat: 'Bricks / Blocks (Total)', val: bricksTotal.toLocaleString('en-IN'), unit: 'Nos',  note: 'Order quantity' },
    /* MORTAR */
    { icon: '🔷', mat: 'Mortar Volume (Wet)',      val: fmt(mortarWet_m3, 4), unit: 'm³',  note: 'In-place mortar' },
    { icon: '🔷', mat: 'Mortar Volume (Dry)',      val: fmt(mortarDry_m3, 4), unit: 'm³',  note: `Wet × ${DRY_FACTOR} (shrinkage)` },
    /* CEMENT */
    { icon: '🏺', mat: 'Cement Volume',             val: fmt(cementVol_m3, 4), unit: 'm³',  note: `1/(1+${mortarParts}) of dry mortar` },
    { icon: '🏺', mat: 'Cement (Weight)',            val: fmt(cementKg, 2),     unit: 'KG',  note: `Vol × ${CEMENT_DENSITY_KGM3} kg/m³` },
    { icon: '🏺', mat: 'Cement (Bags)',              val: fmt(cementBags, 2),   unit: 'Bags',note: '1 bag = 50 kg' },
    /* SAND */
    { icon: '⛱️', mat: 'Sand Volume',               val: fmt(sandVol_m3, 3),   unit: 'CUM', note: `${mortarParts}/(1+${mortarParts}) of dry mortar` },
    { icon: '⛱️', mat: 'Sand Volume',               val: fmt(sandCFT, 2),       unit: 'CFT', note: `1 m³ = ${M3_TO_CFT} cft` },
    { icon: '⛱️', mat: 'Sand Volume',               val: fmt(sandUnit, 3),      unit: 'Unit',note: '1 Unit = 100 CFT' }
  ];

  /* If openings exist, prepend a deduction row */
  if (ded.items.length > 0) {
    rows.unshift(
      { icon: '📐', mat: 'Gross Wall Volume',       val: fmt(wallVolGross_cft, 2),    unit: 'CFT',   note: 'Before openings' },
      { icon: '🚪', mat: 'Openings Volume (deducted)', val: fmt(ded.totalVolCft || 0, 2), unit: 'CFT', note: `${ded.items.length} opening(s) deducted` },
      { icon: '📐', mat: 'Net Wall Volume',          val: fmt(wallVol_cft, 2),         unit: 'CFT',   note: 'Used for calculations' }
    );
  }

  rows.forEach(r => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><span class="mat-name"><span class="mat-icon">${r.icon}</span>${r.mat}</span></td>
      <td class="val-cell">${r.val}</td>
      <td class="unit-cell">${r.unit}</td>
      <td class="note-cell">${r.note}</td>
    `;
    tbody.appendChild(tr);
  });

  /* Show results */
  const resultSec = document.getElementById('resultsSection');
  resultSec.style.display = 'block';
  resultSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ── 6. HELPERS ── */

function fmt(num, dec) {
  if (typeof num !== 'number' || isNaN(num)) return '—';
  return parseFloat(num.toFixed(dec)).toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: dec
  });
}

function makeSummaryItems(items) {
  return items.map(i => `
    <div class="summary-item">
      <div class="s-label">${i.label}</div>
      <div class="s-val">${i.val}</div>
      <div class="s-unit">${i.unit}</div>
    </div>
  `).join('');
}

function showError(msg) {
  // Remove any existing error toast
  const old = document.getElementById('errorToast');
  if (old) old.remove();

  const toast = document.createElement('div');
  toast.id = 'errorToast';
  toast.style.cssText = [
    'position:fixed',
    'top:80px',
    'left:50%',
    'transform:translateX(-50%)',
    'background:#1a0a06',
    'border:1.5px solid #D94E1F',
    'color:#fff',
    'padding:14px 28px',
    'border-radius:10px',
    'font-family:var(--font-main,sans-serif)',
    'font-size:0.95rem',
    'z-index:9999',
    'box-shadow:0 8px 30px rgba(217,78,31,0.4)',
    'max-width:90vw',
    'text-align:center',
    'animation:toastIn 0.25s ease'
  ].join(';');
  toast.textContent = msg;
  document.body.appendChild(toast);

  // auto-dismiss after 4s
  setTimeout(() => { if (toast.parentNode) toast.remove(); }, 4000);
}

function resetAll() {
  document.getElementById('wallLength').value    = '';
  document.getElementById('wallHeight').value    = '';
  document.getElementById('wallThickness').value = '';
  document.getElementById('mortarRatio').value   = '6';
  document.getElementById('wastage').value       = '5';
  document.getElementById('blockType').value     = 'red_brick';
  document.getElementById('wastage')._userEdited = false;
  updateInfo();

  /* Reset openings */
  setOpenings(false);
  document.getElementById('openingsList').innerHTML = '';
  openingCount = 0;

  /* Remove deduction bar if any */
  const bar = document.getElementById('deductionBar');
  if (bar) bar.remove();

  document.getElementById('resultsSection').style.display = 'none';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* Init */
updateInfo();
