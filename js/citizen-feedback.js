/* ═══════════════════════════════════════════════════════════════
   PulseIQ — Citizen Feedback Module
   Issue reporting, recommendation voting, image upload simulation
═══════════════════════════════════════════════════════════════ */

window.CitizenFeedbackModule = (function () {

  // ── State ─────────────────────────────────────────────────────
  const state = {
    reports: [],
    nextId: 100,
    votes: {},
  };

  const CATEGORIES = [
    { key: 'road',        label: 'Road & Footpath', emoji: '🛣️', domain: 'transport'   },
    { key: 'water',       label: 'Water & Drainage', emoji: '💧', domain: 'environment' },
    { key: 'power',       label: 'Power Outage',     emoji: '⚡', domain: 'energy'      },
    { key: 'waste',       label: 'Waste Management', emoji: '♻️', domain: 'environment' },
    { key: 'streetlight', label: 'Street Lighting',  emoji: '💡', domain: 'safety'      },
    { key: 'health',      label: 'Health & Sanitation', emoji: '🏥', domain: 'health'   },
    { key: 'traffic',     label: 'Traffic Signal',   emoji: '🚦', domain: 'transport'   },
    { key: 'noise',       label: 'Noise Pollution',  emoji: '🔊', domain: 'environment' },
    { key: 'park',        label: 'Park & Garden',    emoji: '🌳', domain: 'environment' },
    { key: 'other',       label: 'Other Issue',      emoji: '📋', domain: 'general'     },
  ];

  const SEVERITIES = [
    { key: 'low',      label: 'Low',      color: '#00c896', desc: 'Minor inconvenience' },
    { key: 'medium',   label: 'Medium',   color: '#ffb347', desc: 'Affects daily life' },
    { key: 'high',     label: 'High',     color: '#ff6b6b', desc: 'Urgent attention needed' },
    { key: 'critical', label: 'Critical', color: '#ef4444', desc: 'Immediate action required' },
  ];

  function init() {
    renderFeedbackPage();
  }

  // ── Main Layout ──────────────────────────────────────────────
  function renderFeedbackPage() {
    const cityName = CityData.chatContext?.city || 'Your City';
    const container = document.getElementById('page-feedback');
    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Citizen Feedback</h1>
          <p class="page-subtitle">Report issues, vote on recommendations, and help improve ${cityName}</p>
        </div>
        <div class="page-actions">
          <span class="feedback-stats-pill" id="feedbackStatsPill">
            <span id="totalReportsStat">0</span> reports submitted
          </span>
        </div>
      </div>

      <div class="feedback-layout">

        <!-- Left: Report Form -->
        <div class="feedback-form-col">
          <!-- Image Upload / Multimodal -->
          <div class="glass-card feedback-upload-card">
            <div class="card-header">
              <h3 class="card-title">
                <span class="title-dot dot-cyan"></span>
                📸 Upload Image (AI Analysis)
              </h3>
              <div class="ai-powered-label">Multimodal AI</div>
            </div>
            <div class="upload-drop-zone" id="uploadDropZone">
              <div class="upload-icon">📷</div>
              <p class="upload-hint">Drag & drop or click to upload a photo of the issue</p>
              <p class="upload-sub">Supports JPG, PNG, WEBP • Max 10MB</p>
              <input type="file" id="imageUpload" accept="image/*" style="display:none">
            </div>
            <div class="upload-preview" id="uploadPreview" style="display:none">
              <img id="previewImg" src="" alt="Uploaded issue" style="width:100%;border-radius:8px;max-height:200px;object-fit:cover">
              <div class="upload-analysis" id="uploadAnalysis">
                <div class="analysis-loading" id="analysisLoading">
                  <div class="generating-spinner"></div>
                  <span>AI analyzing image…</span>
                </div>
                <div class="analysis-result" id="analysisResult" style="display:none"></div>
              </div>
              <button class="btn btn-ghost btn-sm" id="removeUpload" style="margin-top:8px">✕ Remove Image</button>
            </div>
          </div>

          <!-- Report Form -->
          <div class="glass-card feedback-form-card">
            <div class="card-header">
              <h3 class="card-title">
                <span class="title-dot dot-purple"></span>
                📝 Report an Issue
              </h3>
            </div>

            <div class="form-group">
              <label class="form-label">Issue Category</label>
              <div class="category-grid" id="categoryGrid"></div>
            </div>

            <div class="form-group">
              <label class="form-label">Severity Level</label>
              <div class="severity-row" id="severityRow"></div>
            </div>

            <div class="form-group">
              <label class="form-label">Location / Area</label>
              <input type="text" class="form-input" id="locationInput" placeholder="e.g. Main Street near Bus Stop 12…">
            </div>

            <div class="form-group">
              <label class="form-label">Description</label>
              <textarea class="form-input form-textarea" id="descriptionInput" rows="3" placeholder="Describe the issue in detail…"></textarea>
            </div>

            <div class="form-group">
              <label class="form-label">Your Name (optional)</label>
              <input type="text" class="form-input" id="nameInput" placeholder="Anonymous if blank">
            </div>

            <button class="btn btn-primary feedback-submit-btn" id="submitFeedbackBtn">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M14 2L2 8l4 2 2 4 6-12z" fill="currentColor"/></svg>
              Submit Report
            </button>
          </div>
        </div>

        <!-- Right: Reports Feed + AI Recs -->
        <div class="feedback-right-col">

          <!-- AI Recommendations Voting -->
          <div class="glass-card feedback-recs-card">
            <div class="card-header">
              <h3 class="card-title">
                <span class="title-dot dot-violet"></span>
                🗳️ Vote on AI Recommendations
              </h3>
              <div class="ai-powered-label">Community Input</div>
            </div>
            <p style="font-size:13px;color:var(--text-secondary);margin-bottom:14px">
              Help prioritize AI recommendations for ${cityName}. Your votes shape city decision-making.
            </p>
            <div class="recs-vote-list" id="recsVoteList"></div>
          </div>

          <!-- Submitted Reports Feed -->
          <div class="glass-card feedback-reports-card">
            <div class="card-header">
              <h3 class="card-title">
                <span class="title-dot dot-cyan"></span>
                📋 Recent Reports
              </h3>
              <span class="section-badge" id="reportCount">0 reports</span>
            </div>
            <div class="reports-feed" id="reportsFeed">
              <div class="empty-state">
                <div style="font-size:36px;margin-bottom:10px">📬</div>
                <p>No reports yet. Submit your first report!</p>
              </div>
            </div>
          </div>

        </div>
      </div>
    `;

    renderCategoryGrid();
    renderSeverityRow();
    renderRecsVoting();
    bindFormEvents();
    bindUploadEvents();
    updateStats();
  }

  // ── Category Grid ────────────────────────────────────────────
  function renderCategoryGrid() {
    const grid = document.getElementById('categoryGrid');
    let selected = null;
    grid.innerHTML = CATEGORIES.map(c => `
      <button class="category-chip" data-key="${c.key}" title="${c.desc || c.label}">
        <span>${c.emoji}</span> ${c.label}
      </button>
    `).join('');
    grid.querySelectorAll('.category-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        grid.querySelectorAll('.category-chip').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        selected = btn.dataset.key;
      });
    });
  }

  // ── Severity Row ─────────────────────────────────────────────
  function renderSeverityRow() {
    const row = document.getElementById('severityRow');
    row.innerHTML = SEVERITIES.map(s => `
      <button class="severity-chip" data-key="${s.key}"
        style="--sev-color:${s.color}">
        <div class="sev-dot" style="background:${s.color}"></div>
        <span>${s.label}</span>
        <small>${s.desc}</small>
      </button>
    `).join('');
    row.querySelectorAll('.severity-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        row.querySelectorAll('.severity-chip').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
      });
    });
    // Default select medium
    row.querySelector('[data-key="medium"]').classList.add('selected');
  }

  // ── AI Recommendation Voting ──────────────────────────────────
  function renderRecsVoting() {
    const list = document.getElementById('recsVoteList');
    const recs = CityData.recommendations || [];
    list.innerHTML = recs.map((rec, i) => {
      const id = `rec-${i}`;
      const upVotes   = state.votes[id]?.up   || Math.floor(Math.random() * 40 + 5);
      const downVotes = state.votes[id]?.down  || Math.floor(Math.random() * 10 + 1);
      const impactColor = rec.impact === 'Critical' ? '#ff6b6b' : rec.impact === 'High' ? '#ffb347' : '#00c896';
      return `
        <div class="rec-vote-item">
          <div class="rec-vote-text">${rec.text}</div>
          <div class="rec-vote-actions">
            <span class="impact-mini" style="color:${impactColor}">${rec.impact}</span>
            <button class="vote-btn up ${state.votes[id]?.voted === 'up' ? 'voted' : ''}"
              data-id="${id}" data-dir="up">
              👍 <span class="vote-count" id="up-${id}">${upVotes}</span>
            </button>
            <button class="vote-btn down ${state.votes[id]?.voted === 'down' ? 'voted' : ''}"
              data-id="${id}" data-dir="down">
              👎 <span class="vote-count" id="dn-${id}">${downVotes}</span>
            </button>
          </div>
        </div>
      `;
    }).join('');

    list.querySelectorAll('.vote-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id  = btn.dataset.id;
        const dir = btn.dataset.dir;
        if (state.votes[id]?.voted) return; // already voted

        state.votes[id] = state.votes[id] || {};
        state.votes[id].voted = dir;

        if (dir === 'up') {
          const upEl = document.getElementById(`up-${id}`);
          upEl.textContent = parseInt(upEl.textContent) + 1;
          btn.classList.add('voted');
        } else {
          const dnEl = document.getElementById(`dn-${id}`);
          dnEl.textContent = parseInt(dnEl.textContent) + 1;
          btn.classList.add('voted');
        }
        window.PulseIQ.showToast(`Vote recorded! Your input helps prioritize ${cityName()} interventions.`, 'success');
      });
    });
  }

  function cityName() { return CityData.chatContext?.city || 'Your City'; }

  // ── Form Events ──────────────────────────────────────────────
  function bindFormEvents() {
    document.getElementById('submitFeedbackBtn').addEventListener('click', submitReport);
  }

  async function submitReport() {
    const category = document.querySelector('.category-chip.selected')?.dataset.key;
    const severity = document.querySelector('.severity-chip.selected')?.dataset.key;
    const location = document.getElementById('locationInput').value.trim();
    const desc     = document.getElementById('descriptionInput').value.trim();
    const name     = document.getElementById('nameInput').value.trim() || 'Anonymous';

    if (!category) { window.PulseIQ.showToast('Please select a category', 'error'); return; }
    if (!desc)     { window.PulseIQ.showToast('Please describe the issue', 'error'); return; }

    const btn = document.getElementById('submitFeedbackBtn');
    btn.innerHTML = '<div class="generating-spinner"></div> Submitting…';
    btn.disabled = true;

    await new Promise(r => setTimeout(r, 1200));

    const cat = CATEGORIES.find(c => c.key === category);
    const sev = SEVERITIES.find(s => s.key === severity);
    const id  = `RPT-${state.nextId++}`;

    const report = {
      id, category, severity, location: location || cityName() + ' (unspecified)',
      desc, name, cat, sev,
      timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      status: 'Submitted',
    };
    state.reports.unshift(report);

    // Add as anomaly to the anomaly list
    CityData.anomalies.unshift({
      id,
      severity: severity,
      domain: cat.domain,
      domain_tag: cat.domain,
      icon: cat.emoji,
      title: `[Citizen] ${cat.label} — ${location || cityName()}`,
      desc: desc,
      rootCause: `Citizen-reported via PulseIQ Feedback Portal. Reported by: ${name}. Auto-escalated based on ${severity} severity.`,
      action: `Assign to ${cat.domain} department. Contact reporter if follow-up needed. Confirm with field inspection within 24h.`,
      time: 'just now',
      magnitude: severity === 'critical' ? 90 : severity === 'high' ? 70 : 50,
      resolved: false,
    });

    // Update anomaly badge
    const badge = document.getElementById('badge-anomaly');
    if (badge) {
      const critCount = CityData.anomalies.filter(a => !a.resolved && a.severity === 'critical').length;
      badge.textContent = critCount > 0 ? critCount : '';
    }

    renderReportsFeed();
    resetForm();
    updateStats();

    btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M14 2L2 8l4 2 2 4 6-12z" fill="currentColor"/></svg> Submit Report';
    btn.disabled = false;

    window.PulseIQ.showToast(`✅ Report ${id} submitted — added to Anomaly Center`, 'success');
  }

  function resetForm() {
    document.querySelectorAll('.category-chip').forEach(b => b.classList.remove('selected'));
    document.querySelectorAll('.severity-chip').forEach(b => b.classList.remove('selected'));
    document.querySelector('.severity-chip[data-key="medium"]')?.classList.add('selected');
    document.getElementById('locationInput').value = '';
    document.getElementById('descriptionInput').value = '';
    document.getElementById('nameInput').value = '';
    document.getElementById('uploadPreview').style.display = 'none';
    document.getElementById('uploadDropZone').style.display = 'flex';
  }

  // ── Reports Feed ─────────────────────────────────────────────
  function renderReportsFeed() {
    const feed = document.getElementById('reportsFeed');
    const countEl = document.getElementById('reportCount');
    if (countEl) countEl.textContent = `${state.reports.length} report${state.reports.length !== 1 ? 's' : ''}`;

    if (state.reports.length === 0) {
      feed.innerHTML = '<div class="empty-state"><div style="font-size:36px;margin-bottom:10px">📬</div><p>No reports yet. Submit your first report!</p></div>';
      return;
    }

    feed.innerHTML = state.reports.map(r => `
      <div class="report-feed-item">
        <div class="report-feed-header">
          <span class="report-cat-icon">${r.cat.emoji}</span>
          <div>
            <div class="report-feed-title">${r.cat.label}</div>
            <div class="report-feed-loc">📍 ${r.location}</div>
          </div>
          <span class="severity-pill ${r.severity}">${r.severity.toUpperCase()}</span>
        </div>
        <div class="report-feed-desc">${r.desc.substring(0, 100)}${r.desc.length > 100 ? '…' : ''}</div>
        <div class="report-feed-meta">
          <span>👤 ${r.name}</span>
          <span>🕐 ${r.timestamp}</span>
          <span class="report-status ${r.status.toLowerCase()}">${r.status}</span>
          <span style="font-size:10px;color:var(--text-muted)">${r.id}</span>
        </div>
      </div>
    `).join('');
  }

  // ── Image Upload & AI Analysis ───────────────────────────────
  function bindUploadEvents() {
    const dropZone  = document.getElementById('uploadDropZone');
    const input     = document.getElementById('imageUpload');
    const removeBtn = document.getElementById('removeUpload');

    dropZone.addEventListener('click', () => input.click());
    dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('dragging'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragging'));
    dropZone.addEventListener('drop', e => {
      e.preventDefault();
      dropZone.classList.remove('dragging');
      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith('image/')) processImage(file);
    });

    input.addEventListener('change', e => {
      const file = e.target.files[0];
      if (file) processImage(file);
    });

    removeBtn.addEventListener('click', () => {
      document.getElementById('uploadPreview').style.display = 'none';
      document.getElementById('uploadDropZone').style.display = 'flex';
      input.value = '';
    });
  }

  async function processImage(file) {
    const reader = new FileReader();
    reader.onload = async (e) => {
      document.getElementById('uploadDropZone').style.display = 'none';
      document.getElementById('uploadPreview').style.display  = 'block';
      document.getElementById('previewImg').src = e.target.result;
      document.getElementById('analysisLoading').style.display = 'flex';
      document.getElementById('analysisResult').style.display  = 'none';

      // Simulate AI analysis delay
      await new Promise(r => setTimeout(r, 2200));

      const analysis = generateImageAnalysis(file.name, file.size);
      document.getElementById('analysisLoading').style.display = 'none';
      document.getElementById('analysisResult').style.display  = 'block';
      document.getElementById('analysisResult').innerHTML = analysis;

      // Auto-fill form from AI analysis
      autoFillFromAnalysis(analysis);
    };
    reader.readAsDataURL(file);
  }

  function generateImageAnalysis(filename, size) {
    const city = cityName();
    const analyses = [
      {
        type: 'Road Damage', category: 'road', severity: 'high', confidence: 94,
        desc: `Pothole detected — estimated diameter: 0.8m, depth: ~15cm. High traffic hazard. ${Math.floor(size/1024)}KB image analyzed.`,
        tags: ['🛣️ Road Damage', '⚠️ Vehicle Risk', '🏗️ Maintenance Required'],
      },
      {
        type: 'Waterlogging', category: 'water', severity: 'medium', confidence: 88,
        desc: `Stagnant water accumulation detected — likely drainage blockage. Mosquito breeding risk in 48h without clearance.`,
        tags: ['💧 Waterlogging', '🦟 Health Risk', '🚧 Drainage Issue'],
      },
      {
        type: 'Garbage Overflow', category: 'waste', severity: 'medium', confidence: 91,
        desc: `Overflowing waste bin detected. Estimated overflow: 2x capacity. Sanitation team dispatch recommended.`,
        tags: ['♻️ Waste Issue', '🦠 Sanitation Risk', '⏰ Urgent Pickup'],
      },
      {
        type: 'Broken Streetlight', category: 'streetlight', severity: 'low', confidence: 96,
        desc: `Non-functional streetlight detected — dark zone created at intersection. Night safety concern.`,
        tags: ['💡 Broken Light', '🌙 Safety Risk', '🔧 Maintenance'],
      },
    ];

    const a = analyses[Math.floor(Math.random() * analyses.length)];

    // Auto-select matching category
    setTimeout(() => {
      const chip = document.querySelector(`.category-chip[data-key="${a.category}"]`);
      if (chip) {
        document.querySelectorAll('.category-chip').forEach(b => b.classList.remove('selected'));
        chip.classList.add('selected');
      }
      const sevChip = document.querySelector(`.severity-chip[data-key="${a.severity}"]`);
      if (sevChip) {
        document.querySelectorAll('.severity-chip').forEach(b => b.classList.remove('selected'));
        sevChip.classList.add('selected');
      }
      const descEl = document.getElementById('descriptionInput');
      if (descEl && !descEl.value) descEl.value = a.desc;
    }, 100);

    return `
      <div class="analysis-header">
        <span class="analysis-icon">🤖</span>
        <div>
          <div class="analysis-type">${a.type} Detected</div>
          <div class="analysis-conf">AI Confidence: ${a.confidence}%</div>
        </div>
        <span class="severity-pill ${a.severity}" style="font-size:10px">${a.severity.toUpperCase()}</span>
      </div>
      <p class="analysis-desc">${a.desc}</p>
      <div class="analysis-tags">${a.tags.map(t=>`<span class="analysis-tag">${t}</span>`).join('')}</div>
      <p style="font-size:11px;color:var(--text-muted);margin-top:8px">✅ Form auto-filled from AI analysis. Review and submit.</p>
    `;
  }

  function autoFillFromAnalysis() {
    // Category and description auto-filled in generateImageAnalysis via setTimeout
  }

  function updateStats() {
    const pill = document.getElementById('feedbackStatsPill');
    const totalEl = document.getElementById('totalReportsStat');
    if (totalEl) totalEl.textContent = state.reports.length;
  }

  return { init };
})();
