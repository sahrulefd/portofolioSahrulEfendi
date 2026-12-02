/**
 * Nexora Blue Cinematic Preloader & Curtain Entrance
 * Plays a crisp 0% -> 100% progress sequence, parts the split curtains,
 * and triggers the hero entrance animation.
 */
(function () {
  const preloader = document.getElementById('intro-preloader');
  if (!preloader) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.querySelector('header');
  const counterEl = document.getElementById('intro-counter');
  const barFill = document.getElementById('intro-bar-fill');
  const statusEl = document.getElementById('intro-status-text');
  const skipBtn = document.getElementById('intro-skip-btn');

  const statusSteps = [
    { at: 0, text: 'Initializing Experience...' },
    { at: 32, text: 'Loading Projects & Assets...' },
    { at: 68, text: 'Calibrating Scroll Motion...' },
    { at: 95, text: 'Welcome to Portfolio' }
  ];

  let finished = false;
  let rafId = null;

  function finishImmediately() {
    if (finished) return;
    finished = true;
    if (rafId) cancelAnimationFrame(rafId);

    document.body.classList.remove('intro-locked');
    document.body.classList.add('intro-revealed');
    if (header) header.classList.remove('intro-hidden');

    preloader.remove();
    window.dispatchEvent(new Event('resize'));
  }

  function revealSite() {
    if (finished) return;
    finished = true;
    if (rafId) cancelAnimationFrame(rafId);

    if (counterEl) counterEl.textContent = '100%';
    if (barFill) barFill.style.width = '100%';
    if (statusEl) statusEl.textContent = 'Welcome to Portfolio';

    // Slight pause at 100% before parting curtains
    setTimeout(() => {
      preloader.classList.add('is-revealing', 'is-done');
      document.body.classList.remove('intro-locked');
      document.body.classList.add('intro-revealed');
      if (header) header.classList.remove('intro-hidden');

      window.dispatchEvent(new Event('resize'));

      // Remove preloader from DOM after curtain animation completes
      setTimeout(() => {
        preloader.remove();
      }, 1000);
    }, 180);
  }

  if (prefersReducedMotion) {
    finishImmediately();
    return;
  }

  // Lock page scroll & hide navbar while intro is active
  document.body.classList.add('intro-locked');
  if (header) header.classList.add('intro-hidden');

  if (skipBtn) {
    skipBtn.addEventListener('click', revealSite);
  }

  // Allow keyboard Escape / Space / Enter to skip intro
  function onKeySkip(e) {
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
      window.removeEventListener('keydown', onKeySkip);
      revealSite();
    }
  }
  window.addEventListener('keydown', onKeySkip);

  const duration = 2000; // 2.0s smooth eased preloader count
  const startTime = performance.now();

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function step(now) {
    if (finished) return;
    const elapsed = now - startTime;
    const rawProgress = Math.min(elapsed / duration, 1);
    const eased = easeInOutCubic(rawProgress);
    const pct = Math.round(eased * 100);

    if (counterEl) counterEl.textContent = `${pct}%`;
    if (barFill) barFill.style.width = `${(eased * 100).toFixed(1)}%`;

    if (statusEl) {
      for (let i = statusSteps.length - 1; i >= 0; i--) {
        if (pct >= statusSteps[i].at) {
          if (statusEl.textContent !== statusSteps[i].text) {
            statusEl.textContent = statusSteps[i].text;
          }
          break;
        }
      }
    }

    if (rawProgress < 1) {
      rafId = requestAnimationFrame(step);
    } else {
      window.removeEventListener('keydown', onKeySkip);
      revealSite();
    }
  }

  rafId = requestAnimationFrame(step);
})();
