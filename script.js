/**
 * ==========================================================================
 * MATTHEW INKSPIRE | CLIENT-SIDE ENGINE (script.js)
 * High-performance, vanilla JavaScript interactions and animation system.
 * Zero external libraries or frameworks.
 * ==========================================================================
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
  // 1. Accessibility & Motion Preferences Check
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --------------------------------------------------------------------------
  // 2. STICKY HEADER & SCROLL BEHAVIOR
  // --------------------------------------------------------------------------
  const siteHeader = document.getElementById('site-header');
  let ticking = false;

  const updateHeaderOnScroll = () => {
    if (!siteHeader) return;
    
    if (window.scrollY > 40) {
      siteHeader.classList.add('is-scrolled');
    } else {
      siteHeader.classList.remove('is-scrolled');
    }
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(updateHeaderOnScroll);
      ticking = true;
    }
  }, { passive: true });
  
  // Initial run on page load
  updateHeaderOnScroll();

  // --------------------------------------------------------------------------
  // 3. RESPONSIVE MOBILE NAVIGATION DRAWER
  // --------------------------------------------------------------------------
  const mobileToggle = document.getElementById('mobile-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  const openMobileMenu = () => {
    if (!mobileToggle || !mobileMenu) return;
    mobileToggle.classList.add('is-active');
    mobileToggle.setAttribute('aria-expanded', 'true');
    mobileMenu.classList.add('is-open');
    mobileMenu.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
  };

  const closeMobileMenu = () => {
    if (!mobileToggle || !mobileMenu) return;
    mobileToggle.classList.remove('is-active');
    mobileToggle.setAttribute('aria-expanded', 'false');
    mobileMenu.classList.remove('is-open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  if (mobileToggle && mobileMenu) {
    mobileToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const isExpanded = mobileToggle.getAttribute('aria-expanded') === 'true';
      if (isExpanded) {
        closeMobileMenu();
      } else {
        openMobileMenu();
      }
    });

    // Close when clicking any mobile navigation link
    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        closeMobileMenu();
      });
    });

    // Close mobile menu on Escape key press
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
        closeMobileMenu();
        mobileToggle.focus();
      }
    });

    // Close when clicking outside of the drawer
    document.addEventListener('click', (e) => {
      if (mobileMenu.classList.contains('is-open') && 
          !mobileMenu.contains(e.target) && 
          !mobileToggle.contains(e.target)) {
        closeMobileMenu();
      }
    });
  }

  // --------------------------------------------------------------------------
  // 4. ACTIVE NAVIGATION STATE HIGHLIGHTER
  // --------------------------------------------------------------------------
  const currentPath = window.location.pathname;
  const pageFilename = decodeURIComponent(currentPath.substring(currentPath.lastIndexOf('/') + 1)) || 'index.html';
  
  const navLinks = document.querySelectorAll('.nav-link, .mobile-nav-link');
  navLinks.forEach(link => {
    const href = decodeURIComponent(link.getAttribute('href') || '');
    if (href === pageFilename || (pageFilename === '' && href === 'index.html')) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    } else if (link.getAttribute('aria-current') === 'page' && href !== pageFilename) {
      link.classList.remove('active');
      link.removeAttribute('aria-current');
    }
  });

  // --------------------------------------------------------------------------
  // 5. SCROLL-TRIGGERED REVEAL ANIMATIONS (INTERSECTION OBSERVER)
  // --------------------------------------------------------------------------
  const revealElements = document.querySelectorAll('[data-reveal]');

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    // If user prefers reduced motion or browser doesn't support observer, reveal instantly
    revealElements.forEach(el => el.classList.add('is-revealed'));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target); // Reveal once
        }
      });
    }, {
      root: null,
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));
  }

  // --------------------------------------------------------------------------
  // 6. ACCESSIBLE FAQ ACCORDION COMPONENT
  // --------------------------------------------------------------------------
  const faqButtons = document.querySelectorAll('.faq-question');

  faqButtons.forEach(button => {
    button.addEventListener('click', () => {
      const parentItem = button.closest('.faq-item');
      const answerPanel = button.nextElementSibling;
      const isExpanded = button.getAttribute('aria-expanded') === 'true';

      // Toggle state of clicked accordion
      if (isExpanded) {
        button.setAttribute('aria-expanded', 'false');
        parentItem.classList.remove('is-open');
        answerPanel.style.maxHeight = '0px';
        setTimeout(() => {
          if (!parentItem.classList.contains('is-open')) {
            answerPanel.setAttribute('hidden', '');
          }
        }, 300);
      } else {
        button.setAttribute('aria-expanded', 'true');
        parentItem.classList.add('is-open');
        answerPanel.removeAttribute('hidden');
        answerPanel.style.maxHeight = `${answerPanel.scrollHeight}px`;
      }
    });
  });

  // --------------------------------------------------------------------------
  // 7. BACK-TO-TOP BUTTON SMOOTH SCROLL
  // --------------------------------------------------------------------------
  const backToTopBtn = document.getElementById('back-to-top');
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });
  }

  // --------------------------------------------------------------------------
  // 8. DYNAMIC COPYRIGHT YEAR
  // --------------------------------------------------------------------------
  const yearElement = document.getElementById('current-year');
  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  // --------------------------------------------------------------------------
  // 9. FORMSPREE AJAX INQUIRY SUBMISSION WITH CLIENT-SIDE VALIDATION
  // --------------------------------------------------------------------------
  const contactForm = document.getElementById('formspree-inquiry-form') || document.getElementById('inquiry-form');
  const formStatus = document.getElementById('form-status');

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      // Reset feedback container
      if (formStatus) {
        formStatus.className = 'form-status';
        formStatus.style.display = 'none';
        formStatus.textContent = '';
      }

      // Collect form field elements
      const nameInput = document.getElementById('full-name');
      const emailInput = document.getElementById('email-address');
      const genreInput = document.getElementById('book-genre');
      const serviceSelect = document.getElementById('service-type');
      const detailsInput = document.getElementById('project-description');

      // Validation flags
      let isValid = true;
      let errorMessage = '';

      // Validate Full Name
      if (!nameInput || nameInput.value.trim().length < 2) {
        isValid = false;
        errorMessage = 'Please provide your full name.';
        nameInput?.focus();
      }
      // Validate Email Address
      else if (!emailInput || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value.trim())) {
        isValid = false;
        errorMessage = 'Please provide a valid email address so Matthew can reply to you.';
        emailInput?.focus();
      }
      // Validate Genre
      else if (!genreInput || genreInput.value.trim().length < 2) {
        isValid = false;
        errorMessage = 'Please mention your book genre or literary category.';
        genreInput?.focus();
      }
      // Validate Service Selection
      else if (!serviceSelect || serviceSelect.value === '') {
        isValid = false;
        errorMessage = 'Please choose a primary service or package requirement.';
        serviceSelect?.focus();
      }
      // Validate Project Description (minimum 20 characters)
      else if (!detailsInput || detailsInput.value.trim().length < 20) {
        isValid = false;
        errorMessage = 'Please provide a brief description of your project (minimum 20 characters).';
        detailsInput?.focus();
      }

      // If client-side validation fails, show error and stop
      if (!isValid) {
        if (formStatus) {
          formStatus.className = 'form-status status-error';
          formStatus.textContent = errorMessage;
          formStatus.style.display = 'block';
        }
        return;
      }

      // Submit form via AJAX to Formspree endpoint
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalBtnHTML = submitBtn ? submitBtn.innerHTML : '';

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span>Sending Your Inquiry...</span>';
      }

      const formData = new FormData(contactForm);

      try {
        const response = await fetch(contactForm.action, {
          method: 'POST',
          body: formData,
          headers: {
            'Accept': 'application/json'
          }
        });

        if (response.ok) {
          // Success Feedback
          if (formStatus) {
            formStatus.className = 'form-status status-success';
            formStatus.innerHTML = `
              <strong>Inquiry Received Successfully!</strong><br>
              Thank you, <strong>${nameInput.value.trim()}</strong>. Your manuscript details have been delivered to Matthew. 
              He will personally review your project and reply to <strong>${emailInput.value.trim()}</strong> promptly.
            `;
            formStatus.style.display = 'block';
          }

          // Reset the form fields
          contactForm.reset();
        } else {
          // Formspree returned an error response
          const responseData = await response.json();
          let serviceErrorMessage = 'There was a problem submitting your form. Please try again.';
          if (responseData && responseData.errors && responseData.errors.length > 0) {
            serviceErrorMessage = responseData.errors.map(err => err.message).join(', ');
          }

          if (formStatus) {
            formStatus.className = 'form-status status-error';
            formStatus.innerHTML = `
              <strong>Submission Error:</strong> ${serviceErrorMessage}<br>
              You can also email your project details directly to 
              <a href="mailto:matthew.inkspire0@gmail.com" style="text-decoration: underline; font-weight: 700; color: inherit;">
                matthew.inkspire0@gmail.com
              </a>.
            `;
            formStatus.style.display = 'block';
          }
        }
      } catch (networkError) {
        // Network or connection failure
        if (formStatus) {
          formStatus.className = 'form-status status-error';
          formStatus.innerHTML = `
            <strong>Network Error:</strong> Unable to connect to the submission server.<br>
            Please check your internet connection or email Matthew directly at 
            <a href="mailto:matthew.inkspire0@gmail.com" style="text-decoration: underline; font-weight: 700; color: inherit;">
              matthew.inkspire0@gmail.com
            </a>.
          `;
          formStatus.style.display = 'block';
        }
      } finally {
        // Restore submit button
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHTML;
        }
      }
    });
  }

  // --------------------------------------------------------------------------
  // 10. SMOOTH INTERNAL HASH NAVIGATION
  // --------------------------------------------------------------------------
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        const headerOffset = 80;
        const elementPosition = targetElement.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: prefersReducedMotion ? 'auto' : 'smooth'
        });
      }
    });
  });
});