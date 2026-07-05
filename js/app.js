/* ═══════════════════════════════════════════════════════════════
   PulseIQ — Main App Controller
   SPA router, navigation, AI chat, global state & utilities
═══════════════════════════════════════════════════════════════ */

window.PulseIQ = (function () {

  // ── State ────────────────────────────────────────────────────
  const state = {
    currentPage: 'dashboard',
    chatHistory: [],
    isTyping: false,
  };

  // ── Page registry ─────────────────────────────────────────────
  const pages = {
    dashboard: { label: 'Dashboard',              init: (opts) => DashboardModule.init(opts) },
    chat:      { label: 'AI Analyst',             init: ()     => ChatModule.init()          },
    domains:   { label: 'Domain Explorer',         init: (d)    => DomainExplorerModule.init(d) },
    predictor: { label: 'Predictive Analytics',    init: ()     => PredictorModule.init()    },
    anomaly:   { label: 'Anomaly Alerts',          init: ()     => AnomalyModule.init()      },
    simulator: { label: 'Scenario Simulator',      init: ()     => SimulatorModule.init()    },
    reports:   { label: 'AI Reports',              init: ()     => ReportsModule.init()      },
    feedback:  { label: 'Citizen Feedback',        init: ()     => CitizenFeedbackModule.init() },
  };

  // ── Navigate ──────────────────────────────────────────────────
  function navigate(pageKey, opts) {
    if (!pages[pageKey]) return;

    // Hide all pages
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

    // Show target page
    const pageEl = document.getElementById(`page-${pageKey}`);
    if (pageEl) pageEl.classList.add('active');

    // Active nav item
    const navEl = document.getElementById(`nav-${pageKey}`);
    if (navEl) navEl.classList.add('active');

    // Update breadcrumb
    const breadcrumb = document.getElementById('breadcrumb');
    if (breadcrumb) breadcrumb.innerHTML = `<span>${pages[pageKey].label}</span>`;

    state.currentPage = pageKey;

    // Init module
    try {
      pages[pageKey].init(opts);
    } catch (e) {
      console.warn(`PulseIQ: Error initializing ${pageKey}`, e);
    }

    // Close mobile sidebar if open
    document.getElementById('sidebar').classList.remove('mobile-open');
    document.body.style.overflow = '';
  }

  // ── Toast ─────────────────────────────────────────────────────
  function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const icons = { success: '✅', error: '❌', info: '💡' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span>${icons[type]}</span><span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3800);
  }

  // ── Chat Module ───────────────────────────────────────────────
  const ChatModule = {
    init() {
      this.renderWelcome();
      this.renderQuickPrompts();
      this.renderContextPanel();
      this.setupInputEvents();
    },

    renderWelcome() {
      const messages = document.getElementById('chatMessages');
      if (messages.children.length === 0) {
        const cityName = CityData.chatContext?.city || 'your city';
        this.appendAIMessage({
          text: `👋 **Welcome to PulseIQ AI Analyst!**\n\nI'm currently analyzing real-time data for **${cityName}**. Ask me anything about city performance, anomalies, forecasts, or policy recommendations.\n\nUse the **Quick Prompts** on the right, or type your own question below.`,
          sources: ['PulseIQ Knowledge Base', `${cityName} Data Corpus`],
          confidence: 100,
          timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        });
      }
    },

    renderQuickPrompts() {
      const container = document.getElementById('quickPrompts');
      if (!container) return;
      container.innerHTML = AIEngine.quickPrompts.map(q => `
        <button class="quick-prompt-btn" data-query="${q}">${q}</button>
      `).join('');

      container.querySelectorAll('.quick-prompt-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          this.sendMessage(btn.dataset.query);
        });
      });
    },

    renderContextPanel() {
      const container = document.getElementById('contextPanel');
      if (!container) return;
      const ctx = CityData.chatContext;
      const items = [
        { key: 'City', val: ctx.city },
        { key: 'Population', val: ctx.population },
        { key: 'Data Refresh', val: ctx.dataRefresh },
        { key: 'Active Alerts', val: ctx.activeAlerts },
        { key: 'Critical', val: ctx.criticalAlerts },
        { key: 'City Score', val: `${CityData.cityHealth.overall}/100` },
      ];
      container.innerHTML = items.map(i => `
        <div class="context-item">
          <span class="context-key">${i.key}</span>
          <span class="context-val">${i.val}</span>
        </div>
      `).join('');
    },

    setupInputEvents() {
      const input  = document.getElementById('chatInput');
      const sendBtn = document.getElementById('chatSendBtn');
      const clearBtn = document.getElementById('clearChat');

      // Suggested chips
      const suggestedContainer = document.getElementById('suggestedQueries');
      if (suggestedContainer) {
        suggestedContainer.innerHTML = AIEngine.suggestedChips.map(chip => `
          <button class="suggested-chip" data-query="${chip}">${chip}</button>
        `).join('');
        suggestedContainer.querySelectorAll('.suggested-chip').forEach(chip => {
          chip.addEventListener('click', () => this.sendMessage(chip.dataset.query));
        });
      }

      if (sendBtn) {
        sendBtn.addEventListener('click', () => {
          if (input.value.trim()) this.sendMessage(input.value.trim());
        });
      }

      if (input) {
        input.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            if (input.value.trim()) this.sendMessage(input.value.trim());
          }
        });
        // Auto-resize
        input.addEventListener('input', () => {
          input.style.height = 'auto';
          input.style.height = Math.min(input.scrollHeight, 120) + 'px';
        });
      }

      if (clearBtn) {
        clearBtn.addEventListener('click', () => {
          const messages = document.getElementById('chatMessages');
          messages.innerHTML = '';
          state.chatHistory = [];
          this.renderWelcome();
          showToast('Chat history cleared', 'info');
        });
      }
    },

    async sendMessage(query) {
      if (state.isTyping) return;
      const input = document.getElementById('chatInput');

      // Append user message
      this.appendUserMessage(query);
      if (input) { input.value = ''; input.style.height = 'auto'; }

      state.chatHistory.push({ role: 'user', content: query });
      state.isTyping = true;

      // Update RAG Vector Index UI dynamically
      this.updateRAGIndexPanel(query);

      // Show typing indicator
      const typingId = this.appendTyping();

      // Get AI response
      const response = await AIEngine.respond(query);

      // Remove typing, show response
      this.removeTyping(typingId);
      this.appendAIMessage(response);
      state.isTyping = false;
      state.chatHistory.push({ role: 'ai', content: response.text });
    },

    appendUserMessage(text) {
      const messages = document.getElementById('chatMessages');
      const el = document.createElement('div');
      el.className = 'chat-msg user';
      el.innerHTML = `
        <div class="chat-avatar usr-avatar">You</div>
        <div class="chat-bubble user">${escapeHtml(text)}</div>
      `;
      messages.appendChild(el);
      this.scrollToBottom();
    },

    appendAIMessage(response) {
      const messages = document.getElementById('chatMessages');
      const el = document.createElement('div');
      el.className = 'chat-msg ai';

      const formattedText = formatMarkdown(response.text);
      const confidenceColor = response.confidence >= 90 ? 'var(--emerald)' : response.confidence >= 75 ? 'var(--amber)' : 'var(--rose)';

      el.innerHTML = `
        <div class="chat-avatar ai-avatar">AI</div>
        <div>
          <div class="chat-bubble ai">${formattedText}</div>
          <div class="chat-meta">
            <span>${response.timestamp}</span>
            <span class="confidence-badge" style="color:${confidenceColor}; border-color:${confidenceColor}40; background:${confidenceColor}15">
              ✦ ${response.confidence}% confidence
            </span>
          </div>
          ${response.sources && response.sources.length > 0 ? `
            <div class="source-tags">
              ${response.sources.map(s => `<span class="source-tag">📌 ${s}</span>`).join('')}
            </div>
          ` : ''}
        </div>
      `;
      messages.appendChild(el);
      this.scrollToBottom();
    },

    appendTyping() {
      const messages = document.getElementById('chatMessages');
      const id = `typing-${Date.now()}`;
      const el = document.createElement('div');
      el.className = 'chat-msg ai';
      el.id = id;
      el.innerHTML = `
        <div class="chat-avatar ai-avatar">AI</div>
        <div class="chat-bubble ai">
          <div class="typing-indicator">
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
          </div>
        </div>
      `;
      messages.appendChild(el);
      this.scrollToBottom();
      return id;
    },

    removeTyping(id) {
      const el = document.getElementById(id);
      if (el) el.remove();
    },

    scrollToBottom() {
      const messages = document.getElementById('chatMessages');
      if (messages) messages.scrollTop = messages.scrollHeight;
    },

    updateRAGIndexPanel(query) {
      const panel = document.getElementById('ragSourcesPanel');
      if (!panel) return;

      const q = query.toLowerCase();
      let docs = [];

      if (q.includes('health') || q.includes('hospital') || q.includes('er') || q.includes('clinic')) {
        docs = [
          { name: 'who_global_health_guidelines_2025.pdf', match: '94%', size: '2.4MB', chunks: 'ch #12-14' },
          { name: 'mumbai_er_occupancy_log_july.csv',    match: '88%', size: '148KB', chunks: 'rows 240-350' },
          { name: 'community_wellness_surveys.json',    match: '72%', size: '42KB',  chunks: 'nodes 12-18' }
        ];
      } else if (q.includes('traffic') || q.includes('transport') || q.includes('bus') || q.includes('congestion') || q.includes('speed') || q.includes('delay')) {
        docs = [
          { name: 'city_traffic_sensor_matrix.json',    match: '97%', size: '1.8MB', chunks: 'nodes 50-78' },
          { name: 'urban_mobility_policy_v2.pdf',       match: '85%', size: '4.1MB', chunks: 'ch #3-4' },
          { name: 'gtfs_transit_routes_feed.csv',       match: '79%', size: '820KB', chunks: 'rows 10-90' }
        ];
      } else if (q.includes('air') || q.includes('environment') || q.includes('aqi') || q.includes('pollution') || q.includes('co2')) {
        docs = [
          { name: 'epa_aqi_air_standards.pdf',          match: '98%', size: '1.2MB', chunks: 'ch #8' },
          { name: 'satellite_emission_raster_data.tif', match: '86%', size: '12.4MB',chunks: 'band #4' },
          { name: 'city_green_canopy_metrics.csv',      match: '74%', size: '92KB',  chunks: 'rows 45-80' }
        ];
      } else if (q.includes('energy') || q.includes('outage') || q.includes('grid') || q.includes('power') || q.includes('solar')) {
        docs = [
          { name: 'national_grid_resilience_matrix.pdf', match: '95%', size: '3.6MB', chunks: 'ch #11' },
          { name: 'substation_load_telemetry.csv',       match: '89%', size: '640KB', chunks: 'rows 180-240' },
          { name: 'smart_meter_load_profiles.json',     match: '78%', size: '1.1MB', chunks: 'nodes 90-120' }
        ];
      } else if (q.includes('safety') || q.includes('crime') || q.includes('police') || q.includes('incident')) {
        docs = [
          { name: 'cctv_facial_analytics_audit.csv',     match: '93%', size: '2.1MB', chunks: 'rows 120-190' },
          { name: 'police_incident_dispatch_log.json',   match: '89%', size: '340KB', chunks: 'nodes 40-70' },
          { name: 'un_public_safety_benchmarks.pdf',     match: '71%', size: '950KB', chunks: 'ch #6' }
        ];
      } else if (q.includes('education') || q.includes('school') || q.includes('student')) {
        docs = [
          { name: 'state_curriculum_standards_2026.pdf', match: '92%', size: '5.2MB', chunks: 'ch #15' },
          { name: 'school_attendance_matrix.csv',        match: '88%', size: '110KB', chunks: 'rows 1-40' },
          { name: 'digital_learning_equity_report.json', match: '81%', size: '320KB', chunks: 'nodes 15-30' }
        ];
      } else {
        docs = [
          { name: 'city_master_baseline_profiles.json',  match: '91%', size: '420KB', chunks: 'nodes 1-10' },
          { name: 'composite_wellbeing_indices.csv',     match: '83%', size: '180KB', chunks: 'rows 12-45' }
        ];
      }

      panel.innerHTML = docs.map(d => `
        <div class="rag-source-item">
          <div class="rag-source-header">
            <span class="rag-source-name">📄 ${d.name}</span>
            <span class="rag-source-match">${d.match} match</span>
          </div>
          <div class="rag-source-meta">
            <span>Size: ${d.size}</span>
            <span>Retrieved: ${d.chunks}</span>
          </div>
        </div>
      `).join('');
    },
  };

  // ── Notification Panel ──────────────────────────────────────────────────
  function setupNotifications() {
    const btn     = document.getElementById('notifBtn');
    const panel   = document.getElementById('notifPanel');
    const overlay = document.getElementById('notifOverlay');
    const close   = document.getElementById('notifClose');

    function populateNotifList() {
      const list = document.getElementById('notifList');
      if (list) {
        list.innerHTML = (CityData.notifications || []).map(n => `
          <div class="notif-item">
            <strong>${n.title}</strong>
            ${n.text}
            <br/><span>${n.time}</span>
          </div>
        `).join('');
      }
    }
    populateNotifList();

    // Expose so applyCity can refresh it
    setupNotifications.refresh = populateNotifList;

    function openPanel() {
      populateNotifList();
      panel.classList.add('open');
      overlay.classList.add('open');
    }

    function closePanel() {
      panel.classList.remove('open');
      overlay.classList.remove('open');
    }

    btn.addEventListener('click', openPanel);
    close.addEventListener('click', closePanel);
    overlay.addEventListener('click', closePanel);
  }

  // ── Sidebar Toggle ────────────────────────────────────────────
  function setupSidebar() {
    const toggle   = document.getElementById('sidebarToggle');
    const sidebar  = document.getElementById('sidebar');
    const mainContent = document.getElementById('mainContent');
    const mobileBtn   = document.getElementById('mobileMenuBtn');

    toggle.addEventListener('click', () => {
      sidebar.classList.toggle('collapsed');
      mainContent.classList.toggle('expanded');
    });

    mobileBtn.addEventListener('click', () => {
      sidebar.classList.toggle('mobile-open');
      document.body.style.overflow = sidebar.classList.contains('mobile-open') ? 'hidden' : '';
    });
  }

  // ── Global Search ─────────────────────────────────────────────
  function setupGlobalSearch() {
    const searchInput = document.getElementById('globalSearch');
    if (!searchInput) return;

    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && searchInput.value.trim()) {
        navigate('chat');
        // Small delay for chat to init, then auto-send
        setTimeout(() => {
          ChatModule.sendMessage(searchInput.value.trim());
          searchInput.value = '';
        }, 300);
      }
    });
  }

  // ── Dashboard Refresh button ─────────────────────────────────
  function setupRefreshBtn() {
    const btn = document.getElementById('refreshDashboard');
    if (btn) btn.addEventListener('click', () => DashboardModule.refresh());
  }

  // ── Navigation items ──────────────────────────────────────────
  function setupNavigation() {
    document.querySelectorAll('.nav-item[data-page]').forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        navigate(item.dataset.page);
      });
    });
  }

  // ── Helpers ───────────────────────────────────────────────────
  function escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function formatMarkdown(text) {
    return text
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/`(.+?)`/g, '<code style="background:rgba(108,99,255,0.1);padding:1px 5px;border-radius:3px;font-family:JetBrains Mono,monospace;font-size:12px">$1</code>')
      .replace(/^→\s(.+)$/gm, '<span style="color:var(--violet-light)">→</span> $1')
      .replace(/^#{1,3}\s(.+)$/gm, '<strong style="color:var(--text-primary);display:block;margin-top:8px">$1</strong>')
      .replace(/\n{2,}/g, '</p><p style="margin-top:8px">')
      .replace(/\n/g, '<br/>');
  }

  // ── Live metric ticker ────────────────────────────────────────
  function startLiveTicker() {
    // Update the last-updated timestamp every minute
    setInterval(() => {
      const el = document.getElementById('lastUpdated');
      if (el) {
        const now = new Date();
        el.textContent = `Updated ${now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
      }
    }, 60000);

    // Occasional system toast
    const systemMessages = [
      '📡 Data refresh complete — all feeds updated',
      '🤖 AI models recalibrated with latest data',
      '📊 New anomaly pattern detected in environment domain',
    ];
    let msgIndex = 0;
    setInterval(() => {
      showToast(systemMessages[msgIndex % systemMessages.length], 'info');
      msgIndex++;
    }, 45000);
  }

  // ── City UI (Modal + Pill + Dropdown) ─────────────────────
  const CityUI = {

    init() {
      this.populateCityGrid();
      this.populateCityDropdown();
      this.bindModalEvents();
      this.bindPillEvents();
      this.bindDropdownSearch();
    },

    // ── Welcome Modal ──────────────────────────────────────
    show() {
      document.getElementById('cityModalOverlay').classList.remove('hidden');
    },

    hide() {
      const overlay = document.getElementById('cityModalOverlay');
      overlay.style.animation = 'none';
      overlay.style.opacity = '0';
      overlay.style.transition = 'opacity 0.25s';
      setTimeout(() => overlay.classList.add('hidden'), 250);
    },

    populateCityGrid() {
      const grid    = document.getElementById('cityGrid');
      const profiles = CityManager.CITY_PROFILES;

      grid.innerHTML = CityManager.ALL_CITIES.map(key => {
        const p = profiles[key];
        const score = p.metrics.cityScore;
        const scoreColor = score >= 75 ? '#00c896' : score >= 60 ? '#ffb347' : '#ff6b6b';
        return `
          <button class="city-grid-item" data-city="${key}"
            style="--city-accent:${p.accent}">
            <div style="display:flex;align-items:center;gap:6px">
              <span class="city-grid-emoji">${p.emoji}</span>
              <span class="city-grid-flag">${p.flag}</span>
            </div>
            <div class="city-grid-name">${p.name}</div>
            <div class="city-grid-country">${p.country || p.tagline}</div>
            <div class="city-grid-score" style="color:${scoreColor};border-color:${scoreColor}30;background:${scoreColor}15">
              ${score}/100
            </div>
          </button>
        `;
      }).join('');

      grid.querySelectorAll('.city-grid-item').forEach(btn => {
        btn.style.setProperty('--city-accent', CityManager.CITY_PROFILES[btn.dataset.city].accent);
        btn.style.cssText += `; --after-bg: ${CityManager.CITY_PROFILES[btn.dataset.city].accent};`;

        // Hover accent bottom bar
        btn.addEventListener('mouseenter', () => {
          btn.style.setProperty('--bar-bg', CityManager.CITY_PROFILES[btn.dataset.city].accent);
        });

        btn.addEventListener('click', () => {
          grid.querySelectorAll('.city-grid-item').forEach(b => b.classList.remove('selected'));
          btn.classList.add('selected');
          this.selectCity(btn.dataset.city, true);
        });
      });
    },

    bindModalEvents() {
      // Detect location
      document.getElementById('detectLocationBtn').addEventListener('click', async () => {
        const btn    = document.getElementById('detectLocationBtn');
        const status = document.getElementById('detectStatus');

        btn.disabled = true;
        btn.innerHTML = '<div class="pill-spinner" style="border-color:rgba(255,255,255,0.3);border-top-color:white"></div> Requesting location…';
        status.className = 'city-detect-status loading';
        status.innerHTML = '<div class="pill-spinner"></div> Accessing GPS…';

        try {
          const cityData = await CityManager.detectAndSet();
          const p = cityData.profile;
          status.className = 'city-detect-status success';
          status.textContent = `✅ Detected: ${p.name}, ${p.country || p.flag}`;

          setTimeout(() => {
            this.hide();
            this.applyCity(cityData);
          }, 900);
        } catch (e) {
          status.className = 'city-detect-status error';
          status.textContent = '❌ Could not detect location. Choose manually.';
        }

        btn.disabled = false;
        btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="3" fill="currentColor"/><circle cx="9" cy="9" r="7" stroke="currentColor" stroke-width="1.5"/><path d="M9 2V1M9 17v-1M2 9H1M17 9h-1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg> Auto-Detect My Location';
      });

      // City search filter
      document.getElementById('citySearchInput').addEventListener('input', (e) => {
        const q = e.target.value.toLowerCase();
        document.querySelectorAll('.city-grid-item').forEach(btn => {
          const name = CityManager.CITY_PROFILES[btn.dataset.city].name.toLowerCase();
          btn.classList.toggle('hidden', q && !name.includes(q));
        });
      });

      // Skip
      document.getElementById('skipCityModal').addEventListener('click', () => {
        const cityData = CityManager.setCity('mumbai'); // default to Mumbai
        this.hide();
        this.applyCity(cityData);
      });
    },

    // ── City selection flow ────────────────────────────────
    selectCity(key, fromModal = false) {
      const cityData = CityManager.setCity(key);
      if (fromModal) {
        setTimeout(() => {
          this.hide();
          this.applyCity(cityData);
        }, 300);
      } else {
        this.applyCity(cityData);
        this.closeDropdown();
      }
    },

    applyCity(cityData) {
      const p = cityData.profile;

      // Update pill
      document.getElementById('cityPillDetecting').style.display = 'none';
      document.getElementById('cityPillReady').style.display = 'flex';
      document.getElementById('cityPillFlag').textContent = p.emoji;
      document.getElementById('cityPillName').textContent = p.name;

      // Update sidebar
      const sidebarCity = document.getElementById('sidebarCityName');
      if (sidebarCity) sidebarCity.textContent = `${p.name} — Live`;

      // Accent bar
      let accentBar = document.getElementById('cityAccentBar');
      if (!accentBar) {
        accentBar = document.createElement('div');
        accentBar.id = 'cityAccentBar';
        accentBar.className = 'city-accent-bar';
        document.body.prepend(accentBar);
      }
      accentBar.style.background = `linear-gradient(90deg, ${p.accent}, #6c63ff, #00d4ff)`;

      // Mark active in dropdown
      document.querySelectorAll('.city-dd-item').forEach(item => {
        item.classList.toggle('active', item.dataset.city === cityData.profileKey);
      });

      // Refresh notification list with city-specific notifs
      if (setupNotifications.refresh) setupNotifications.refresh();

      // Reset chat so welcome message shows new city name
      const chatMessages = document.getElementById('chatMessages');
      if (chatMessages) chatMessages.innerHTML = '';
      state.chatHistory = [];

      // Reload current page with new city data
      navigate(state.currentPage);

      showToast(`🏠 Switched to ${p.name} ${p.flag} — loading live telemetry`, 'info');

      // Fetch live sensor data asynchronously
      fetchLiveTelemetry(p.lat, p.lon, cityData.profileKey);
    },

    // ── Pill + Dropdown ────────────────────────────────────
    bindPillEvents() {
      const pill    = document.getElementById('citySwitcherPill');
      const dropdown = document.getElementById('cityDropdown');
      const overlay  = document.getElementById('cityDropdownOverlay');

      pill.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = dropdown.classList.contains('open');
        if (isOpen) this.closeDropdown();
        else this.openDropdown();
      });

      overlay.addEventListener('click', () => this.closeDropdown());
    },

    openDropdown() {
      document.getElementById('cityDropdown').classList.add('open');
      document.getElementById('cityDropdownOverlay').classList.add('open');
      document.getElementById('ddCitySearch').focus();
    },

    closeDropdown() {
      document.getElementById('cityDropdown').classList.remove('open');
      document.getElementById('cityDropdownOverlay').classList.remove('open');
    },

    populateCityDropdown() {
      const list = document.getElementById('cityDdList');
      list.innerHTML = CityManager.ALL_CITIES.map(key => {
        const p = CityManager.CITY_PROFILES[key];
        const score = p.metrics.cityScore;
        const scoreColor = score >= 75 ? '#00c896' : score >= 60 ? '#ffb347' : '#ff6b6b';
        return `
          <button class="city-dd-item" data-city="${key}">
            <span class="city-dd-emoji">${p.emoji} ${p.flag}</span>
            <div class="city-dd-info">
              <div class="city-dd-name">${p.name}</div>
              <div class="city-dd-sub">${p.population} • ${p.tagline}</div>
            </div>
            <span class="city-dd-score" style="color:${scoreColor}">${score}</span>
          </button>
        `;
      }).join('');

      list.querySelectorAll('.city-dd-item').forEach(btn => {
        btn.addEventListener('click', () => this.selectCity(btn.dataset.city));
      });

      // Re-detect from dropdown
      document.getElementById('ddDetectBtn').addEventListener('click', async () => {
        this.closeDropdown();
        const status = document.getElementById('detectStatus');
        document.getElementById('cityPillDetecting').style.display = 'flex';
        document.getElementById('cityPillReady').style.display = 'none';
        const cityData = await CityManager.detectAndSet();
        this.applyCity(cityData);
      });
    },

    bindDropdownSearch() {
      document.getElementById('ddCitySearch').addEventListener('input', (e) => {
        const q = e.target.value.toLowerCase();
        document.querySelectorAll('.city-dd-item').forEach(item => {
          const name = CityManager.CITY_PROFILES[item.dataset.city].name.toLowerCase();
          item.classList.toggle('hidden', q && !name.includes(q));
        });
      });
    },
  };

  // ── Fetch Live Telemetry (Open-Meteo APIs) ───────────────────
  async function fetchLiveTelemetry(lat, lon, profileKey) {
    const pill = document.getElementById('liveDataPill');
    if (!pill) return;

    pill.style.display = 'flex';
    pill.innerHTML = `<span class="pill-spinner" style="width:10px;height:10px;border-width:1.5px;border-color:rgba(255,255,255,0.3);border-top-color:var(--emerald)"></span> <span style="font-size:11px;color:var(--text-muted)">📡 Syncing live feeds…</span>`;
    pill.style.background = 'rgba(255,255,255,0.02)';
    pill.style.borderColor = 'var(--border)';

    try {
      // 1. Fetch Weather
      const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code`;
      const wRes = await fetch(weatherUrl);
      const wData = await wRes.json();

      // 2. Fetch Air Quality
      const aqiUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi,pm2_5`;
      const aRes = await fetch(aqiUrl);
      const aData = await aRes.json();

      const temp = wData.current?.temperature_2m ?? 24;
      const code = wData.current?.weather_code ?? 0;
      const aqi  = aData.current?.us_aqi ?? 50;
      const pm25 = aData.current?.pm2_5 ?? 12;

      // Weather icon mapping
      const icons = {
        0: '☀️', 1: '🌤️', 2: '🌤️', 3: '☁️',
        45: '🌫️', 48: '🌫️',
        51: '🌧️', 53: '🌧️', 55: '🌧️',
        61: '🌧️', 63: '🌧️', 65: '🌧️',
        80: '🌦️', 81: '🌦️', 82: '🌦️',
        95: '⛈️'
      };
      const weatherIcon = icons[code] || '🌤️';

      // AQI status class
      let aqiClass = 'good';
      if (aqi > 100) aqiClass = 'unhealthy';
      else if (aqi > 50) aqiClass = 'moderate';

      pill.style.background = 'rgba(0, 200, 150, 0.05)';
      pill.style.borderColor = 'rgba(0, 200, 150, 0.2)';
      pill.innerHTML = `
        <span class="live-pulse"></span>
        <span id="liveTempIcon">${weatherIcon}</span>
        <span id="liveTemp">${Math.round(temp)}</span>°C
        <span class="live-divider">|</span>
        <span id="liveAqiIcon">🍃</span>
        <span>AQI</span>
        <span id="liveAqiVal" class="aqi-val ${aqiClass}">${Math.round(aqi)}</span>
      `;

      // Update CityData in-memory values with live API values
      if (CityData.domains?.environment?.kpis) {
        CityData.domains.environment.kpis[0].value = Math.round(aqi);
        CityData.domains.environment.kpis[1].value = parseFloat(pm25.toFixed(1));
        
        // Adjust the environment domain score to match live AQI
        const baseAqiScore = Math.max(10, Math.min(99, Math.round(100 - (aqi / 3))));
        CityData.cityHealth.domains.environment.score = baseAqiScore;

        // If currently on dashboard or domains explorer, refresh to show the real live data
        if (state.currentPage === 'dashboard') {
          DashboardModule.init();
        } else if (state.currentPage === 'domains') {
          // If Domain Explorer is showing environment, reload it
          const activeTab = document.querySelector('.domain-tab.active')?.dataset.domain;
          if (activeTab === 'environment') {
            DomainExplorerModule.init('environment');
          }
        }
      }

      showToast(`📡 Live telemetry synced for ${CityData.chatContext.city}`, 'success');

    } catch (e) {
      console.warn('PulseIQ: Telemetry fetch failed', e);
      pill.style.background = 'rgba(255,107,107,0.05)';
      pill.style.borderColor = 'rgba(255,107,107,0.2)';
      pill.innerHTML = `⚠️ Telemetry Offline`;
    }
  }

  // ── Init ──────────────────────────────────────────────────────
  async function init() {
    setupNavigation();
    setupSidebar();
    setupNotifications();
    setupGlobalSearch();
    setupRefreshBtn();
    startLiveTicker();

    // Init city UI elements (modal grid, dropdown list)
    CityUI.init();

    // Show city selection modal on first load
    CityUI.show();
  }

  // ── Boot ──────────────────────────────────────────────────────
  document.addEventListener('DOMContentLoaded', init);

  return { navigate, showToast, refreshNotifications: () => { if (setupNotifications.refresh) setupNotifications.refresh(); } };
})();
