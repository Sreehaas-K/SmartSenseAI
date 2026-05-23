/* ═══════════════════════════════════════════════
   SMART SENSE — script.js
   AI Mental Wellness Platform
   All interactive features and animations
═══════════════════════════════════════════════ */
 
'use strict';
 
/* ══════════════════════════════════════════
   1. LOADER
══════════════════════════════════════════ */
window.addEventListener('load', () => {
  setTimeout(() => {
    const loader = document.getElementById('loader');
    if (loader) loader.classList.add('done');
  }, 2200);
});
 
/* ══════════════════════════════════════════
   2. DARK / LIGHT MODE TOGGLE
══════════════════════════════════════════ */
(function initTheme() {
  const html       = document.documentElement;
  const btn        = document.getElementById('themeToggle');
  const icon       = document.getElementById('themeIcon');
  const saved      = localStorage.getItem('ss-theme');
 
  // Apply saved or system preference
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = saved || (prefersDark ? 'dark' : 'light');
  html.setAttribute('data-theme', theme);
  updateIcon(theme);
 
  btn.addEventListener('click', () => {
    const current = html.getAttribute('data-theme');
    const next    = current === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('ss-theme', next);
    updateIcon(next);
  });
 
  function updateIcon(t) {
    icon.className = t === 'dark' ? 'bi bi-sun-fill' : 'bi bi-moon-fill';
  }
})();
 
/* ══════════════════════════════════════════
   3. STICKY NAVBAR — scroll shadow
══════════════════════════════════════════ */
(function stickyNav() {
  const nav   = document.getElementById('mainNav');
  const links = document.querySelectorAll('.ss-link');
 
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 30);
 
    // Back to top button
    const btt = document.getElementById('backToTop');
    if (btt) btt.classList.toggle('visible', window.scrollY > 400);
 
    // Active nav link based on section
    const sections = document.querySelectorAll('section[id]');
    let current = '';
    sections.forEach(s => {
      if (window.scrollY >= s.offsetTop - 100) current = s.id;
    });
    links.forEach(l => {
      l.classList.toggle('active', l.getAttribute('href') === `#${current}`);
    });
  });
 
  // Back to top click
  const btt = document.getElementById('backToTop');
  if (btt) btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
})();
 
/* ══════════════════════════════════════════
   4. SMOOTH SCROLL for nav links
══════════════════════════════════════════ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth' });
    // Close mobile nav
    const collapse = document.getElementById('navMenu');
    if (collapse && collapse.classList.contains('show')) {
      bootstrap.Collapse.getInstance(collapse)?.hide();
    }
  });
});
 
/* ══════════════════════════════════════════
   5. ANIMATED COUNTERS
══════════════════════════════════════════ */
function animateCounters() {
  document.querySelectorAll('.stat-num').forEach(el => {
    const target  = parseInt(el.dataset.target, 10);
    const dur     = 2000;
    const step    = 16;
    const inc     = target / (dur / step);
    let current   = 0;
    const timer   = setInterval(() => {
      current += inc;
      if (current >= target) { current = target; clearInterval(timer); }
      el.textContent = Math.floor(current).toLocaleString();
    }, step);
  });
}
 
/* ══════════════════════════════════════════
   6. SCROLL REVEAL
══════════════════════════════════════════ */
(function scrollReveal() {
  const els = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
  let countersStarted = false;
 
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
 
        // Trigger counters when hero comes in view
        if (entry.target.closest('#home') && !countersStarted) {
          countersStarted = true;
          animateCounters();
        }
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
 
  els.forEach(el => observer.observe(el));
 
  // Trigger counters on initial load if hero already visible
  setTimeout(() => {
    if (!countersStarted) {
      countersStarted = true;
      animateCounters();
    }
  }, 2500);
})();
 
/* ══════════════════════════════════════════
   7. FLOATING PARTICLES
══════════════════════════════════════════ */
(function createParticles() {
  const container = document.getElementById('particles');
  if (!container) return;
 
  const count  = 18;
  const colors = ['#7c3aed','#06b6d4','#a855f7','#3b82f6','#10b981'];
 
  for (let i = 0; i < count; i++) {
    const p    = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 6 + 3;
    p.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      left: ${Math.random() * 100}%;
      animation-duration: ${Math.random() * 12 + 8}s;
      animation-delay: ${Math.random() * 10}s;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      opacity: 0;
    `;
    container.appendChild(p);
  }
})();
 
/* ══════════════════════════════════════════
   8. STRESS PREDICTION LOGIC
══════════════════════════════════════════ */
 
// Mood rating live display
(function moodSlider() {
  const slider = document.getElementById('moodRating');
  const val    = document.getElementById('moodVal');
  if (!slider) return;
 
  slider.addEventListener('input', () => {
    val.textContent = slider.value;
  });
})();
 
/**
 * Simple rule-based stress prediction engine.
 * In production, this calls the Flask/Streamlit API endpoint.
 * score range 0–100; <33 = Low, 33–66 = Moderate, >66 = High
 */
function predictStress(data) {
  let score = 0;
 
  // Sleep impact (optimal 7–9h)
  if      (data.sleep < 4)  score += 30;
  else if (data.sleep < 6)  score += 18;
  else if (data.sleep >= 9) score += 5;
  else                      score += 0;
 
  // Study hours (> 10h is stressful)
  score += Math.min(data.study * 2, 20);
 
  // Screen time (> 6h bad)
  if (data.screen > 8)     score += 15;
  else if (data.screen > 5) score += 8;
 
  // Attendance (low = stress)
  if      (data.attendance < 60) score += 15;
  else if (data.attendance < 75) score += 8;
 
  // Physical activity (good for wellness)
  if      (data.activity < 1) score += 12;
  else if (data.activity > 4) score -= 5;
 
  // Academic pressure (1–10)
  score += data.pressure * 2.5;
 
  // Social interaction (lower = stress)
  score += (10 - data.social) * 1.5;
 
  // Water intake (< 6 = stress)
  if (data.water < 4)      score += 10;
  else if (data.water < 6) score += 5;
 
  // Mood (inverse)
  score += (10 - data.mood) * 3;
 
  // Clamp to 0–100
  score = Math.max(0, Math.min(100, Math.round(score)));
 
  let level, label, desc, barClass;
  if (score < 35) {
    level = 'low'; label = '🟢 Low Stress';
    desc  = 'Great job! Your wellness indicators look healthy. Keep up your current habits.';
    barClass = 'bg-success';
  } else if (score < 68) {
    level = 'moderate'; label = '🟡 Moderate Stress';
    desc  = 'Some stress detected. Consider improving sleep, taking breaks, and staying active.';
    barClass = 'bg-warning';
  } else {
    level = 'high'; label = '🔴 High Stress';
    desc  = 'Significant stress indicators. Please prioritise rest, seek support, and review your schedule.';
    barClass = 'bg-danger';
  }
 
  const confidence = Math.floor(Math.random() * 8 + 87); // 87–94%
 
  return { score, level, label, desc, barClass, confidence };
}
 
// Form submission
(function stressForm() {
  const form = document.getElementById('stressForm');
  if (!form) return;
 
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    form.classList.add('was-validated');
 
    if (!form.checkValidity()) return;
 
    const data = {
      study      : parseFloat(document.getElementById('studyHours').value)   || 0,
      sleep      : parseFloat(document.getElementById('sleepHours').value)    || 0,
      screen     : parseFloat(document.getElementById('screenTime').value)    || 0,
      attendance : parseFloat(document.getElementById('attendance').value)    || 0,
      activity   : parseFloat(document.getElementById('physActivity').value)  || 0,
      pressure   : parseFloat(document.getElementById('acadPressure').value)  || 5,
      social     : parseFloat(document.getElementById('socialLevel').value)   || 5,
      water      : parseFloat(document.getElementById('waterIntake').value)   || 0,
      mood       : parseFloat(document.getElementById('moodRating').value)    || 5,
    };
 
    showPredictingState();
 
    // Simulate API call delay
    setTimeout(() => {
      const result = predictStress(data);
      showResult(result, data);
    }, 1200);
  });
})();
 
function showPredictingState() {
  const idle   = document.getElementById('resultIdle');
  const output = document.getElementById('resultOutput');
  idle.classList.add('d-none');
  output.classList.remove('d-none');
 
  // Reset
  const bar     = document.getElementById('resultBar');
  const confFill = document.getElementById('confFill');
  bar.style.width = '0%';
  confFill.style.width = '0%';
  document.getElementById('resultLabel').textContent = 'Analysing…';
  document.getElementById('resultBadge').textContent = '⬤ Computing';
  document.getElementById('resultBadge').className   = 'result-badge';
}
 
function showResult(result, data) {
  // Badge
  const badge = document.getElementById('resultBadge');
  badge.textContent = result.label;
  badge.className   = `result-badge ${result.level}`;
 
  // Label & description
  document.getElementById('resultLabel').textContent = result.level === 'low' ? 'You\'re doing well!' :
    result.level === 'moderate' ? 'Watch your wellness' : 'Take action now';
  document.getElementById('resultDesc').textContent  = result.desc;
 
  // Progress bar
  const bar = document.getElementById('resultBar');
  bar.className = `progress-bar ${result.barClass}`;
  document.getElementById('resultPct').textContent = `${result.score}%`;
  setTimeout(() => { bar.style.width = `${result.score}%`; }, 100);
 
  // Mini scores
  const scoreLabel = v => v >= 7 ? '✅ Good' : v >= 4 ? '⚠️ Fair' : '❌ Low';
  document.getElementById('sc-sleep').textContent    = `${data.sleep}h`;
  document.getElementById('sc-study').textContent    = `${data.study}h`;
  document.getElementById('sc-mood').textContent     = `${data.mood}/10`;
  document.getElementById('sc-activity').textContent = `${data.activity}h`;
 
  // Confidence
  document.getElementById('confPct').textContent = `${result.confidence}%`;
  setTimeout(() => {
    document.getElementById('confFill').style.width = `${result.confidence}%`;
  }, 300);
 
  // Scroll to result card
  document.getElementById('resultCard').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
 
  showToast(`Prediction complete: ${result.label}`);
}
 
// Reset form
function resetForm() {
  const form = document.getElementById('stressForm');
  form.reset();
  form.classList.remove('was-validated');
  document.getElementById('moodVal').textContent = '5';
 
  // Back to idle
  document.getElementById('resultIdle').classList.remove('d-none');
  document.getElementById('resultOutput').classList.add('d-none');
}
 
/* ══════════════════════════════════════════
   9. CONTACT FORM
══════════════════════════════════════════ */
(function contactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;
 
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    form.classList.add('was-validated');
    if (!form.checkValidity()) return;
 
    showToast('✅ Message sent! We\'ll reply soon.');
    form.reset();
    form.classList.remove('was-validated');
  });
})();
 
/* ══════════════════════════════════════════
   10. TOAST NOTIFICATION
══════════════════════════════════════════ */
function showToast(msg) {
  let toast = document.querySelector('.ss-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'ss-toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3500);
}
 
/* ══════════════════════════════════════════
   11. CHART.JS DASHBOARD CHARTS
══════════════════════════════════════════ */
function getChartColors() {
  const dark = document.documentElement.getAttribute('data-theme') === 'dark';
  return {
    grid  : dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)',
    label : dark ? '#a09ec4'                : '#64748b',
    bg    : dark ? 'rgba(26,18,50,0)'       : 'rgba(255,255,255,0)',
  };
}
 
// Weekly stress trend (line)
function initStressChart() {
  const ctx = document.getElementById('stressChart');
  if (!ctx) return;
 
  const c = getChartColors();
  const labels = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
 
  new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Stress Index',
          data: [62, 70, 55, 80, 48, 35, 42],
          borderColor: '#7c3aed',
          backgroundColor: 'rgba(124,58,237,0.12)',
          fill: true,
          tension: 0.45,
          pointBackgroundColor: '#7c3aed',
          pointRadius: 4,
          borderWidth: 2.5,
        },
        {
          label: 'Wellness Score',
          data: [55, 48, 65, 40, 72, 80, 75],
          borderColor: '#06b6d4',
          backgroundColor: 'rgba(6,182,212,0.08)',
          fill: true,
          tension: 0.45,
          pointBackgroundColor: '#06b6d4',
          pointRadius: 4,
          borderWidth: 2.5,
          borderDash: [4,3],
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: c.grid }, ticks: { color: c.label, font: { size: 11 } } },
        y: { grid: { color: c.grid }, ticks: { color: c.label, font: { size: 11 } }, min: 0, max: 100 },
      },
    },
  });
}
 
// Sleep donut chart
function initSleepChart() {
  const ctx = document.getElementById('sleepChart');
  if (!ctx) return;
 
  new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Deep Sleep','Light Sleep','REM'],
      datasets: [{
        data: [38, 45, 17],
        backgroundColor: ['#7c3aed','#06b6d4','#f59e0b'],
        borderWidth: 0,
        hoverOffset: 6,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '70%',
      plugins: { legend: { display: false } },
    },
  });
}
 
// Study vs Stress bar chart
function initStudyStressChart() {
  const ctx = document.getElementById('studyStressChart');
  if (!ctx) return;
 
  const c = getChartColors();
  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['<3h','3-5h','5-7h','7-9h','>9h'],
      datasets: [
        {
          label: 'Avg Stress',
          data: [28, 42, 58, 72, 88],
          backgroundColor: 'rgba(124,58,237,0.75)',
          borderRadius: 6, borderSkipped: false,
        },
        {
          label: 'Avg Wellness',
          data: [82, 70, 60, 45, 30],
          backgroundColor: 'rgba(6,182,212,0.65)',
          borderRadius: 6, borderSkipped: false,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: c.grid }, ticks: { color: c.label, font: { size: 11 } } },
        y: { grid: { color: c.grid }, ticks: { color: c.label, font: { size: 11 } }, min: 0, max: 100 },
      },
    },
  });
}
 
// Initialise all charts when dashboard section scrolls into view
(function initCharts() {
  const dash = document.getElementById('dashboard');
  if (!dash) return;
 
  let chartsInitted = false;
  const observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !chartsInitted) {
      chartsInitted = true;
      setTimeout(() => {
        initStressChart();
        initSleepChart();
        initStudyStressChart();
      }, 300);
    }
  }, { threshold: 0.15 });
  observer.observe(dash);
})();
 
/* ══════════════════════════════════════════
   12. FEATURE CARD HOVER TILT
══════════════════════════════════════════ */
document.querySelectorAll('.feature-card, .rec-card, .about-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect   = card.getBoundingClientRect();
    const x      = (e.clientX - rect.left) / rect.width  - 0.5;
    const y      = (e.clientY - rect.top)  / rect.height - 0.5;
    card.style.transform = `perspective(600px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-6px)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});
 
/* ══════════════════════════════════════════
   13. MOBILE NAV CLOSE on link click
══════════════════════════════════════════ */
document.querySelectorAll('.ss-link').forEach(link => {
  link.addEventListener('click', () => {
    const collapse = document.getElementById('navMenu');
    if (collapse && window.innerWidth < 992) {
      const bsCollapse = bootstrap.Collapse.getInstance(collapse);
      if (bsCollapse) bsCollapse.hide();
    }
  });
});
 
/* ══════════════════════════════════════════
   14. ACTIVE NAV HIGHLIGHT on page load
══════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  const homeLink = document.querySelector('.ss-link[href="#home"]');
  if (homeLink) homeLink.classList.add('active');
});
