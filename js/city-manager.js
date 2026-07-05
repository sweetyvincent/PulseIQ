/* ═══════════════════════════════════════════════════════════════
   PulseIQ — City Manager
   Geolocation detection, reverse geocoding, city profiles & switching
═══════════════════════════════════════════════════════════════ */

window.CityManager = (function () {

  // ── Supported City Profiles ──────────────────────────────────
  // Each city has unique baseline metrics that shape all charts/KPIs
  const CITY_PROFILES = {
    mumbai: {
      name: 'Mumbai',
      country: 'India',
      flag: '🇮🇳',
      emoji: '🌊',
      population: '20.7M',
      timezone: 'IST',
      keywords: ['mumbai', 'bombay', 'navi mumbai', 'thane'],
      lat: 19.076, lon: 72.877,
      tagline: 'Financial Capital of India',
      accent: '#ff6b6b',
      metrics: {
        cityScore: 71,
        transport:   { score: 58, congestion: 82, avgSpeed: 22, delays: 214 },
        safety:      { score: 74, incidents: 68, responseTime: 8.1, crimeRate: 420 },
        health:      { score: 69, occupancy: 85, erWait: 58, wellness: 68 },
        environment: { score: 52, aqi: 142, co2: 432, waterQuality: 82 },
        energy:      { score: 76, gridLoad: 78, renewable: 28, outages: 5 },
        education:   { score: 81, attendance: 88, learningScore: 74, programs: 210 },
      },
      anomalies: [
        { severity: 'critical', title: 'Flooding Risk — Dharavi', domain: 'Environment', icon: '🌊', desc: 'Waterlogging reported in 12 low-lying areas after 180mm rainfall.' },
        { severity: 'warning',  title: 'Western Line Disruption',  domain: 'Transport',   icon: '🚂', desc: 'Western Railway local trains delayed 25-40 mins due to signal failure near Andheri.' },
        { severity: 'warning',  title: 'Air Quality — Andheri',    domain: 'Environment', icon: '🌫️', desc: 'PM2.5 at 165 µg/m³, 3x above WHO safe limit in Andheri West.' },
      ],
      insights: {
        transport: ['🔴 Peak hour congestion on Western Express Highway up 34%', '🟡 Local trains at 180% capacity during morning rush', '🟢 Metro Line 2 reduced Andheri-Dahisar commute by 22 min'],
        health:    ['🔴 Monsoon-related dengue cases up 28% vs last year', '🟡 KEM Hospital ER occupancy at 89%', '🟢 BMC vaccination drive covers 91% of eligible population'],
        environment: ['🔴 AQI crossed 150 (Unhealthy) — construction dust + vehicle emissions', '🔴 Mithi River quality degraded — industrial discharge alert', '🟡 Mangrove cover declining in Thane Creek'],
      }
    },

    delhi: {
      name: 'Delhi',
      country: 'India',
      flag: '🇮🇳',
      emoji: '🏛️',
      population: '32.9M',
      timezone: 'IST',
      keywords: ['delhi', 'new delhi', 'ncr', 'noida', 'gurugram', 'gurgaon', 'faridabad'],
      lat: 28.679, lon: 77.069,
      tagline: 'Capital Territory of India',
      accent: '#ff9800',
      metrics: {
        cityScore: 65,
        transport:   { score: 61, congestion: 74, avgSpeed: 28, delays: 182 },
        safety:      { score: 69, incidents: 85, responseTime: 7.8, crimeRate: 510 },
        health:      { score: 63, occupancy: 82, erWait: 55, wellness: 63 },
        environment: { score: 38, aqi: 198, co2: 448, waterQuality: 71 },
        energy:      { score: 72, gridLoad: 81, renewable: 22, outages: 8 },
        education:   { score: 78, attendance: 85, learningScore: 71, programs: 195 },
      },
      anomalies: [
        { severity: 'critical', title: 'Severe Air Pollution — AQI 198', domain: 'Environment', icon: '🌫️', desc: 'AQI in "Very Unhealthy" range across 14 monitoring stations. Schools on yellow alert.' },
        { severity: 'critical', title: 'Yamuna Pollution Surge',         domain: 'Environment', icon: '🌊', desc: 'Dissolved oxygen level in Yamuna dropped to 0.3 mg/L near Okhla — near dead zone.' },
        { severity: 'warning',  title: 'Power Outages — East Delhi',     domain: 'Energy',      icon: '⚡', desc: 'Planned load shedding in 6 districts for 4h/day due to peak summer demand.' },
      ],
      insights: {
        transport: ['🔴 Ring Road and NH-44 operating at 74% congestion', '🟡 DTC bus fleet maintenance backlog creating 15% route gaps', '🟢 Delhi Metro Phase 4 reduced pressure on 3 key corridors'],
        health:    ['🔴 Heat-related illness surge — AIIMS ER at 91% capacity', '🔴 Vector-borne diseases up 41% post-monsoon', '🟢 Mohalla Clinic network expanded to 518 locations'],
        environment: ['🔴 AQI in "Very Unhealthy" range — worst in 3 months', '🔴 Yamuna chemical oxygen demand 8x above safe limit', '🟡 Stubble burning contributing 22% to current PM2.5 levels'],
      }
    },

    bangalore: {
      name: 'Bangalore',
      country: 'India',
      flag: '🇮🇳',
      emoji: '🌿',
      population: '13.2M',
      timezone: 'IST',
      keywords: ['bangalore', 'bengaluru', 'whitefield', 'electronic city'],
      lat: 12.972, lon: 77.593,
      tagline: 'Silicon Valley of India',
      accent: '#00c896',
      metrics: {
        cityScore: 76,
        transport:   { score: 62, congestion: 71, avgSpeed: 25, delays: 168 },
        safety:      { score: 79, incidents: 52, responseTime: 6.8, crimeRate: 312 },
        health:      { score: 78, occupancy: 73, erWait: 38, wellness: 76 },
        environment: { score: 68, aqi: 92, co2: 408, waterQuality: 88 },
        energy:      { score: 82, gridLoad: 69, renewable: 48, outages: 2 },
        education:   { score: 90, attendance: 94, learningScore: 84, programs: 248 },
      },
      anomalies: [
        { severity: 'warning',  title: 'Traffic Gridlock — ORR',   domain: 'Transport',   icon: '🚦', desc: 'Outer Ring Road near Marathahalli reporting 3h delays due to waterlogging.' },
        { severity: 'warning',  title: 'Lake Encroachment Alert',   domain: 'Environment', icon: '🌊', desc: 'Bellandur Lake froth formation detected — sewage overflow risk.' },
        { severity: 'info',     title: 'IT Corridor Peak Hours',    domain: 'Transport',   icon: '🚗', desc: 'Electronic City Flyover at 94% capacity during 9-11am startup rush.' },
      ],
      insights: {
        transport: ['🔴 ORR congestion up 28% due to Namma Metro Phase 3 construction', '🟡 BMTC bus GPS tracking gaps in 18% of fleet', '🟢 Cycle-sharing adoption up 44% in Indiranagar corridor'],
        health:    ['🟢 Apollo and Manipal hospitals maintaining occupancy at 73%', '🟡 Tech employee burnout stress index at all-time high', '🟢 Health-tech startup ecosystem largest in India'],
        environment: ['🟡 AQI at 92 — acceptable but vehicle emissions rising', '🔴 3 major lakes show toxic algae bloom', '🟢 BBMP green belt programme added 12,000 trees this quarter'],
      }
    },

    chennai: {
      name: 'Chennai',
      country: 'India',
      flag: '🇮🇳',
      emoji: '🌞',
      population: '10.9M',
      timezone: 'IST',
      keywords: ['chennai', 'madras', 'tambaram', 'ambattur'],
      lat: 13.083, lon: 80.270,
      tagline: 'Detroit of India',
      accent: '#ffb347',
      metrics: {
        cityScore: 73,
        transport:   { score: 67, congestion: 65, avgSpeed: 31, delays: 142 },
        safety:      { score: 82, incidents: 41, responseTime: 5.9, crimeRate: 278 },
        health:      { score: 74, occupancy: 76, erWait: 40, wellness: 74 },
        environment: { score: 61, aqi: 108, co2: 419, waterQuality: 79 },
        energy:      { score: 78, gridLoad: 74, renewable: 38, outages: 3 },
        education:   { score: 84, attendance: 91, learningScore: 79, programs: 218 },
      },
      anomalies: [
        { severity: 'warning',  title: 'Cyclone Preparedness Alert', domain: 'Environment', icon: '🌀', desc: 'Low-pressure system in Bay of Bengal. Coastal areas on amber alert.' },
        { severity: 'warning',  title: 'Water Scarcity — Zone 4',    domain: 'Environment', icon: '💧', desc: 'Poondi reservoir at 34% capacity. Zone 4 water supply reduced to alternate days.' },
        { severity: 'info',     title: 'MRTS Ridership Spike',       domain: 'Transport',   icon: '🚉', desc: 'Beach-Velachery MRTS line at 140% capacity due to Pongal holiday weekend.' },
      ],
      insights: {
        transport: ['🟢 Chennai Metro Phase 2 reducing Anna Salai congestion by 18%', '🟡 IT corridor buses insufficient during 6-9pm', '🔴 Kathipara junction still a chronic bottleneck'],
        health:    ['🟢 Apollo first in South India with AI-assisted diagnostics', '🟡 Dengue cases rising in North Chennai', '🟢 CMCHIS insurance coverage at 88% of eligible households'],
        environment: ['🔴 Cooum River biological oxygen demand critically high', '🟡 Coastal erosion affecting 12km of Marina Beach', '🟢 Solar adoption in residential zones up 52%'],
      }
    },

    hyderabad: {
      name: 'Hyderabad',
      country: 'India',
      flag: '🇮🇳',
      emoji: '🕌',
      population: '10.5M',
      timezone: 'IST',
      keywords: ['hyderabad', 'secunderabad', 'cyberabad', 'hitec city', 'gachibowli'],
      lat: 17.385, lon: 78.487,
      tagline: 'City of Pearls',
      accent: '#818cf8',
      metrics: {
        cityScore: 77,
        transport:   { score: 71, congestion: 62, avgSpeed: 33, delays: 128 },
        safety:      { score: 80, incidents: 46, responseTime: 6.2, crimeRate: 298 },
        health:      { score: 76, occupancy: 71, erWait: 36, wellness: 77 },
        environment: { score: 64, aqi: 98, co2: 412, waterQuality: 83 },
        energy:      { score: 80, gridLoad: 71, renewable: 42, outages: 2 },
        education:   { score: 86, attendance: 92, learningScore: 80, programs: 232 },
      },
      anomalies: [
        { severity: 'warning',  title: 'Musi River Flooding Risk',  domain: 'Environment', icon: '🌊', desc: 'Musi River level at 82% capacity after 3 days of heavy rainfall.' },
        { severity: 'info',     title: 'HITEC City Traffic Surge',  domain: 'Transport',   icon: '🚦', desc: 'Cyber Towers junction peak-hour delay up 18% due to new IT campus opening.' },
        { severity: 'info',     title: 'Power Grid Optimization',   domain: 'Energy',      icon: '⚡', desc: 'TSSPDCL rolling out smart meters — 8% demand reduction projected.' },
      ],
      insights: {
        transport: ['🟢 Hyderabad Metro among best-run in India — 92% on-time performance', '🟡 PVNR Expressway peak congestion needs additional lanes', '🟢 TSRTC EV bus rollout — 200 new buses this quarter'],
        health:    ['🟢 AIIMS Hyderabad reducing ER pressure at Osmania General', '🟡 Seasonal flu spike — 8 public health camps deployed', '🟢 Ayushman Bharat coverage at 86%'],
        environment: ['🟡 Hussain Sagar lake pollution index needs immediate action', '🟢 GHMC planted 5L trees under HaritaHaram', '🔴 Construction dust AQI contributor at 38%'],
      }
    },

    kolkata: {
      name: 'Kolkata',
      country: 'India',
      flag: '🇮🇳',
      emoji: '🎭',
      population: '14.8M',
      timezone: 'IST',
      keywords: ['kolkata', 'calcutta', 'howrah', 'salt lake', 'new town'],
      lat: 22.572, lon: 88.364,
      tagline: 'City of Joy',
      accent: '#00d4ff',
      metrics: {
        cityScore: 68,
        transport:   { score: 60, congestion: 68, avgSpeed: 26, delays: 178 },
        safety:      { score: 76, incidents: 58, responseTime: 7.2, crimeRate: 368 },
        health:      { score: 70, occupancy: 80, erWait: 48, wellness: 70 },
        environment: { score: 55, aqi: 128, co2: 424, waterQuality: 76 },
        energy:      { score: 69, gridLoad: 76, renewable: 24, outages: 6 },
        education:   { score: 82, attendance: 89, learningScore: 76, programs: 198 },
      },
      anomalies: [
        { severity: 'critical', title: 'Cyclone Tidal Surge — Sundarbans', domain: 'Environment', icon: '🌀', desc: 'Sundarbans coastal areas on red alert. 18,000 residents evacuated pre-emptively.' },
        { severity: 'warning',  title: 'Tram Network Disruption',         domain: 'Transport',   icon: '🚋', desc: 'Espalanade tram depot flooding disrupts 6 heritage tram routes.' },
        { severity: 'warning',  title: 'Ganga Water Level Rising',        domain: 'Environment', icon: '💧', desc: 'Hooghly River at 78% flood capacity. Riverside localities on watch.' },
      ],
      insights: {
        transport: ['🔴 Kolkata Metro Phase 3 construction creating surface disruption on EM Bypass', '🟡 Yellow Cab fleet aging — 42% of taxis fail emission norms', '🟢 Howrah-Sealdah suburban rail network among nation\'s best'],
        health:    ['🟡 SSKM hospital bed occupancy at 80%', '🔴 Post-flood vector disease risk elevated', '🟢 Calcutta Medical College added 150 ICU beds'],
        environment: ['🔴 Hooghly industrial effluent at critical levels', '🟡 Air quality worsening with pre-monsoon dust', '🟢 Eco Park bio-diversity corridor expansion approved'],
      }
    },

    pune: {
      name: 'Pune',
      country: 'India',
      flag: '🇮🇳',
      emoji: '🎓',
      population: '7.4M',
      timezone: 'IST',
      keywords: ['pune', 'pimpri', 'chinchwad', 'hinjewadi', 'kothrud'],
      lat: 18.520, lon: 73.856,
      tagline: 'Oxford of the East',
      accent: '#34d399',
      metrics: {
        cityScore: 78,
        transport:   { score: 65, congestion: 64, avgSpeed: 30, delays: 138 },
        safety:      { score: 80, incidents: 44, responseTime: 6.4, crimeRate: 288 },
        health:      { score: 79, occupancy: 70, erWait: 34, wellness: 80 },
        environment: { score: 71, aqi: 84, co2: 401, waterQuality: 89 },
        energy:      { score: 81, gridLoad: 68, renewable: 46, outages: 2 },
        education:   { score: 92, attendance: 95, learningScore: 86, programs: 264 },
      },
      anomalies: [
        { severity: 'warning',  title: 'Katraj Ghat Landslide Risk',  domain: 'Environment', icon: '⛰️', desc: 'Saturation levels in Katraj ghat area at 94%. Ghat road closed as precaution.' },
        { severity: 'info',     title: 'IT Hub Peak Congestion',      domain: 'Transport',   icon: '🚦', desc: 'Hinjewadi Phase 3 tech park opening adding 12,000 daily commuters to IT corridor.' },
        { severity: 'info',     title: 'Khadakwasla Dam 97% Full',    domain: 'Environment', icon: '💧', desc: 'Khadakwasla at 97% capacity — downstream flood release protocol activated.' },
      ],
      insights: {
        transport: ['🟡 Hinjewadi corridor at breaking point — Metro Phase 1 needed urgently', '🟢 PMC bicycle sharing programme — 8,000 daily rides', '🔴 Katraj tunnel closing after 10pm due to safety concerns'],
        health:    ['🟢 Ruby Hall and Jehangir hospitals AI diagnostic pilots showing 94% accuracy', '🟢 Wellness index at 80 — highest among Tier-1 cities', '🟡 Mental health services capacity below demand'],
        environment: ['🟢 Pune AQI at 84 — best among major Indian cities this season', '🟢 Mutha river rejuvenation project Phase 1 complete', '🟡 Construction dust spikes on weekdays near Wakad'],
      }
    },

    ahmedabad: {
      name: 'Ahmedabad',
      country: 'India',
      flag: '🇮🇳',
      emoji: '🏭',
      population: '8.6M',
      timezone: 'IST',
      keywords: ['ahmedabad', 'amdavad', 'gandhinagar', 'surat', 'vadodara'],
      lat: 23.023, lon: 72.572,
      tagline: 'Manchester of India',
      accent: '#f97316',
      metrics: {
        cityScore: 74,
        transport:   { score: 70, congestion: 58, avgSpeed: 35, delays: 118 },
        safety:      { score: 78, incidents: 48, responseTime: 6.6, crimeRate: 302 },
        health:      { score: 72, occupancy: 74, erWait: 42, wellness: 72 },
        environment: { score: 59, aqi: 118, co2: 422, waterQuality: 80 },
        energy:      { score: 83, gridLoad: 66, renewable: 52, outages: 2 },
        education:   { score: 80, attendance: 88, learningScore: 76, programs: 208 },
      },
      anomalies: [
        { severity: 'warning',  title: 'Heat Wave — 44°C Forecast',   domain: 'Environment', icon: '🌡️', desc: 'IMD predicts 44°C for next 3 days. Heat action plan activated across 6 zones.' },
        { severity: 'info',     title: 'Sabarmati Riverfront Event',  domain: 'Transport',   icon: '🚦', desc: 'Navratri gathering (4L attendees) causing traffic diversion on Ashram Road.' },
        { severity: 'info',     title: 'GIFT City Power Expansion',   domain: 'Energy',      icon: '⚡', desc: 'GIFT City new 100MW solar grid commissioned. Renewable share rising to 52%.' },
      ],
      insights: {
        transport: ['🟢 BRTS Gold Line — 95% on-time performance, best in India', '🟡 SG Highway peak hour delays need signal timing update', '🟢 Ahmedabad Metro Phase 2 on track for 2026'],
        health:    ['🟡 Heat-related illness cases up 34% in June', '🟢 Civil Hospital newly equipped 200-bed trauma centre', '🟢 AMC mobile health vans covering 180 wards'],
        environment: ['🔴 Industrial belt AQI at 118 — textiles & chemicals contributing', '🟢 Sabarmati riverfront air quality improved 22%', '🟢 Solar rooftop policy — 52% renewable — national leader'],
      }
    },

    // International cities
    london: {
      name: 'London',
      country: 'UK',
      flag: '🇬🇧',
      emoji: '🎡',
      population: '9.0M',
      timezone: 'GMT',
      keywords: ['london', 'westminster', 'hackney', 'lambeth', 'city of london'],
      lat: 51.507, lon: -0.127,
      tagline: 'Global City',
      accent: '#6c63ff',
      metrics: {
        cityScore: 82,
        transport:   { score: 78, congestion: 68, avgSpeed: 15, delays: 94 },
        safety:      { score: 80, incidents: 38, responseTime: 5.2, crimeRate: 98 },
        health:      { score: 84, occupancy: 76, erWait: 52, wellness: 84 },
        environment: { score: 71, aqi: 62, co2: 388, waterQuality: 96 },
        energy:      { score: 79, gridLoad: 68, renewable: 44, outages: 1 },
        education:   { score: 88, attendance: 92, learningScore: 82, programs: 310 },
      },
      anomalies: [
        { severity: 'warning',  title: 'Tube Strike — Central Line',  domain: 'Transport',   icon: '🚇', desc: 'Central Line industrial action causing 2h+ delays. TfL advising alternatives.' },
        { severity: 'info',     title: 'Thames Flood Warning',        domain: 'Environment', icon: '🌊', desc: 'Thames Barrier deployed — tidal surge forecast. Riverside properties on watch.' },
        { severity: 'info',     title: 'NHS Winter Pressure',         domain: 'Healthcare',  icon: '🏥', desc: 'A&E wait times averaging 5.2h at 6 major London hospitals.' },
      ],
      insights: {
        transport: ['🟡 Central Line strike adding 40 min to average Zone 1-3 journey', '🟢 Cycleway expansion reduced cycling fatalities 28%', '🔴 Congestion Charge Zone extension causing displacement'],
        health:    ['🟡 NHS A&E waits highest since 2018', '🟢 NHS App digital triage reducing GP walk-ins 22%', '🔴 Mental health referral backlog: 1.4M waiting'],
        environment: ['🟢 London AQI at 62 — improving year-on-year', '🟢 ULEZ expansion cut NOx by 44%', '🟡 Thames biodiversity stressed by surface run-off'],
      }
    },

    // Default (if unknown)
    default: {
      name: 'Your City',
      country: '',
      flag: '🌍',
      emoji: '🏙️',
      population: 'N/A',
      timezone: 'Local',
      keywords: [],
      lat: 0, lon: 0,
      tagline: 'Smart City',
      accent: '#6c63ff',
      metrics: {
        cityScore: 74,
        transport:   { score: 68, congestion: 62, avgSpeed: 34, delays: 127 },
        safety:      { score: 81, incidents: 43, responseTime: 6.2, crimeRate: 284 },
        health:      { score: 72, occupancy: 78, erWait: 42, wellness: 72 },
        environment: { score: 63, aqi: 87, co2: 418, waterQuality: 91 },
        energy:      { score: 79, gridLoad: 72, renewable: 41, outages: 3 },
        education:   { score: 85, attendance: 91, learningScore: 77, programs: 184 },
      },
      anomalies: [],
      insights: {
        transport: ['📊 Transport data synced with local feeds', '🟡 Monitor peak-hour congestion patterns', '🟢 Public transit utilization at target'],
        health:    ['📊 Health metrics loaded for your area', '🟡 Seasonal health trends being analyzed', '🟢 Wellness programmes active'],
        environment: ['📊 Environmental monitoring active', '🟡 Air quality index within acceptable range', '🟢 Water quality meets safety standards'],
      }
    }
  };

  const ALL_CITIES = Object.keys(CITY_PROFILES).filter(k => k !== 'default');

  let _currentCity = null;
  let _onChangeCb = null;

  // ── Detect city from coordinates (Nominatim) ─────────────────
  async function detectFromCoords(lat, lon) {
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`;
      const res  = await fetch(url, { headers: { 'Accept-Language': 'en' } });
      const data = await res.json();

      const city = (
        data.address?.city ||
        data.address?.town ||
        data.address?.village ||
        data.address?.county ||
        data.address?.state ||
        'Unknown'
      ).toLowerCase();

      const state   = (data.address?.state || '').toLowerCase();
      const country = (data.address?.country || '').toLowerCase();

      return matchCityProfile(city, state, country, lat, lon);
    } catch (e) {
      console.warn('PulseIQ: Geocoding failed, using default', e);
      return buildCityData('default', lat, lon);
    }
  }

  // ── Match detected location to a profile ────────────────────
  function matchCityProfile(city, state, country, lat, lon) {
    for (const [key, profile] of Object.entries(CITY_PROFILES)) {
      if (key === 'default') continue;
      if (profile.keywords.some(kw => city.includes(kw) || state.includes(kw))) {
        return buildCityData(key, lat, lon);
      }
    }
    // Fallback — build default with detected name
    const defaultProfile = { ...CITY_PROFILES.default };
    defaultProfile.name = city.charAt(0).toUpperCase() + city.slice(1) || 'Your City';
    return buildCityData('default', lat, lon, defaultProfile);
  }

  // ── Build full city dataset from profile ─────────────────────
  function buildCityData(profileKey, lat, lon, overrideProfile) {
    const profile = overrideProfile || CITY_PROFILES[profileKey] || CITY_PROFILES.default;
    const m = profile.metrics;

    function rand(base, noise) {
      return parseFloat((base + (Math.random() - 0.5) * noise).toFixed(1));
    }

    function genSeries(base, days, noise, trend = 0) {
      const arr = [];
      let v = base;
      for (let i = 0; i < days; i++) {
        v += (Math.random() - 0.48) * noise + trend;
        v = Math.max(base * 0.4, Math.min(base * 1.8, v));
        arr.push(parseFloat(v.toFixed(1)));
      }
      return arr;
    }

    function forecastGen(base, days, trend, noise) {
      const f = [], u = [], l = [];
      let v = base;
      for (let i = 0; i < days; i++) {
        v += trend + (Math.random() - 0.5) * noise;
        v = Math.max(0, v);
        const conf = noise * 0.8 * (1 + i * 0.02);
        f.push(parseFloat(v.toFixed(1)));
        u.push(parseFloat((v + conf).toFixed(1)));
        l.push(parseFloat((v - conf).toFixed(1)));
      }
      return { forecast: f, upper: u, lower: l };
    }

    function last30DayLabels() {
      const days = [];
      for (let i = 29; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        days.push(d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
      }
      return days;
    }

    const LABELS_30 = last30DayLabels();

    return {
      profile,
      profileKey,
      coordinates: { lat, lon },
      cityHealth: {
        overall: m.cityScore,
        domains: {
          transport:   { score: m.transport.score,   trend: rand(1.5, 3) },
          safety:      { score: m.safety.score,      trend: rand(0.8, 2) },
          health:      { score: m.health.score,      trend: rand(-0.5, 2) },
          environment: { score: m.environment.score, trend: rand(-1.5, 3) },
          energy:      { score: m.energy.score,      trend: rand(2, 2) },
          education:   { score: m.education.score,   trend: rand(1.8, 2) },
        }
      },
      domains: {
        transport: {
          name: 'Urban Mobility', emoji: '🚦', color: '#00d4ff',
          gradient: ['rgba(0,212,255,0.3)', 'rgba(0,212,255,0)'],
          kpis: [
            { label: 'Avg Speed (km/h)',   value: m.transport.avgSpeed,  unit: 'km/h',   change: rand(-3, 4),  trend: 'down' },
            { label: 'Transit Delays',     value: m.transport.delays,    unit: 'today',  change: rand(8, 10),  trend: 'up'   },
            { label: 'Congestion Index',   value: m.transport.congestion,unit: '%',      change: rand(4, 6),   trend: 'down' },
            { label: 'Active Routes',      value: rand(200, 60),         unit: 'routes', change: 0,            trend: 'flat' },
            { label: 'Incident Reports',   value: rand(15, 8),           unit: 'today',  change: rand(-2, 4),  trend: 'up'   },
          ],
          timeSeriesLabels: LABELS_30,
          series: {
            congestion: genSeries(m.transport.congestion, 30, 8,  0.1),
            avgSpeed:   genSeries(m.transport.avgSpeed,   30, 4, -0.05),
            incidents:  genSeries(18, 30, 5, 0),
          },
          pieLabels: ['Bus', 'Metro', 'Bike', 'Private', 'Walk'],
          pieData:   [28, 22, 12, 30, 8],
          insights: profile.insights?.transport || [
            '📊 Transport data updated for ' + profile.name,
            '🟡 Peak hour congestion under monitoring',
            '🟢 Public transit routes active',
          ]
        },
        safety: {
          name: 'Public Safety', emoji: '🛡️', color: '#ff6b6b',
          gradient: ['rgba(255,107,107,0.3)', 'rgba(255,107,107,0)'],
          kpis: [
            { label: 'Incidents Today',     value: m.safety.incidents,    unit: 'cases', change: rand(-5, 8), trend: 'up' },
            { label: 'Avg Response Time',   value: m.safety.responseTime, unit: 'min',   change: rand(-0.5,1),trend: 'up' },
            { label: 'Crime Rate (monthly)',value: m.safety.crimeRate,    unit: 'cases', change: rand(-20,30),trend: 'up' },
            { label: 'CCTV Coverage',       value: rand(82, 10),          unit: '%',     change: rand(1, 3),  trend: 'up' },
            { label: 'Patrol Units Active', value: rand(55, 20),          unit: 'units', change: rand(2, 5),  trend: 'up' },
          ],
          timeSeriesLabels: LABELS_30,
          series: {
            incidents:    genSeries(m.safety.incidents, 30, 12, -0.2),
            responseTime: genSeries(m.safety.responseTime, 30, 1, 0),
            crimeIndex:   genSeries(55, 30, 8, -0.1),
          },
          pieLabels: ['Theft', 'Vandalism', 'Assault', 'Traffic', 'Other'],
          pieData:   [35, 22, 15, 18, 10],
          insights: profile.insights?.safety || [
            '🟢 Safety index improving month-on-month',
            '🟡 Response time under optimization',
            '🔵 Smart surveillance expansion ongoing',
          ]
        },
        health: {
          name: 'Healthcare', emoji: '🏥', color: '#00c896',
          gradient: ['rgba(0,200,150,0.3)', 'rgba(0,200,150,0)'],
          kpis: [
            { label: 'Hospital Occupancy',value: m.health.occupancy,  unit: '%',      change: rand(2, 5),  trend: 'down' },
            { label: 'ER Wait Time',      value: m.health.erWait,    unit: 'min',    change: rand(4, 10), trend: 'down' },
            { label: 'Wellness Score',    value: m.health.wellness,  unit: '/100',   change: rand(-1, 3), trend: 'flat' },
            { label: 'Active Clinics',    value: rand(30, 10),       unit: 'clinics',change: 0,           trend: 'flat' },
            { label: 'Vaccination Rate',  value: rand(82, 8),        unit: '%',      change: rand(1, 3),  trend: 'up'   },
          ],
          timeSeriesLabels: LABELS_30,
          series: {
            occupancy:  genSeries(m.health.occupancy, 30, 5,  0.1),
            erWait:     genSeries(m.health.erWait,    30, 8,  0.2),
            admissions: genSeries(120, 30, 25, 0),
          },
          pieLabels: ['Cardiology', 'Respiratory', 'Emergency', 'Mental Health', 'Pediatric'],
          pieData:   [25, 20, 30, 15, 10],
          insights: profile.insights?.health || [
            '📊 Health metrics loaded for ' + profile.name,
            '🟡 Monitor hospital occupancy trends',
            '🟢 Vaccination programme on track',
          ]
        },
        environment: {
          name: 'Environment', emoji: '🌿', color: '#34d399',
          gradient: ['rgba(52,211,153,0.3)', 'rgba(52,211,153,0)'],
          kpis: [
            { label: 'Air Quality Index',value: m.environment.aqi,         unit: 'AQI',change: rand(2, 8),   trend: 'down' },
            { label: 'CO₂ Level',        value: m.environment.co2,         unit: 'ppm',change: rand(1, 4),   trend: 'down' },
            { label: 'Water Quality',    value: m.environment.waterQuality, unit: '%',  change: rand(0, 2),   trend: 'up'   },
            { label: 'Green Cover',      value: rand(30, 12),               unit: '%',  change: rand(-1, 1),  trend: 'down' },
            { label: 'Noise Level',      value: rand(60, 10),               unit: 'dB', change: rand(1, 4),   trend: 'down' },
          ],
          timeSeriesLabels: LABELS_30,
          series: {
            aqi:         genSeries(m.environment.aqi, 30, 15, 0.2),
            co2:         genSeries(m.environment.co2, 30, 8,  0.05),
            temperature: genSeries(28, 30, 3, 0.1),
          },
          pieLabels: ['Industrial', 'Transport', 'Residential', 'Agriculture', 'Other'],
          pieData:   [38, 32, 16, 10, 4],
          insights: profile.insights?.environment || [
            '📊 Environmental monitoring active for ' + profile.name,
            '🟡 Air quality index tracked daily',
            '🟢 Water treatment systems operational',
          ]
        },
        energy: {
          name: 'Energy & Utilities', emoji: '⚡', color: '#ffb347',
          gradient: ['rgba(255,179,71,0.3)', 'rgba(255,179,71,0)'],
          kpis: [
            { label: 'Grid Load',        value: m.energy.gridLoad,  unit: '%',    change: rand(-2, 5),  trend: 'up'   },
            { label: 'Renewable Share',  value: m.energy.renewable, unit: '%',    change: rand(2, 5),   trend: 'up'   },
            { label: 'Outages Today',    value: m.energy.outages,   unit: 'zones',change: rand(-1, 2),  trend: 'up'   },
            { label: 'Peak Demand (MW)', value: rand(2400, 600),    unit: 'MW',   change: rand(-80, 100),trend: 'up'  },
            { label: 'Efficiency Score', value: rand(74, 10),       unit: '/100', change: rand(2, 5),   trend: 'up'   },
          ],
          timeSeriesLabels: LABELS_30,
          series: {
            gridLoad:    genSeries(m.energy.gridLoad,  30, 8,  -0.1),
            renewable:   genSeries(m.energy.renewable, 30, 4,  +0.15),
            consumption: genSeries(2400, 30, 200, 0),
          },
          pieLabels: ['Solar', 'Wind', 'Hydro', 'Natural Gas', 'Coal'],
          pieData:   [22, 19, 12, 31, 16],
          insights: profile.insights?.energy || [
            '🟢 Renewable energy share growing',
            '🟡 Grid load optimization in progress',
            '🟢 Smart meter rollout expanding',
          ]
        },
        education: {
          name: 'Education', emoji: '🎓', color: '#818cf8',
          gradient: ['rgba(129,140,248,0.3)', 'rgba(129,140,248,0)'],
          kpis: [
            { label: 'Attendance Rate',   value: m.education.attendance,    unit: '%',    change: rand(1, 3),  trend: 'up' },
            { label: 'Learning Score',    value: m.education.learningScore, unit: '/100', change: rand(1, 4),  trend: 'up' },
            { label: 'Active Programs',   value: m.education.programs,      unit: 'progs',change: rand(5, 15), trend: 'up' },
            { label: 'Digital Access',    value: rand(82, 10),              unit: '%',    change: rand(2, 5),  trend: 'up' },
            { label: 'Teacher Ratio',     value: rand(20, 6),               unit: 'stu/t',change: rand(-1, 2), trend: 'up' },
          ],
          timeSeriesLabels: LABELS_30,
          series: {
            attendance:  genSeries(m.education.attendance, 30, 3, 0),
            performance: genSeries(m.education.learningScore, 30, 4, 0.1),
            enrollment:  genSeries(15000, 30, 500, 0),
          },
          pieLabels: ['Primary', 'Secondary', 'Vocational', 'Higher Ed', 'Adult Edu'],
          pieData:   [35, 30, 15, 14, 6],
          insights: profile.insights?.education || [
            '🟢 Education metrics solid for ' + profile.name,
            '🟡 Digital learning adoption growing',
            '🟢 School programmes expanding',
          ]
        },
      },
      anomalies: buildAnomalies(profile, m),
      recommendations: buildRecommendations(profile, m),
      activityChart: {
        labels: LABELS_30,
        datasets: [
          { label: 'Transport',   data: genSeries(m.transport.score,   30, 10, 0), color: '#00d4ff' },
          { label: 'Safety',      data: genSeries(m.safety.score,      30, 6,  0), color: '#ff6b6b' },
          { label: 'Environment', data: genSeries(m.environment.score, 30, 12, 0), color: '#34d399' },
        ]
      },
      forecasts: {
        transport: {
          title: 'Congestion Index Forecast',
          emoji: '🚦', color: '#00d4ff', unit: '%', direction: 'up',
          narrative30: `Congestion in ${profile.name} expected to rise ~8% driven by seasonal patterns and infrastructure upgrades underway. Recommend bus capacity boost on key corridors.`,
          narrative60: `If current trends persist, peak-hour congestion could reach ${m.transport.congestion + 8}% by Day 60. New transit additions may partially offset this.`,
          narrative90: `Long-term model suggests improvement if alternate mobility programs expand. Without intervention, congestion could peak at ${m.transport.congestion + 12}%.`,
          data30: forecastGen(m.transport.congestion, 30, 0.2, 6),
          data60: forecastGen(m.transport.congestion, 60, 0.15, 6),
          data90: forecastGen(m.transport.congestion, 90, 0.1, 6),
        },
        health: {
          title: 'Hospital Occupancy Forecast',
          emoji: '🏥', color: '#00c896', unit: '%', direction: 'up',
          narrative30: `${profile.name} hospital occupancy trending toward ${m.health.occupancy + 6}% within 30 days. Seasonal patterns and rising ER demand are key drivers.`,
          narrative60: `Without intervention, 60-day forecast shows occupancy in the critical 85–90% zone. Community clinic diversion recommended.`,
          narrative90: `AI models suggest occupancy stabilizes after peak season (~Day 50). 2 additional day-care clinics would prevent critical threshold breaches.`,
          data30: forecastGen(m.health.occupancy, 30, 0.18, 4),
          data60: forecastGen(m.health.occupancy, 60, 0.12, 4),
          data90: forecastGen(m.health.occupancy, 90, 0.05, 4),
        },
        environment: {
          title: 'Air Quality Index Forecast',
          emoji: '🌿', color: '#34d399', unit: 'AQI', direction: 'up',
          narrative30: `${profile.name} AQI projected to ${m.environment.aqi > 100 ? 'worsen further' : 'remain in moderate range'} over next 30 days. Seasonal factors and industrial activity are key variables.`,
          narrative60: `60-day forecast suggests ${m.environment.aqi > 100 ? 'gradual improvement with emission controls' : 'stable conditions if current measures continue'}.`,
          narrative90: `Long-term outlook: AQI should improve by ~${Math.round(m.environment.aqi * 0.1)} points by Day 75 with sustained monitoring and emission reduction programs.`,
          data30: forecastGen(m.environment.aqi, 30, 0.3, 10),
          data60: forecastGen(m.environment.aqi, 60, 0.1, 10),
          data90: forecastGen(m.environment.aqi, 90, -0.2, 10),
        },
        energy: {
          title: 'Grid Load Forecast',
          emoji: '⚡', color: '#ffb347', unit: '%', direction: 'neutral',
          narrative30: `${profile.name}'s grid load expected to remain manageable. Renewable share projected to reach ${m.energy.renewable + 3}% with new installations coming online.`,
          narrative60: `Energy efficiency programs should bring load down 3-4% by Day 60. New demand response contracts will help smooth peak demand.`,
          narrative90: `90-day outlook positive — renewable capacity additions scheduled will enable significant carbon reduction milestones.`,
          data30: forecastGen(m.energy.gridLoad, 30, -0.05, 5),
          data60: forecastGen(m.energy.gridLoad, 60, -0.08, 5),
          data90: forecastGen(m.energy.gridLoad, 90, -0.1, 5),
        },
      },
      simulatorScenarios: {
        transport: {
          label: 'Urban Mobility',
          sliders: [
            { id: 'buses',    label: 'Additional Buses',      min: 0, max: 100, step: 5,  default: 20, unit: 'buses',   hint: 'Add buses to high-demand corridors' },
            { id: 'bikelane', label: 'New Bike Lanes (km)',   min: 0, max: 50,  step: 2,  default: 10, unit: 'km',      hint: 'Dedicated cycling infrastructure' },
            { id: 'signals',  label: 'Smart Signals (%)',     min: 0, max: 100, step: 10, default: 30, unit: '%',       hint: 'AI-controlled traffic signal coverage' },
            { id: 'carfree',  label: 'Car-Free Zones',        min: 0, max: 10,  step: 1,  default: 2,  unit: 'zones',   hint: 'Pedestrianized city centre zones' },
          ],
          impacts: (vals) => ({
            congestionChange:  -(vals.buses * 0.15 + vals.bikelane * 0.2 + vals.signals * 0.12 + vals.carfree * 1.5),
            speedChange:       +(vals.buses * 0.05 + vals.signals * 0.08),
            emissionReduction: +(vals.buses * 0.3 + vals.bikelane * 0.4 + vals.carfree * 2),
            costEstimate:      (vals.buses * 2.5 + vals.bikelane * 1.8 + vals.signals * 0.5 + vals.carfree * 0.8).toFixed(1),
            citizenSatisfaction: Math.min(95, m.transport.score + vals.buses * 0.1 + vals.bikelane * 0.3 + vals.signals * 0.15 + vals.carfree * 1.5),
          })
        },
        environment: {
          label: 'Environment',
          sliders: [
            { id: 'trees',    label: 'Trees Planted (000s)',  min: 0, max: 50,  step: 1,  default: 5,  unit: 'k trees', hint: 'Urban reforestation to absorb CO₂' },
            { id: 'solar',    label: 'Solar Panels (MW)',     min: 0, max: 200, step: 10, default: 50, unit: 'MW',      hint: 'Rooftop and grid solar capacity' },
            { id: 'emission', label: 'Emission Limit (% cut)',min: 0, max: 40,  step: 2,  default: 10, unit: '%',       hint: 'Industrial emission cap reduction' },
            { id: 'waste',    label: 'Recycling Target (%)',  min: 0, max: 80,  step: 5,  default: 40, unit: '%',       hint: 'Municipal solid waste recycling rate' },
          ],
          impacts: (vals) => ({
            aqiImprovement:    +(vals.trees * 0.4 + vals.solar * 0.05 + vals.emission * 0.8),
            co2Reduction:      +(vals.trees * 0.6 + vals.solar * 0.3 + vals.emission * 0.5),
            greenCoverChange:  +(vals.trees * 0.12),
            costEstimate:      (vals.trees * 0.8 + vals.solar * 1.2 + vals.emission * 0.3 + vals.waste * 0.15).toFixed(1),
            citizenSatisfaction: Math.min(98, m.environment.score + vals.trees * 0.3 + vals.solar * 0.05 + vals.emission * 0.4),
          })
        },
        energy: {
          label: 'Energy & Utilities',
          sliders: [
            { id: 'solar2',   label: 'Solar Capacity (MW)',   min: 0, max: 300, step: 10, default: 80,  unit: 'MW',   hint: 'Additional solar generation' },
            { id: 'wind',     label: 'Wind Capacity (MW)',    min: 0, max: 200, step: 10, default: 60,  unit: 'MW',   hint: 'Wind turbine installation' },
            { id: 'storage',  label: 'Battery Storage (MWh)', min: 0, max: 500, step: 20, default: 100, unit: 'MWh',  hint: 'Grid-scale battery storage' },
            { id: 'efficiency',label: 'Efficiency Program (%)',min: 0, max: 30, step: 2,  default: 8,   unit: '%',    hint: 'Building retrofitting & smart meters' },
          ],
          impacts: (vals) => ({
            renewableShare:    Math.min(99, m.energy.renewable + vals.solar2 * 0.05 + vals.wind * 0.04 + vals.efficiency * 0.2),
            peakDemandCut:     +(vals.storage * 0.1 + vals.efficiency * 15),
            emissionCut:       +(vals.solar2 * 0.2 + vals.wind * 0.2 + vals.efficiency * 0.5),
            costEstimate:      (vals.solar2 * 1.5 + vals.wind * 2.0 + vals.storage * 0.8 + vals.efficiency * 0.4).toFixed(1),
            citizenSatisfaction: Math.min(96, m.energy.score + vals.solar2 * 0.03 + vals.wind * 0.04 + vals.efficiency * 0.5),
          })
        },
      },
      notifications: buildNotifications(profile),
      chatContext: {
        currentDate: new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
        city: profile.name,
        population: profile.population,
        dataRefresh: 'Every 15 minutes',
        activeAlerts: 5,
        criticalAlerts: 2,
      },
      labels: {
        days30: LABELS_30,
      },
      utils: { rand, genTimeSeries: genSeries, forecastLabels: CityData?.utils?.forecastLabels },
    };
  }

  function buildAnomalies(profile, m) {
    const base = profile.anomalies || [];
    const fallback = [
      { id: 'ANO-001', severity: 'warning',  domain: 'Environment', icon: '🌫️',
        title: `Air Quality Alert — ${profile.name}`,
        desc: `AQI at ${m.environment.aqi} — monitoring stations flagging elevated particulate levels.`,
        rootCause: 'Combination of vehicle emissions, construction dust, and low wind conditions causing accumulation.',
        action: 'Issue advisory. Increase green vehicle usage. Monitor industrial activity.',
        time: '2h ago', domain_tag: 'environment', magnitude: m.environment.aqi, resolved: false },
      { id: 'ANO-002', severity: 'info',     domain: 'Healthcare', icon: '🏥',
        title: `ER Pressure — Major Hospitals`,
        desc: `Hospital occupancy at ${m.health.occupancy}% with ER wait times elevated at ${m.health.erWait} min.`,
        rootCause: 'Seasonal illness surge combined with limited after-hours GP services redirecting patients to ER.',
        action: 'Extend GP hours, promote telemedicine, activate secondary triage.',
        time: '1h ago', domain_tag: 'health', magnitude: m.health.occupancy, resolved: false },
      { id: 'ANO-003', severity: 'info',     domain: 'Transport',  icon: '🚦',
        title: `Peak Congestion — Key Corridors`,
        desc: `Congestion index at ${m.transport.congestion}% on major corridors during peak hours.`,
        rootCause: 'School reopening and construction activity on 3 major roads reducing capacity by 20%.',
        action: 'Deploy traffic officers. Promote carpooling. Coordinate with school authorities on stagger timing.',
        time: '3h ago', domain_tag: 'transport', magnitude: m.transport.congestion, resolved: false },
    ];

    return [
      ...base.map((a, i) => ({
        id: `ANO-L${i + 1}`,
        severity: a.severity,
        domain: a.domain,
        icon: a.icon,
        title: a.title,
        desc: a.desc,
        rootCause: `Based on historical patterns and real-time sensor data for ${profile.name}: ${a.desc}`,
        action: `Review with ${profile.name} city operations team. Escalate if unresolved within 2 hours.`,
        time: `${Math.floor(Math.random() * 5) + 1}h ago`,
        domain_tag: a.domain.toLowerCase(),
        magnitude: Math.floor(Math.random() * 50 + 30),
        resolved: false,
      })),
      ...fallback,
    ];
  }

  function buildRecommendations(profile, m) {
    return [
      { text: `Expand public transit capacity in ${profile.name}'s most congested corridors by 15% to reduce peak-hour gridlock`, impact: 'High', domain: 'transport' },
      { text: `Launch targeted air quality improvement program in high-AQI zones of ${profile.name} — target ${Math.round(m.environment.aqi * 0.8)} AQI by next quarter`, impact: m.environment.aqi > 100 ? 'Critical' : 'Medium', domain: 'environment' },
      { text: `Increase renewable energy share by 8% through rooftop solar incentives for commercial buildings in ${profile.name}`, impact: 'Medium', domain: 'energy' },
      { text: `Deploy 12 mobile health clinics to underserved areas of ${profile.name} to reduce ER overcrowding by 15%`, impact: 'High', domain: 'health' },
      { text: `Launch ${profile.name} Smart Education Initiative — digital labs in 50 schools to close learning gap`, impact: 'Medium', domain: 'education' },
    ];
  }

  function buildNotifications(profile) {
    return [
      { title: `📡 ${profile.name} Data Loaded`, text: `City intelligence for ${profile.name} is now live and updating every 15 minutes.`, time: 'Just now' },
      { title: `🌆 Location Detected`, text: `PulseIQ is now showing analytics for ${profile.name}, ${profile.country || profile.flag}.`, time: 'Just now' },
      { title: `⚠️ Active Alerts`, text: `${profile.anomalies?.length || 3} anomalies detected in ${profile.name}. Check the Alert Center.`, time: '1 min ago' },
      { title: `📊 AI Models Ready`, text: `Prediction models calibrated for ${profile.name} historical data.`, time: '2 min ago' },
      { title: `✅ System`, text: 'Daily AI model refresh completed successfully.', time: '2h ago' },
    ];
  }

  // ── Public API ────────────────────────────────────────────────

  function getCurrentCity() { return _currentCity; }

  function setCity(profileKey) {
    const profile = CITY_PROFILES[profileKey] || CITY_PROFILES.default;
    _currentCity = buildCityData(profileKey, profile.lat, profile.lon);
    applyToGlobal(_currentCity);
    if (_onChangeCb) _onChangeCb(_currentCity);
    return _currentCity;
  }

  function applyToGlobal(cityData) {
    // Patch global CityData so all modules use the new city
    Object.assign(window.CityData, {
      cityHealth:     cityData.cityHealth,
      domains:        cityData.domains,
      anomalies:      cityData.anomalies,
      recommendations:cityData.recommendations,
      activityChart:  cityData.activityChart,
      forecasts:      cityData.forecasts,
      notifications:  cityData.notifications,
      chatContext:    cityData.chatContext,
    });
  }

  function onChange(cb) { _onChangeCb = cb; }

  async function detectAndSet() {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve(setCity('default'));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const { latitude: lat, longitude: lon } = pos.coords;
          const cityData = await detectFromCoords(lat, lon);
          _currentCity = cityData;
          applyToGlobal(cityData);
          if (_onChangeCb) _onChangeCb(cityData);
          resolve(cityData);
        },
        (err) => {
          console.warn('PulseIQ: Geolocation denied or failed:', err.message);
          resolve(setCity('default'));
        },
        { timeout: 6000, maximumAge: 300000 }
      );
    });
  }

  return {
    CITY_PROFILES,
    ALL_CITIES,
    detectAndSet,
    setCity,
    getCurrentCity,
    onChange,
  };
})();
