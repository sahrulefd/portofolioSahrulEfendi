(() => {
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  function setDrawerOpen(open) {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.textContent = open ? 'Tutup' : 'Menu';
    mobileDrawer.hidden = !open;
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setDrawerOpen(!isOpen);
    });

    mobileDrawer.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setDrawerOpen(false);
        menuToggle.focus();
      }
    });
  }

  // Petanque hero video control (respects prefers-reduced-motion)
  const petanqueVideo = document.getElementById('petanque-video');
  const toggleVideoBtn = document.getElementById('toggle-petanque-video');
  if (petanqueVideo && toggleVideoBtn) {
    const syncVideoButton = () => {
      const playing = !petanqueVideo.paused && !petanqueVideo.ended;
      toggleVideoBtn.textContent = playing ? 'Jeda' : 'Putar';
      toggleVideoBtn.setAttribute('aria-pressed', String(playing));
    };

    const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!reduceMotionQuery.matches) {
      petanqueVideo.play().catch(() => {});
    }
    syncVideoButton();

    petanqueVideo.addEventListener('play', syncVideoButton);
    petanqueVideo.addEventListener('pause', syncVideoButton);

    toggleVideoBtn.addEventListener('click', () => {
      if (petanqueVideo.paused) {
        petanqueVideo.play().catch(() => {});
      } else {
        petanqueVideo.pause();
      }
    });

    reduceMotionQuery.addEventListener('change', (e) => {
      if (e.matches) petanqueVideo.pause();
    });
  }

  // Show all 17 certificates or keep 6 curated picks
  const toggleCertsBtn = document.getElementById('toggle-all-certs');
  const extraCerts = document.querySelectorAll('.cert-card[data-extra="true"]');
  if (toggleCertsBtn && extraCerts.length > 0) {
    let expanded = false;
    toggleCertsBtn.addEventListener('click', () => {
      expanded = !expanded;
      extraCerts.forEach((card) => {
        card.hidden = !expanded;
      });
      toggleCertsBtn.setAttribute('aria-expanded', String(expanded));
      toggleCertsBtn.textContent = expanded
        ? 'Tampilkan 6 pilihan saja'
        : 'Lihat semua 17 sertifikat';
    });
  }

  // Certificate modal preview
  const certModal = document.getElementById('cert-modal');
  const certModalClose = document.getElementById('cert-modal-close');
  const modalTitle = document.getElementById('cert-modal-title');
  const modalOrg = document.getElementById('cert-modal-org');
  const modalCat = document.getElementById('cert-modal-cat');
  const modalImg = document.getElementById('cert-modal-img');
  const modalDesc = document.getElementById('cert-modal-desc');
  let lastFocusedTrigger = null;

  function openCertModal(trigger) {
    if (!certModal) return;
    lastFocusedTrigger = trigger;
    modalCat.textContent = trigger.dataset.cat || 'Sertifikat';
    modalTitle.textContent = trigger.dataset.title || '';
    modalOrg.textContent = `${trigger.dataset.org || ''} (${trigger.dataset.year || ''})`;
    modalImg.src = trigger.dataset.img || '';
    modalImg.alt = trigger.dataset.title || 'Preview sertifikat';
    modalDesc.textContent = trigger.dataset.desc || '';
    certModal.hidden = false;
    document.body.style.overflow = 'hidden';
    certModalClose.focus();
  }

  function closeCertModal() {
    if (!certModal || certModal.hidden) return;
    certModal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocusedTrigger) {
      lastFocusedTrigger.focus();
      lastFocusedTrigger = null;
    }
  }

  document.querySelectorAll('.cert-trigger').forEach((btn) => {
    btn.addEventListener('click', () => openCertModal(btn));
  });

  if (certModal && certModalClose) {
    certModalClose.addEventListener('click', closeCertModal);
    certModal.addEventListener('click', (e) => {
      if (e.target === certModal) closeCertModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !certModal.hidden) {
        closeCertModal();
      }
    });
  }

  // Copy email helper
  const copyEmailBtn = document.getElementById('copy-email-btn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = 'sahrulefendi160405@gmail.com';
      try {
        await navigator.clipboard.writeText(email);
        copyEmailBtn.textContent = 'Email disalin';
      } catch {
        copyEmailBtn.textContent = email;
      }
      setTimeout(() => {
        copyEmailBtn.textContent = 'Salin Email';
      }, 2400);
    });
  }

  // Contact form AJAX submit with Mailto / WhatsApp fallback
  const contactForm = document.getElementById('contact-form');
  const submitBtn = document.getElementById('contact-submit-btn');
  const statusBox = document.getElementById('contact-status-box');
  const statusText = document.getElementById('contact-status-text');
  const fallbackBox = document.getElementById('contact-fallback-actions');
  const fallbackMailto = document.getElementById('contact-fallback-mailto');
  const fallbackWa = document.getElementById('contact-fallback-wa');

  function showFormStatus(message, type) {
    if (!statusBox || !statusText) return;
    statusBox.hidden = false;
    statusBox.classList.remove('is-error', 'is-success');
    if (type === 'error') statusBox.classList.add('is-error');
    if (type === 'success') statusBox.classList.add('is-success');
    statusText.textContent = message;
  }

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (fallbackBox) fallbackBox.hidden = true;

      const nameVal = document.getElementById('form-name').value.trim();
      const emailVal = document.getElementById('form-email').value.trim();
      const subjectVal = document.getElementById('form-subject').value.trim();
      const messageVal = document.getElementById('form-message').value.trim();

      if (!nameVal || !emailVal || !subjectVal || !messageVal) {
        showFormStatus('Semua kolom wajib diisi sebelum mengirim pesan.', 'error');
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
        showFormStatus('Format email belum sesuai (contoh: nama@domain.com).', 'error');
        return;
      }

      const mailBody = `Nama: ${nameVal}\nEmail: ${emailVal}\n\nPesan:\n${messageVal}`;
      if (fallbackMailto) {
        fallbackMailto.href = `mailto:sahrulefendi160405@gmail.com?subject=${encodeURIComponent(subjectVal)}&body=${encodeURIComponent(mailBody)}`;
      }
      if (fallbackWa) {
        const waMsg = `Halo Sahrul, saya ${nameVal} (${emailVal}).\nSubjek: ${subjectVal}\n\n${messageVal}`;
        fallbackWa.href = `https://wa.me/6285833107599?text=${encodeURIComponent(waMsg)}`;
      }

      const originalLabel = submitBtn ? submitBtn.textContent : 'Kirim Pesan';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Mengirim pesan...';
      }
      showFormStatus('Sedang mengirim pesan...', 'info');

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 6500);

      try {
        const res = await fetch('https://formsubmit.co/ajax/sahrulefendi160405@gmail.com', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            name: nameVal,
            email: emailVal,
            subject: subjectVal,
            message: messageVal,
            _subject: `[Portfolio] ${subjectVal}`,
            _captcha: 'false',
          }),
          signal: controller.signal,
        });

        clearTimeout(timeoutId);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const data = await res.json();
        if (data && (data.success === 'true' || data.success === true)) {
          showFormStatus('Pesan terkirim ke sahrulefendi160405@gmail.com. Terima kasih!', 'success');
          contactForm.reset();
        } else {
          throw new Error('Gagal konfirmasi');
        }
      } catch {
        clearTimeout(timeoutId);
        showFormStatus(
          'Layanan relay form sedang gangguan atau timeout. Kamu tetap bisa kirim pesan lewat tombol Email atau WhatsApp di bawah ini:',
          'error'
        );
        if (fallbackBox) fallbackBox.hidden = false;
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalLabel;
        }
      }
    });
  }
})();
