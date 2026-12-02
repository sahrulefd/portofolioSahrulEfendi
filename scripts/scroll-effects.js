/**
 * Scroll Choreography Engine
 * Handles multi-layer parallax transitions, pinned about timeline,
 * and pinned vertical-to-horizontal project showcase scrolling.
 */
(function () {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const isDesktopHorizontal = () => window.innerWidth >= 768 && !prefersReducedMotion.matches;

  const header = document.querySelector('header');
  const globalProgressFill = document.getElementById('scroll-progress-fill');

  // Pinned Horizontal Projects Elements
  const pinWrapper = document.getElementById('projects-pin-wrapper');
  const pinnedStage = document.getElementById('projects-pinned-stage');
  const hViewport = document.getElementById('projects-viewport');
  const hTrack = document.getElementById('projects-track');
  const hProgressBar = document.getElementById('hscroll-progress-bar');
  const hCurrentEl = document.getElementById('hscroll-current');
  const hPrevBtn = document.getElementById('hscroll-prev');
  const hNextBtn = document.getElementById('hscroll-next');
  const hDotsContainer = document.getElementById('hscroll-dots');
  const hCards = hTrack ? Array.from(hTrack.querySelectorAll('.hscroll-card')) : [];

  // Pinned About Timeline Elements
  const aboutTimeline = document.getElementById('about-timeline');
  const timelineFill = document.getElementById('about-timeline-fill');
  const timelineItems = aboutTimeline ? Array.from(aboutTimeline.querySelectorAll('.timeline-item')) : [];

  // Parallax Elements
  const parallaxItems = Array.from(document.querySelectorAll('[data-parallax], [data-parallax-x]'));
  const parallaxImages = Array.from(document.querySelectorAll('.parallax-img'));

  let maxScrollX = 0;
  let targetX = 0;
  let currentX = 0;
  let rafId = null;

  function clamp(val, min, max) {
    return Math.min(Math.max(val, min), max);
  }

  function updateHeaderHeightVar() {
    if (!header) return;
    const h = header.getBoundingClientRect().height || 76;
    document.documentElement.style.setProperty('--header-h', `${Math.round(h)}px`);
  }

  function buildDots() {
    if (!hDotsContainer || hCards.length === 0) return;
    hDotsContainer.innerHTML = '';
    hCards.forEach((_, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'hscroll-dot' + (idx === 0 ? ' is-active' : '');
      dot.setAttribute('aria-label', `Project ${idx + 1}`);
      dot.addEventListener('click', () => scrollToCardIndex(idx));
      hDotsContainer.appendChild(dot);
    });
  }

  function measureHorizontalLayout() {
    updateHeaderHeightVar();
    if (!pinWrapper || !hViewport || !hTrack) return;

    if (isDesktopHorizontal()) {
      const stageHeight = pinnedStage ? pinnedStage.offsetHeight : window.innerHeight;
      maxScrollX = Math.max(0, hTrack.scrollWidth - hViewport.clientWidth);
      // Set wrapper height so vertical travel equals horizontal travel cleanly
      const totalWrapperHeight = stageHeight + maxScrollX;
      pinWrapper.style.height = `${totalWrapperHeight}px`;
    } else {
      maxScrollX = Math.max(0, hTrack.scrollWidth - hViewport.clientWidth);
      pinWrapper.style.height = 'auto';
      hTrack.style.transform = '';
      currentX = 0;
      targetX = 0;
    }
  }

  function getActiveCardIndex(progress) {
    if (hCards.length <= 1) return 0;
    return clamp(Math.round(progress * (hCards.length - 1)), 0, hCards.length - 1);
  }

  function updateHorizontalUI(progress) {
    const pct = clamp(progress * 100, 0, 100);
    if (hProgressBar) {
      hProgressBar.style.width = `${pct.toFixed(2)}%`;
    }

    const activeIdx = getActiveCardIndex(progress);
    if (hCurrentEl) {
      hCurrentEl.textContent = String(activeIdx + 1).padStart(2, '0');
    }

    hCards.forEach((card, idx) => {
      card.classList.toggle('is-active-card', idx === activeIdx);
    });

    if (hDotsContainer) {
      const dots = hDotsContainer.querySelectorAll('.hscroll-dot');
      dots.forEach((d, idx) => d.classList.toggle('is-active', idx === activeIdx));
    }

    if (hPrevBtn) hPrevBtn.disabled = activeIdx <= 0;
    if (hNextBtn) hNextBtn.disabled = activeIdx >= hCards.length - 1;
  }

  function scrollToCardIndex(index) {
    const targetIdx = clamp(index, 0, hCards.length - 1);
    if (!pinWrapper || !hTrack || !hViewport) return;

    if (isDesktopHorizontal()) {
      const wrapperTop = pinWrapper.getBoundingClientRect().top + window.scrollY;
      const headerH = header ? header.getBoundingClientRect().height : 76;
      const startY = wrapperTop - headerH;
      const ratio = hCards.length > 1 ? targetIdx / (hCards.length - 1) : 0;
      const destY = startY + ratio * maxScrollX;
      window.scrollTo({ top: destY, behavior: 'smooth' });
    } else {
      const card = hCards[targetIdx];
      if (card) {
        const left = card.offsetLeft - (hViewport.clientWidth - card.offsetWidth) / 2;
        hViewport.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
      }
    }
  }

  function updateParallax() {
    if (prefersReducedMotion.matches) return;
    const vh = window.innerHeight || 800;
    const scrollY = window.scrollY;

    // 1. Scroll-linked parallax elements (Hero layers, ambient spots, skill columns)
    for (let i = 0; i < parallaxItems.length; i++) {
      const el = parallaxItems[i];
      const speedY = parseFloat(el.getAttribute('data-parallax') || '0');
      const speedX = parseFloat(el.getAttribute('data-parallax-x') || '0');
      const mode = el.getAttribute('data-parallax-mode') || 'viewport';

      // Disable column stagger parallax on mobile
      if (el.hasAttribute('data-parallax-desktop-only') && window.innerWidth < 1024) {
        el.style.transform = '';
        continue;
      }

      let offsetY = 0;
      let offsetX = 0;

      if (mode === 'hero') {
        const progress = clamp(scrollY / vh, 0, 1.5);
        offsetY = progress * speedY;
        offsetX = progress * speedX;
      } else {
        const rect = el.getBoundingClientRect();
        const centerDelta = (rect.top + rect.height / 2 - vh / 2) / vh;
        offsetY = clamp(centerDelta, -1.2, 1.2) * speedY;
        offsetX = clamp(centerDelta, -1.2, 1.2) * speedX;
      }

      el.style.transform = `translate3d(${offsetX.toFixed(2)}px, ${offsetY.toFixed(2)}px, 0)`;
    }

    // 2. Inner window parallax on project card images
    for (let i = 0; i < parallaxImages.length; i++) {
      const img = parallaxImages[i];
      const rect = img.getBoundingClientRect();
      if (rect.right < -100 || rect.left > window.innerWidth + 100) continue;
      const centerX = (rect.left + rect.width / 2 - window.innerWidth / 2) / window.innerWidth;
      const shiftX = clamp(centerX, -1, 1) * -18;
      img.style.transform = `scale(1.1) translate3d(${shiftX.toFixed(2)}px, 0, 0)`;
    }
  }

  function updatePinnedTimeline() {
    if (!aboutTimeline || !timelineFill) return;
    const rect = aboutTimeline.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    const triggerPoint = vh * 0.55;
    const traveled = triggerPoint - rect.top;
    const progress = clamp(traveled / Math.max(rect.height, 1), 0, 1);
    timelineFill.style.height = `${(progress * 100).toFixed(1)}%`;

    timelineItems.forEach((item) => {
      const itemRect = item.getBoundingClientRect();
      const active = itemRect.top <= vh * 0.62 && itemRect.bottom >= vh * 0.2;
      item.classList.toggle('is-active', active);
    });
  }

  function updateGlobalProgress() {
    if (!globalProgressFill) return;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? clamp((window.scrollY / docHeight) * 100, 0, 100) : 0;
    globalProgressFill.style.width = `${pct.toFixed(2)}%`;
  }

  function tick() {
    updateGlobalProgress();
    updatePinnedTimeline();
    updateParallax();

    if (pinWrapper && hTrack && isDesktopHorizontal()) {
      const headerH = header ? header.getBoundingClientRect().height : 76;
      const wrapperRect = pinWrapper.getBoundingClientRect();
      const scrollableDistance = Math.max(1, maxScrollX);
      const scrolledIntoPin = headerH - wrapperRect.top;
      const rawProgress = clamp(scrolledIntoPin / scrollableDistance, 0, 1);

      targetX = rawProgress * maxScrollX;
      // Smooth interpolation for silky horizontal glide
      const diff = targetX - currentX;
      if (Math.abs(diff) < 0.25) {
        currentX = targetX;
      } else {
        currentX += diff * 0.16;
      }

      hTrack.style.transform = `translate3d(-${currentX.toFixed(2)}px, 0, 0)`;
      const smoothProgress = maxScrollX > 0 ? currentX / maxScrollX : 0;
      updateHorizontalUI(smoothProgress);

      if (Math.abs(targetX - currentX) >= 0.25) {
        rafId = requestAnimationFrame(tick);
        return;
      }
    }

    rafId = null;
  }

  function scheduleTick() {
    if (!rafId) {
      rafId = requestAnimationFrame(tick);
    }
  }

  // Mobile horizontal swipe progress sync
  if (hViewport) {
    hViewport.addEventListener(
      'scroll',
      () => {
        if (!isDesktopHorizontal() && maxScrollX > 0) {
          const progress = clamp(hViewport.scrollLeft / maxScrollX, 0, 1);
          updateHorizontalUI(progress);
        }
      },
      { passive: true }
    );
  }

  if (hPrevBtn) {
    hPrevBtn.addEventListener('click', () => {
      const progress = maxScrollX > 0 ? currentX / maxScrollX : 0;
      const currentIdx = isDesktopHorizontal()
        ? getActiveCardIndex(progress)
        : getActiveCardIndex(maxScrollX > 0 ? hViewport.scrollLeft / maxScrollX : 0);
      scrollToCardIndex(currentIdx - 1);
    });
  }

  if (hNextBtn) {
    hNextBtn.addEventListener('click', () => {
      const progress = maxScrollX > 0 ? currentX / maxScrollX : 0;
      const currentIdx = isDesktopHorizontal()
        ? getActiveCardIndex(progress)
        : getActiveCardIndex(maxScrollX > 0 ? hViewport.scrollLeft / maxScrollX : 0);
      scrollToCardIndex(currentIdx + 1);
    });
  }

  window.addEventListener('scroll', scheduleTick, { passive: true });
  window.addEventListener('resize', () => {
    measureHorizontalLayout();
    scheduleTick();
  });

  if (typeof ResizeObserver !== 'undefined' && hTrack) {
    const ro = new ResizeObserver(() => {
      measureHorizontalLayout();
      scheduleTick();
    });
    ro.observe(hTrack);
  }

  // Initialize once DOM and images settle
  window.addEventListener('DOMContentLoaded', () => {
    buildDots();
    measureHorizontalLayout();
    updateHorizontalUI(0);
    scheduleTick();
  });

  window.addEventListener('load', () => {
    measureHorizontalLayout();
    scheduleTick();
  });
})();
