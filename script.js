/* ═══════════════════════════════════════════════
   TEMPLEFLOW — CROWD INTELLIGENCE SYSTEM
   script.js
═══════════════════════════════════════════════ */

/* ─── STATE ──────────────────────────────────── */
let count = 0;
let entry = 0;
let exit  = 0;
let manualAlert = "";

const MAX_CAP = 20;           // Maximum temple capacity
const ESP_IP  = "http://10.128.51.89";  // ← Change to your ESP IP

/* ─── BAD WORD FILTER LIST ───────────────────── */
const badWords = [
  // English
  "stupid", "idiot", "dumb", "fool", "useless",
  // Adult/NSFW
  "xxx", "adult", "18+", "nsfw", "sexy", "nude", "kiss", "dating", "romantic", "bedroom",
  // Tamil
  "முட்டாள்", "மூடன்", "பைத்தியம்", "அயோக்கியன்",
  // Tanglish
  "muttal", "muttaal", "loosu", "loose",
  "poda", "dei", "dei poda",
  "love panra", "kiss pann", "sex pann",
  "romance pann", "bed la", "private ah",
  "figure", "item", "scene podra",
  "sunni", "koothi", "mayeru", "oolu", "oluka", "gomala"
];

/* ─── FILTER FUNCTION ────────────────────────── */
function containsBadWord(msg) {
  msg = msg.toLowerCase().replace(/\s+/g, " ");
  return badWords.some(word => msg.includes(word));
}

/* ─── PAGE SWITCH ────────────────────────────── */
function showPage(pageId, btn) {
  document.querySelectorAll('.page').forEach(p => p.style.display = 'none');
  document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
  document.getElementById(pageId).style.display = 'block';
  if (btn) btn.classList.add('active');
}

// Show dashboard by default on load
showPage('dashboard');

/* ─── UPDATE UI ──────────────────────────────── */
function update() {

  /* --- Crowd counter with bump animation --- */
  const countEl = document.getElementById("count");
  if (countEl.textContent !== String(count)) {
    countEl.textContent = count;
    countEl.classList.remove('bump');
    void countEl.offsetWidth; // Reflow to restart animation
    countEl.classList.add('bump');
  }

  /* --- Sync all stat displays --- */
  setText("entry",     entry);
  setText("exit",      exit);
  setText("entryDash", entry);
  setText("exitDash",  exit);
  setText("netInside", Math.max(0, entry - exit));

  /* --- SVG Ring fill (main crowd ring) --- */
  const pct     = Math.min(count / MAX_CAP, 1);
  const ringLen = 408;
  const ringFill = document.getElementById("ringFill");

  ringFill.style.strokeDashoffset = ringLen - (pct * ringLen);

  // Colour: green → orange → red based on fill level
  const ringColor = pct >= 0.75 ? "var(--red)" : pct >= 0.5 ? "var(--orange)" : "var(--green)";
  ringFill.style.stroke = ringColor;
  ringFill.style.filter = `drop-shadow(0 0 8px ${ringColor})`;

  /* --- Capacity mini ring --- */
  const capLen  = 220;
  const capFill = document.getElementById("capRingFill");
  if (capFill) {
    capFill.style.strokeDashoffset = capLen - (pct * capLen);
    setText("capPct", Math.round(pct * 100) + "%");
  }

  /* --- Status badge --- */
  const statusEl = document.getElementById("status");
  if (count >= MAX_CAP) {
    statusEl.innerHTML = '<span class="status-dot2"></span>&nbsp;OVERCROWDED';
    statusEl.className = 'danger';
  } else if (count >= Math.round(MAX_CAP * 0.5)) {
    statusEl.innerHTML = '<span class="status-dot2"></span>&nbsp;CROWDED';
    statusEl.className = 'warn';
  } else {
    statusEl.innerHTML = '<span class="status-dot2"></span>&nbsp;CLEAR';
    statusEl.className = 'ok';
  }

  /* --- Dashboard alert banner (only if no manual alert active) --- */
  if (manualAlert === "") {
    const dash = document.getElementById("dashboardAlert");
    if (count >= MAX_CAP) {
      dash.textContent = "⚠  Crowd limit exceeded! Please restrict entry immediately.";
      dash.style.display       = "block";
      dash.style.borderLeftColor = "var(--red)";
      dash.style.color           = "var(--red)";
      dash.style.background      = "rgba(255,71,87,0.07)";
    } else if (count >= Math.round(MAX_CAP * 0.5)) {
      dash.textContent = "⚡  Crowd is increasing. Monitor the situation closely.";
      dash.style.display       = "block";
      dash.style.borderLeftColor = "var(--orange)";
      dash.style.color           = "var(--orange)";
      dash.style.background      = "rgba(255,154,60,0.07)";
    } else {
      dash.style.display = "none";
    }
  }
}

/* ─── HELPER: Set text by element ID ─────────── */
function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

/* ─── DATE & TIME ────────────────────────────── */
function updateDateTime() {
  const now = new Date();

  // Full date for dashboard hero
  const fullStr = now.toLocaleString('en-IN', {
    weekday: 'short', year: 'numeric', month: 'short',
    day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit'
  });
  setText("heroDatetime", fullStr);

  // Short time for header clock
  const hdr = document.getElementById("hdrTime");
  if (hdr) hdr.textContent = now.toLocaleTimeString('en-IN', { hour12: false });
}

setInterval(updateDateTime, 1000);

/* ─── ALERT MESSAGE DISPLAY ──────────────────── */
function showAlertMsg(msg, cssClass) {
  const el = document.getElementById("alertMsg");
  if (el) {
    el.textContent  = msg;
    el.className    = cssClass;
    el.style.display = "block";
  }
}

function showDashAlert(msg, colorVar, bgColor) {
  const d = document.getElementById("dashboardAlert");
  if (d) {
    d.textContent          = msg;
    d.style.display        = "block";
    d.style.borderLeftColor = colorVar;
    d.style.color          = colorVar;
    d.style.background     = bgColor;
  }
}

/* ─── ALERT BUTTONS ──────────────────────────── */
function hospitalAlert() {
  manualAlert = "🏥  Medical team alerted. Help is on the way.";
  showAlertMsg(manualAlert, "hosp");
  showDashAlert(manualAlert, "var(--red)", "rgba(255,71,87,0.07)");
}

function policeAlert() {
  manualAlert = "👮  Police notified. Officers are being dispatched.";
  showAlertMsg(manualAlert, "pol");
  showDashAlert(manualAlert, "var(--blue)", "rgba(58,134,255,0.07)");
}

function missingAlert() {
  manualAlert = "🚨  Missing person alert sent. Search is in progress.";
  showAlertMsg(manualAlert, "miss");
  showDashAlert(manualAlert, "var(--gold)", "rgba(245,166,35,0.07)");
}

/* ─── PUBLIC VOICE (AI FILTERED) ────────────── */
function sendMsg() {
  const input = document.getElementById("msg");
  const box   = document.getElementById("chatBox");
  const msg   = input.value.trim();

  if (!msg) return;

  // Run bad word filter
  if (containsBadWord(msg)) {
    showToast();
    input.value = "";
    return;
  }

  // Build and insert message card
  const time = new Date().toLocaleString('en-IN');
  const div  = document.createElement("div");
  div.className = "chat-msg";
  div.innerHTML = `
    <div class="chat-user">◈ Devotee — Public Submission</div>
    <div class="chat-text">${escHtml(msg)}</div>
    <div class="chat-time">${time}</div>
  `;

  // Newest message at top
  box.insertBefore(div, box.firstChild);
  input.value = "";
}

/* ─── HTML ESCAPE (security) ─────────────────── */
function escHtml(str) {
  return str
    .replace(/&/g,  "&amp;")
    .replace(/</g,  "&lt;")
    .replace(/>/g,  "&gt;")
    .replace(/"/g,  "&quot;")
    .replace(/'/g,  "&#39;");
}

/* ─── TOAST NOTIFICATION ─────────────────────── */
function showToast() {
  const t = document.getElementById("toast");
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 3200);
}

/* ─── ESP DATA FETCH ─────────────────────────── */
function getESPData() {
  fetch(ESP_IP)
    .then(res => res.text())
    .then(data => {

      const parts = data.split("|");

      // Current sensor values: "count,entry,exit"
      const vals = parts[0].split(",");
      count = parseInt(vals[0]) || 0;
      entry = parseInt(vals[1]) || 0;
      exit  = parseInt(vals[2]) || 0;

      update();

      // Past data table (if present after "|")
      if (parts.length > 1) {
        const table = document.getElementById("pastTable");
        table.innerHTML = "";

        parts[1].split(";").forEach(row => {
          if (row.trim() !== "") {
            const col = row.split(",");
            table.innerHTML += `
              <tr>
                <td>${col[0] || ""}</td>
                <td>${col[1] || ""}</td>
                <td>${col[2] || ""}</td>
              </tr>`;
          }
        });
      }

    })
    .catch(err => console.warn("ESP fetch error:", err));
}

// Poll ESP every 2 seconds
setInterval(getESPData, 2000);

/* ─── INITIALISE ─────────────────────────────── */
update();
updateDateTime();