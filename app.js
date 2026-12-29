/* =========================================================
   VIEW SWITCHING — single active view at a time
   ========================================================= */
(function viewController() {
  const views = document.querySelectorAll('.view');
  const navLinks = document.querySelectorAll('.sidebar-nav a');
  const mainContent = document.getElementById('mainContent');
  const sidebar = document.getElementById('sidebar');
  const mobileToggle = document.getElementById('mobileToggle');

  function showView(viewId) {
    views.forEach(v => v.classList.remove('active'));
    navLinks.forEach(a => a.classList.remove('active'));

    const target = document.getElementById('view-' + viewId);
    const link = document.querySelector('.sidebar-nav a[data-view="' + viewId + '"]');

    if (target) target.classList.add('active');
    if (link) link.classList.add('active');

    // Scroll main content to top on view change
    if (mainContent) mainContent.scrollTop = 0;

    // Close mobile sidebar
    if (sidebar) sidebar.classList.remove('open');
    if (mobileToggle) mobileToggle.setAttribute('aria-expanded', 'false');

    // Update URL hash without scrolling
    history.replaceState(null, null, '#' + viewId);
  }

  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const viewId = link.getAttribute('data-view');
      showView(viewId);
    });
  });

  // Mobile toggle
  if (mobileToggle && sidebar) {
    mobileToggle.addEventListener('click', () => {
      const open = sidebar.classList.toggle('open');
      mobileToggle.setAttribute('aria-expanded', String(open));
    });
  }

  // Close mobile sidebar when clicking a nav link
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      sidebar.classList.remove('open');
      mobileToggle.setAttribute('aria-expanded', 'false');
    });
  });

  // Hash-based navigation
  window.addEventListener('hashchange', () => {
    const hash = window.location.hash.replace('#', '');
    if (hash) showView(hash);
  });

  // Initial view from hash or default to home
  const initialHash = window.location.hash.replace('#', '') || 'home';
  showView(initialHash);
})();

/* =========================================================
   COPY TO CLIPBOARD — email
   ========================================================= */
(function copyController() {
  const btn = document.getElementById('copyBtn');
  const email = 'abdelhabibabatiou6@gmail.com';
  const original = btn.textContent;

  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(email);
      btn.textContent = 'Copied';
      setTimeout(() => { btn.textContent = original; }, 1600);
    } catch (err) {
      const ta = document.createElement('textarea');
      ta.value = email;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        btn.textContent = 'Copied';
      } catch (e) {
        // fallback silent
      }
      document.body.removeChild(ta);
      setTimeout(() => { btn.textContent = original; }, 1600);
    }
  });
})();

/* =========================================================
   CONTACT FORM — static fallback (mailto) + client-side validation
   ========================================================= */
(function formController() {
  const form = document.getElementById('contactForm');
  const feedback = document.getElementById('formFeedback');
  const btn = form.querySelector('button[type="submit"]');
  const originalBtn = btn.innerHTML;

  function validate() {
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const message = form.message.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name) return 'Please enter your name.';
    if (!email) return 'Please enter your email address.';
    if (!emailPattern.test(email)) return 'Please enter a valid email address.';
    if (!message) return 'Please enter a message.';
    return null;
  }

  function showFeedback(message, type) {
    feedback.textContent = message;
    feedback.style.color = type === 'success' ? 'var(--color-accent)' : 'var(--color-text-secondary)';
    feedback.style.display = 'block';
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    feedback.style.display = 'none';

    const error = validate();
    if (error) {
      showFeedback(error, 'error');
      return;
    }

    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const message = form.message.value.trim();

    // Static mailto fallback — opens the visitor's email client
    const subject = encodeURIComponent('Inquiry from ' + name);
    const body = encodeURIComponent(
      'Name: ' + name + '\n' +
      'Email: ' + email + '\n\n' +
      'Message:\n' + message
    );

    btn.innerHTML = 'Opening email…';
    btn.disabled = true;

    // Small delay so the user sees the state change before navigation
    setTimeout(() => {
      window.location.href = 'mailto:abdelhabibabatiou6@gmail.com?subject=' + subject + '&body=' + body;

      btn.innerHTML = originalBtn;
      btn.disabled = false;
      form.reset();
      showFeedback('Inquiry ready. Your email client should open to send it.', 'success');
      setTimeout(() => { feedback.style.display = 'none'; }, 6000);
    }, 400);
  });
})();

/* =========================================================
   SUBTLE ANIMATED BACKGROUND — lightweight canvas particle mesh
   Zero dependencies, low opacity, slow motion, reduced-motion safe
   ========================================================= */
(function bgCanvasController() {
  const canvas = document.getElementById('bgCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let width, height;
  let particles = [];
  let animId;

  const CONNECTION_DISTANCE = 130;
  const PARTICLE_COUNT_BASE = 28;
  const LINE_OPACITY = 0.08;
  const DOT_OPACITY = 0.35;
  const ACCENT_COLOR = '139, 92, 246'; // #8b5cf6

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    initParticles();
  }

  function initParticles() {
    const count = Math.max(PARTICLE_COUNT_BASE, Math.floor(width / 40));
    particles = [];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        radius: Math.random() * 1.4 + 0.6
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    particles.forEach((p, i) => {
      if (!reduced.matches) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(' + ACCENT_COLOR + ', ' + DOT_OPACITY + ')';
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const dx = p.x - p2.x;
        const dy = p.y - p2.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < CONNECTION_DISTANCE) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = 'rgba(' + ACCENT_COLOR + ', ' + (LINE_OPACITY * (1 - dist / CONNECTION_DISTANCE)) + ')';
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    });

    if (!reduced.matches) {
      animId = requestAnimationFrame(draw);
    }
  }

  function start() {
    cancelAnimationFrame(animId);
    resize();
    draw();
  }

  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', resize);
  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      cancelAnimationFrame(animId);
      ctx.clearRect(0, 0, width, height);
      draw();
    } else {
      start();
    }
  });

  requestAnimationFrame(start);
})();