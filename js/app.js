/**
 * Deepan M | Personal Portfolio JavaScript
 * Core features: Canvas particles, custom theme-toggle, interactive skills tabs,
 * native dialog modals, scroll observers, form validators, and scroll fallback behaviors.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // Hide page loader after page assets are loaded
  window.addEventListener('load', () => {
    const loader = document.getElementById('loader');
    if (loader) {
      loader.classList.add('loaded');
      setTimeout(() => loader.remove(), 500); // Clean up DOM
    }
  });

  // Safe fallback in case onload event already fired
  setTimeout(() => {
    const loader = document.getElementById('loader');
    if (loader && !loader.classList.contains('loaded')) {
      loader.classList.add('loaded');
      setTimeout(() => loader.remove(), 500);
    }
  }, 2500);

  /* ==========================================================================
     THEME CONTROLLER (Dark / Light)
     ========================================================================== */
  const themeToggleBtn = document.getElementById('theme-toggle');
  const htmlElement = document.documentElement;

  // Retrieve existing user theme preference, defaulting to dark
  const savedTheme = localStorage.getItem('portfolio-theme') || 'dark';
  htmlElement.setAttribute('data-theme', savedTheme);

  themeToggleBtn.addEventListener('click', () => {
    const currentTheme = htmlElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    htmlElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('portfolio-theme', newTheme);
  });

  /* ==========================================================================
     MOBILE NAVIGATION MENU
     ========================================================================== */
  const menuToggleBtn = document.getElementById('menu-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  menuToggleBtn.addEventListener('click', () => {
    const isOpen = navMenu.classList.contains('open');
    navMenu.classList.toggle('open');
    menuToggleBtn.setAttribute('aria-expanded', !isOpen);
    
    // Toggle hamburger icon states
    const iconOpen = menuToggleBtn.querySelector('.icon-open');
    const iconClose = menuToggleBtn.querySelector('.icon-close');
    if (iconOpen && iconClose) {
      if (!isOpen) {
        iconOpen.style.display = 'none';
        iconClose.style.display = 'block';
      } else {
        iconOpen.style.display = 'block';
        iconClose.style.display = 'none';
      }
    }
  });

  // Close mobile navigation when a link is clicked
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (navMenu.classList.contains('open')) {
        navMenu.classList.remove('open');
        menuToggleBtn.setAttribute('aria-expanded', 'false');
        
        const iconOpen = menuToggleBtn.querySelector('.icon-open');
        const iconClose = menuToggleBtn.querySelector('.icon-close');
        if (iconOpen && iconClose) {
          iconOpen.style.display = 'block';
          iconClose.style.display = 'none';
        }
      }
    });
  });

  /* ==========================================================================
     SCROLL INTERSECTION OBSERVER FOR ACTIVE NAV LINKS
     ========================================================================== */
  const sections = document.querySelectorAll('section');
  const observerOptions = {
    root: null,
    rootMargin: '-20% 0px -60% 0px', // Trigger when section occupies mid-viewport
    threshold: 0
  };

  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }, observerOptions);

  sections.forEach(section => navObserver.observe(section));

  /* ==========================================================================
     INTERACTIVE SKILLS TABS
     ========================================================================== */
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');

  tabButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const targetPanelId = btn.getAttribute('aria-controls');
      
      // Deactivate all tabs and panels
      tabButtons.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
        b.setAttribute('tabindex', '-1');
      });
      tabPanels.forEach(p => {
        p.classList.remove('active');
        p.setAttribute('hidden', 'true');
      });

      // Activate clicked tab and panel
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      btn.setAttribute('tabindex', '0');
      
      const targetPanel = document.getElementById(targetPanelId);
      if (targetPanel) {
        targetPanel.classList.add('active');
        targetPanel.removeAttribute('hidden');
        
        // Trigger skill progress animations inside the panel
        const progressBars = targetPanel.querySelectorAll('.skill-bar-progress');
        progressBars.forEach(bar => {
          // Re-trigger CSS transition by reset-apply
          const prevWidth = bar.style.width;
          bar.style.width = '0';
          setTimeout(() => {
            bar.style.width = prevWidth;
          }, 50);
        });
      }
    });

    // Keyboard Navigation for Tabs
    btn.addEventListener('keydown', (e) => {
      let index = Array.from(tabButtons).indexOf(btn);
      let nextTab;

      if (e.key === 'ArrowRight' || e.key === 'Right') {
        nextTab = tabButtons[index + 1] || tabButtons[0];
      } else if (e.key === 'ArrowLeft' || e.key === 'Left') {
        nextTab = tabButtons[index - 1] || tabButtons[tabButtons.length - 1];
      }

      if (nextTab) {
        nextTab.focus();
        nextTab.click();
      }
    });
  });

  /* ==========================================================================
     NATIVE DIALOG MODALS & BACKDROP LIGHT DISMISS FALLBACK
     ========================================================================== */
  const modalTriggers = document.querySelectorAll('[data-modal]');
  
  modalTriggers.forEach(trigger => {
    trigger.addEventListener('click', () => {
      const dialogId = trigger.getAttribute('data-modal');
      const dialog = document.getElementById(dialogId);
      if (dialog) {
        dialog.showModal();
        document.body.style.overflow = 'hidden'; // Stop background scrolling
      }
    });
  });

  // Handle Dialog closing (cleanup background scrolling)
  const dialogs = document.querySelectorAll('dialog');
  dialogs.forEach(dialog => {
    dialog.addEventListener('close', () => {
      document.body.style.overflow = '';
    });

    // Fallback light-dismiss for browsers lacking native support (e.g. older Safari)
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dialog.addEventListener('click', (event) => {
        // Clicks targeting the dialog backdrop directly hit the dialog tag itself
        if (event.target !== dialog) return;

        const rect = dialog.getBoundingClientRect();
        const isWithinDialog = (
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width
        );

        if (!isWithinDialog) {
          dialog.close();
        }
      });
    }
  });

  /* ==========================================================================
     SCROLL PROGRESS / BACK-TO-TOP / SHRINKING HEADER FALLBACKS
     ========================================================================== */

  // 1. Scroll Progress Bar Fallback (Firefox etc.)
  if (!CSS.supports('animation-timeline', 'scroll()')) {
    const progressEl = document.getElementById('progress');
    if (progressEl) {
      window.addEventListener('scroll', () => {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrolled = window.scrollY;
        const percentage = docHeight > 0 ? scrolled / docHeight : 0;
        progressEl.style.transform = `scaleX(${percentage})`;
      });
    }
  }

  // 2. Shrinking Header Fallback
  if (!CSS.supports('(animation-timeline: scroll()) and (animation-range: 0% 100%)')) {
    const header = document.querySelector('.main-header');
    if (header) {
      window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
          header.style.paddingBlock = '0.8rem';
          header.style.backgroundColor = 'var(--bg-glass)';
          header.style.borderBottom = '1px solid var(--border-color)';
          header.style.boxShadow = '0 10px 30px -10px var(--shadow-color)';
          header.style.backdropFilter = 'blur(16px)';
          header.style.webkitBackdropFilter = 'blur(16px)';
        } else {
          header.style.paddingBlock = '1.5rem';
          header.style.backgroundColor = 'transparent';
          header.style.borderBottom = 'none';
          header.style.boxShadow = 'none';
          header.style.backdropFilter = 'none';
          header.style.webkitBackdropFilter = 'none';
        }
      });
    }
  }

  // 3. Back-to-Top Button Visibility Fallback
  const backToTopBtn = document.getElementById('back-to-top');
  
  if (backToTopBtn) {
    // Scroll click handler
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    const sentinel = document.getElementById('top-sentinel');
    const bodyScroller = document.body;

    if (sentinel) {
      const sentinelObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) {
            bodyScroller.classList.add('scrolled');
          } else {
            bodyScroller.classList.remove('scrolled');
          }
        });
      }, { root: null, threshold: 0 });

      sentinelObserver.observe(sentinel);
    }
  }

  // 4. Scroll Reveal Animations Fallback (IntersectionObserver for Firefox/Legacy)
  if (!CSS.supports('(animation-timeline: view()) and (animation-range: entry)')) {
    const revealElements = document.querySelectorAll('.scroll-reveal');
    
    revealElements.forEach(el => el.classList.add('js-reveal'));

    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('js-reveal-active');
          // Once animated, we don't need to observe it again
          revealObserver.unobserve(entry.target);
        }
      });
    }, { root: null, threshold: 0.15 });

    revealElements.forEach(el => revealObserver.observe(el));
  }

  /* ==========================================================================
     HERO INTERACTIVE PARTICLE CANVAS SYSTEM
     ========================================================================== */
  const canvas = document.getElementById('particle-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let particlesArray = [];
    let mouse = { x: null, y: null, radius: 120 };

    // Track mouse inputs
    window.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });

    window.addEventListener('mouseout', () => {
      mouse.x = null;
      mouse.y = null;
    });

    // Resize canvas
    function resizeCanvas() {
      canvas.width = canvas.parentElement.offsetWidth;
      canvas.height = canvas.parentElement.offsetHeight;
      initParticles();
    }
    window.addEventListener('resize', resizeCanvas);

    // Particle Object
    class Particle {
      constructor(x, y, directionX, directionY, size, color) {
        this.x = x;
        this.y = y;
        this.directionX = directionX;
        this.directionY = directionY;
        this.size = size;
        this.color = color;
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
        ctx.fillStyle = this.color;
        ctx.fill();
      }

      update() {
        // Bounce off canvas boundaries
        if (this.x > canvas.width || this.x < 0) {
          this.directionX = -this.directionX;
        }
        if (this.y > canvas.height || this.y < 0) {
          this.directionY = -this.directionY;
        }

        // Move particle
        this.x += this.directionX;
        this.y += this.directionY;

        // Interactive mouse interaction (attraction effect)
        if (mouse.x !== null && mouse.y !== null) {
          let dx = mouse.x - this.x;
          let dy = mouse.y - this.y;
          let distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance < mouse.radius) {
            // Pull gently towards mouse
            const force = (mouse.radius - distance) / mouse.radius;
            this.x += (dx / distance) * force * 1.5;
            this.y += (dy / distance) * force * 1.5;
          }
        }

        this.draw();
      }
    }

    // Initialize Particle Fleet
    function initParticles() {
      particlesArray = [];
      // Dynamic density based on canvas area
      const numberOfParticles = Math.min(100, Math.floor((canvas.width * canvas.height) / 12000));
      
      // Select stroke colors based on active theme
      const isLightTheme = document.documentElement.getAttribute('data-theme') === 'light';
      const color = isLightTheme ? 'rgba(179, 116, 21, 0.25)' : 'rgba(243, 181, 38, 0.2)';

      for (let i = 0; i < numberOfParticles; i++) {
        let size = Math.random() * 2 + 1;
        let x = Math.random() * (canvas.width - size * 2) + size;
        let y = Math.random() * (canvas.height - size * 2) + size;
        let directionX = (Math.random() - 0.5) * 0.4;
        let directionY = (Math.random() - 0.5) * 0.4;

        particlesArray.push(new Particle(x, y, directionX, directionY, size, color));
      }
    }

    // Draw lines connecting close particles
    function connect() {
      const isLightTheme = document.documentElement.getAttribute('data-theme') === 'light';
      const maxDistance = 120;
      
      for (let a = 0; a < particlesArray.length; a++) {
        for (let b = a; b < particlesArray.length; b++) {
          let dx = particlesArray[a].x - particlesArray[b].x;
          let dy = particlesArray[a].y - particlesArray[b].y;
          let distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < maxDistance) {
            // Opacity scales with proximity
            const opacity = 1 - (distance / maxDistance);
            ctx.strokeStyle = isLightTheme 
              ? `rgba(179, 116, 21, ${opacity * 0.15})`
              : `rgba(243, 181, 38, ${opacity * 0.12})`;
            
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
            ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
            ctx.stroke();
          }
        }
      }
    }

    // Canvas Loop
    function animate() {
      requestAnimationFrame(animate);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Update particles
      for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
      }
      connect();
    }

    // Run canvas initialization
    resizeCanvas();
    animate();

    // Re-initialize particles when theme toggles to fetch updated colors
    themeToggleBtn.addEventListener('click', () => {
      setTimeout(initParticles, 100);
    });
  }

  /* ==========================================================================
     CONTACT FORM HANDLING & TOASTER ALERT
     ========================================================================== */
  const contactForm = document.getElementById('contact-form');
  
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const inputs = contactForm.querySelectorAll('.form-input');
      let isValid = true;

      // Validate inputs
      inputs.forEach(input => {
        const formGroup = input.parentElement;
        if (!input.value.trim()) {
          formGroup.classList.add('invalid');
          isValid = false;
        } else if (input.type === 'email' && !validateEmail(input.value.trim())) {
          formGroup.classList.add('invalid');
          isValid = false;
        } else {
          formGroup.classList.remove('invalid');
        }
      });

      if (isValid) {
        const submitBtn = document.getElementById('form-submit');
        const submitText = submitBtn.querySelector('span');
        
        // Disable and show spinner state
        submitBtn.disabled = true;
        submitText.textContent = 'Sending...';

        // Simulate network API transmission
        setTimeout(() => {
          showToast('Message sent successfully! Deepan will get back to you shortly.');
          contactForm.reset();
          
          // Re-enable submit button
          submitBtn.disabled = false;
          submitText.textContent = 'Send Message';
          
          // Reset labels floating status
          inputs.forEach(input => {
            input.parentElement.classList.remove('invalid');
          });
        }, 1500);
      }
    });

    // Remove invalid triggers when user starts keying details
    const formInputs = contactForm.querySelectorAll('.form-input');
    formInputs.forEach(input => {
      input.addEventListener('input', () => {
        input.parentElement.classList.remove('invalid');
      });
    });
  }

  // Helper validation tools
  function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }

  // Toaster Notifications Utility
  function showToast(message) {
    // Create toaster box container if not yet in DOM
    let toaster = document.getElementById('toast-box');
    if (!toaster) {
      toaster = document.createElement('div');
      toaster.id = 'toast-box';
      // Style toast box
      Object.assign(toaster.style, {
        position: 'fixed',
        bottom: '2rem',
        left: '50%',
        transform: 'translateX(-50%) translateY(100px)',
        backgroundColor: 'var(--bg-secondary)',
        border: '1px solid var(--accent-cyan)',
        borderRadius: '8px',
        padding: '1rem 2rem',
        color: 'var(--text-primary)',
        boxShadow: 'var(--shadow-lg), var(--shadow-glow)',
        zIndex: '10000',
        transition: 'transform var(--transition-medium) ease, opacity var(--transition-medium)',
        opacity: '0',
        fontWeight: '600',
        fontSize: '0.9rem',
        textAlign: 'center',
        maxWidth: '90%',
        pointerEvents: 'none'
      });
      document.body.appendChild(toaster);
    }

    toaster.textContent = message;
    
    // Slide Up / Show
    setTimeout(() => {
      toaster.style.transform = 'translateX(-50%) translateY(0)';
      toaster.style.opacity = '1';
    }, 100);

    // Slide Down / Hide
    setTimeout(() => {
      toaster.style.transform = 'translateX(-50%) translateY(100px)';
      toaster.style.opacity = '0';
    }, 4500);
  }
});
