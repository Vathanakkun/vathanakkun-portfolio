/* ==========================================================================
   Ung Vathanakkun Portfolio — Interactive Behavior
   Theme Persistence · Custom Cinema Controls · Brand Filter · Plate Lightbox
   ========================================================================== */

(function () {
  'use strict';

  const root = document.documentElement;

  /* 1. Dark / Light Theme Toggle */
  const THEME_KEY = 'vathanakkun-theme';
  const themeBtn = document.getElementById('theme-toggle');
  const metaThemeColor = document.getElementById('meta-theme-color');
  const savedTheme = localStorage.getItem(THEME_KEY);

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', theme === 'light' ? '#f6f5f1' : '#111110');
    }
  }

  if (savedTheme === 'light' || savedTheme === 'dark') {
    applyTheme(savedTheme);
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      localStorage.setItem(THEME_KEY, next);
    });
  }

  /* 2. Mobile Navigation Toggle */
  const menuBtn = document.getElementById('menu-toggle');
  const siteNav = document.getElementById('site-nav');

  function closeMobileNav() {
    if (!menuBtn || !siteNav) return;
    siteNav.classList.remove('is-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Open navigation menu');
  }

  if (menuBtn && siteNav) {
    menuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = siteNav.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', String(isOpen));
      menuBtn.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    });

    siteNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMobileNav);
    });

    document.addEventListener('click', (e) => {
      if (siteNav.classList.contains('is-open') && !siteNav.contains(e.target) && !menuBtn.contains(e.target)) {
        closeMobileNav();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && siteNav.classList.contains('is-open')) {
        closeMobileNav();
      }
    });
  }

  /* 3. Scroll Reveal & Active Nav Highlight */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));

    const sections = document.querySelectorAll('main section[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
            });
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    sections.forEach((sec) => spyObserver.observe(sec));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* 4. Managed Cinema Video Players */
  const players = document.querySelectorAll('[data-player]');

  function pauseOtherFeaturedVideos(currentVideo) {
    players.forEach((stage) => {
      const vid = stage.querySelector('video');
      if (vid && vid !== currentVideo && !vid.hasAttribute('loop')) {
        vid.pause();
      }
    });
  }

  players.forEach((stage) => {
    const video = stage.querySelector('video');
    if (!video) return;

    const bigPlayBtn = stage.querySelector('[data-big-play]');
    const playBtn = stage.querySelector('[data-toggle-play]');
    const playLabel = stage.querySelector('[data-play-label]');
    const muteBtn = stage.querySelector('[data-toggle-mute]');
    const muteLabel = stage.querySelector('[data-mute-label]');
    const fullBtn = stage.querySelector('[data-toggle-fullscreen], [data-toggle-Fullscreen]');
    const progressBar = stage.querySelector('[data-progress]');
    const progressFill = stage.querySelector('[data-progress-fill]');

    function syncUI() {
      const playing = !video.paused && !video.ended;
      stage.classList.toggle('is-playing', playing);
      if (playLabel) {
        playLabel.textContent = playing ? 'PAUSE' : 'PLAY';
      }
      if (muteLabel) {
        muteLabel.textContent = video.muted ? 'MUTED' : 'SOUND ON';
      }
    }

    function togglePlay() {
      if (video.paused || video.ended) {
        pauseOtherFeaturedVideos(video);
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    }

    if (bigPlayBtn) {
      bigPlayBtn.addEventListener('click', togglePlay);
    }
    if (playBtn) {
      playBtn.addEventListener('click', togglePlay);
    }
    video.addEventListener('click', togglePlay);

    video.addEventListener('play', syncUI);
    video.addEventListener('pause', syncUI);
    video.addEventListener('ended', () => {
      video.currentTime = 0;
      syncUI();
    });

    if (muteBtn) {
      muteBtn.addEventListener('click', () => {
        video.muted = !video.muted;
        syncUI();
      });
    }

    if (fullBtn) {
      fullBtn.addEventListener('click', () => {
        if (video.requestFullscreen) {
          video.requestFullscreen();
        } else if (video.webkitEnterFullscreen) {
          video.webkitEnterFullscreen();
        }
      });
    }

    if (progressBar && progressFill) {
      video.addEventListener('timeupdate', () => {
        if (video.duration) {
          const pct = (video.currentTime / video.duration) * 100;
          progressFill.style.width = `${pct}%`;
        }
      });

      progressBar.addEventListener('click', (e) => {
        const rect = progressBar.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        if (video.duration) {
          video.currentTime = ratio * video.duration;
        }
      });
    }

    if (video.hasAttribute('loop')) {
      video.addEventListener('loadedmetadata', () => {
        if (video.duration > 2 && video.currentTime < 0.8) {
          video.currentTime = 1.0;
        }
      });
    }

    syncUI();
  });

  /* 5. Brand & Spatial Experience Category Filter */
  const filterBtns = document.querySelectorAll('.filter-pill');
  const brandCards = document.querySelectorAll('.brand-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-filter');
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });

      brandCards.forEach((card) => {
        const cats = (card.getAttribute('data-categories') || '').split(/\s+/);
        const match = cats.includes(target);
        card.classList.toggle('is-hidden', !match);
        if (match) {
          card.classList.add('is-visible');
        }
      });
    });
  });

  /* 6. Brand Case Plates Lightbox Modal */
  const modal = document.getElementById('brand-modal');
  const modalClose = document.getElementById('modal-close');
  const modalInquire = document.getElementById('modal-inquire');
  const modalTitle = document.getElementById('modal-title');
  const modalRole = document.getElementById('modal-role');
  const modalSector = document.getElementById('modal-sector');
  const modalDesc = document.getElementById('modal-desc');
  const modalWorkImg = document.getElementById('modal-work-img');
  const modalLogoImg = document.getElementById('modal-logo-img');

  function openBrandModal(card) {
    if (!modal) return;
    const title = card.getAttribute('data-modal-title') || '';
    modalTitle.textContent = title;
    modalRole.textContent = `ROLE — ${(card.getAttribute('data-modal-role') || '').toUpperCase()}`;
    modalSector.textContent = card.getAttribute('data-modal-sector') || '';
    modalDesc.textContent = card.getAttribute('data-modal-desc') || '';
    modalWorkImg.src = card.getAttribute('data-modal-work') || '';
    modalWorkImg.alt = `${title} campaign plate`;
    modalLogoImg.src = card.getAttribute('data-modal-logo') || '';
    modalLogoImg.alt = `${title} brand identity mark`;

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeBrandModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  brandCards.forEach((card) => {
    card.addEventListener('click', () => openBrandModal(card));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openBrandModal(card);
      }
    });
  });

  if (modalClose) {
    modalClose.addEventListener('click', closeBrandModal);
  }
  if (modalInquire) {
    modalInquire.addEventListener('click', closeBrandModal);
  }
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeBrandModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && modal.classList.contains('is-open')) {
      closeBrandModal();
    }
  });

  /* 7. Copy Email Button */
  const copyBtn = document.getElementById('copy-email-btn');
  const copyLabel = document.getElementById('copy-email-label');

  if (copyBtn && copyLabel) {
    copyBtn.addEventListener('click', () => {
      const email = copyBtn.getAttribute('data-email') || 'vathanakkun.ung@gmail.com';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(() => {
          copyLabel.textContent = 'Copied ✓';
          setTimeout(() => {
            copyLabel.textContent = 'Copy Email';
          }, 2200);
        });
      }
    });
  }
})();
