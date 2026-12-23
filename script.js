/**
 * ==========================================================================
 * MATTHEW INKSPIRE | CLIENT-SIDE ENGINE (script.js)
 * Website interactions, accessibility and inquiry form handling.
 * Vanilla JavaScript. No external libraries or frameworks.
 * ==========================================================================
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {

  // 1. ACCESSIBILITY & MOTION PREFERENCES
  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;


  // --------------------------------------------------------------------------
  // 2. STICKY HEADER & SCROLL BEHAVIOR
  // --------------------------------------------------------------------------

  const siteHeader = document.getElementById('site-header');
  let ticking = false;

  const updateHeaderOnScroll = () => {
    if (!siteHeader) {
      ticking = false;
      return;
    }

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

  // Initial header check on page load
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

    document.body.style.overflow = 'hidden';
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

      const isExpanded =
        mobileToggle.getAttribute('aria-expanded') === 'true';

      if (isExpanded) {
        closeMobileMenu();
      } else {
        openMobileMenu();
      }
    });

    // Close the drawer when a navigation link is selected
    mobileLinks.forEach(link => {
      link.addEventListener('click', closeMobileMenu);
    });

    // Close the drawer with the Escape key
    document.addEventListener('keydown', (e) => {
      if (
        e.key === 'Escape' &&
        mobileMenu.classList.contains('is-open')
      ) {
        closeMobileMenu();
        mobileToggle.focus();
      }
    });

    // Close the drawer when clicking outside it
    document.addEventListener('click', (e) => {
      if (
        mobileMenu.classList.contains('is-open') &&
        !mobileMenu.contains(e.target) &&
        !mobileToggle.contains(e.target)
      ) {
        closeMobileMenu();
      }
    });
  }


  // --------------------------------------------------------------------------
  // 4. ACTIVE NAVIGATION STATE HIGHLIGHTER
  // --------------------------------------------------------------------------

  const currentPath = window.location.pathname;

  const pageFilename = decodeURIComponent(
    currentPath.substring(currentPath.lastIndexOf('/') + 1)
  ) || 'index.html';

  const navLinks = document.querySelectorAll(
    '.nav-link, .mobile-nav-link'
  );

  navLinks.forEach(link => {
    const href = decodeURIComponent(
      link.getAttribute('href') || ''
    );

    if (
      href === pageFilename ||
      (pageFilename === '' && href === 'index.html')
    ) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    } else if (
      link.getAttribute('aria-current') === 'page' &&
      href !== pageFilename
    ) {
      link.classList.remove('active');
      link.removeAttribute('aria-current');
    }
  });


  // --------------------------------------------------------------------------
  // 5. SCROLL-TRIGGERED REVEAL ANIMATIONS
  // --------------------------------------------------------------------------

  const revealElements = document.querySelectorAll('[data-reveal]');

  if (
    prefersReducedMotion ||
    !('IntersectionObserver' in window)
  ) {

    // Reveal elements immediately when motion is reduced
    // or IntersectionObserver is unavailable.
    revealElements.forEach(element => {
      element.classList.add('is-revealed');
    });

  } else {

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {

        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });

      },
      {
        root: null,
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    revealElements.forEach(element => {
      revealObserver.observe(element);
    });
  }


  // --------------------------------------------------------------------------
  // 6. ACCESSIBLE FAQ ACCORDION
  // --------------------------------------------------------------------------

  const faqButtons = document.querySelectorAll('.faq-question');

  faqButtons.forEach(button => {

    button.addEventListener('click', () => {

      const parentItem = button.closest('.faq-item');
      const answerPanel = button.nextElementSibling;

      // Stop if the expected FAQ structure is missing
      if (!parentItem || !answerPanel) return;

      const isExpanded =
        button.getAttribute('aria-expanded') === 'true';

      if (isExpanded) {

        // Close the answer
        button.setAttribute('aria-expanded', 'false');

        parentItem.classList.remove('is-open');

        answerPanel.style.maxHeight = '0px';

        setTimeout(() => {
          if (!parentItem.classList.contains('is-open')) {
            answerPanel.setAttribute('hidden', '');
          }
        }, 300);

      } else {

        // Open the answer
        button.setAttribute('aria-expanded', 'true');

        parentItem.classList.add('is-open');

        answerPanel.removeAttribute('hidden');

        answerPanel.style.maxHeight =
          `${answerPanel.scrollHeight}px`;
      }

    });

  });


  // --------------------------------------------------------------------------
  // 7. BACK-TO-TOP BUTTON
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
  // 9. FORMSPREE INQUIRY FORM
  // VALIDATION, AJAX SUBMISSION & FEEDBACK
  // --------------------------------------------------------------------------

  const contactForm =
    document.getElementById('formspree-inquiry-form') ||
    document.getElementById('inquiry-form');

  const formStatus = document.getElementById('form-status');

  const fallbackEmail = 'matthew@matthewinkspire.com';


  // Reusable function for displaying form messages safely
  const showFormMessage = (type, heading, message, includeEmail = false, emphasis = null) => {

    if (!formStatus) return;

    formStatus.className = `form-status status-${type}`;

    formStatus.replaceChildren();

    const headingElement = document.createElement('strong');
    headingElement.textContent = heading;

    const messageElement = document.createElement('p');
    if (emphasis) {
  const nameBold = document.createElement('strong');
  nameBold.textContent = emphasis.name;

  const emailBold = document.createElement('strong');
  emailBold.textContent = emphasis.email;

  messageElement.append(
    'Thank you, ',
    nameBold,
    ". Your inquiry has been submitted successfully. We'll review your project and get back to you at ",
    emailBold,
    '.'
  );
} else {
  messageElement.textContent = message;
}

    formStatus.appendChild(headingElement);
    formStatus.appendChild(messageElement);

    if (includeEmail) {

      const fallbackText = document.createElement('p');
      fallbackText.textContent =
        'You can also send your project inquiry directly to ';

      const emailLink = document.createElement('a');

      emailLink.href = `mailto:${fallbackEmail}`;
      emailLink.textContent = fallbackEmail;

      emailLink.style.textDecoration = 'underline';
      emailLink.style.fontWeight = '700';
      emailLink.style.color = 'inherit';

      fallbackText.appendChild(emailLink);
      fallbackText.appendChild(document.createTextNode('.'));

      formStatus.appendChild(fallbackText);
    }

    formStatus.style.display = 'block';
  };


  if (contactForm) {

    contactForm.addEventListener('submit', async (e) => {

      e.preventDefault();


      // Reset previous feedback
      if (formStatus) {
        formStatus.className = 'form-status';
        formStatus.style.display = 'none';
        formStatus.replaceChildren();
      }


      // Collect form fields
      const nameInput = document.getElementById('full-name');

      const emailInput = document.getElementById('email-address');

      const genreInput = document.getElementById('book-genre');

      const serviceSelect = document.getElementById('service-type');

      const detailsInput = document.getElementById('project-description');


      // ----------------------------------------------------------------------
      // FORM VALIDATION
      // ----------------------------------------------------------------------

      let errorMessage = '';
      let invalidField = null;


      // Validate full name
      if (
        !nameInput ||
        nameInput.value.trim().length < 2
      ) {

        errorMessage = 'Please provide your full name.';
        invalidField = nameInput;

      }


      // Validate email address
      else if (
        !emailInput ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
          emailInput.value.trim()
        )
      ) {

        errorMessage =
          'Please provide a valid email address so we can reply to you.';

        invalidField = emailInput;

      }


      // Validate book genre
      else if (
        !genreInput ||
        genreInput.value.trim().length < 2
      ) {

        errorMessage =
          'Please mention your book genre or literary category.';

        invalidField = genreInput;

      }


      // Validate selected service
      else if (
        !serviceSelect ||
        serviceSelect.value.trim() === ''
      ) {

        errorMessage =
          "Please select the service you're interested in.";

        invalidField = serviceSelect;

      }


      // Validate project description
      else if (
        !detailsInput ||
        detailsInput.value.trim().length < 20
      ) {

        errorMessage =
          'Please provide a brief description of your project (at least 20 characters).';

        invalidField = detailsInput;

      }


      // Display validation error and stop submission
      if (errorMessage) {

        showFormMessage(
          'error',
          'Please Check Your Inquiry',
          errorMessage
        );

        if (invalidField) {
          invalidField.focus();
        }

        return;
      }


      // ----------------------------------------------------------------------
      // PREPARE FORM SUBMISSION
      // ----------------------------------------------------------------------

      const submitBtn = contactForm.querySelector(
        'button[type="submit"]'
      );

      const originalBtnHTML = submitBtn
        ? submitBtn.innerHTML
        : '';

      // Store these before resetting the form
      const submittedName = nameInput.value.trim();

      const submittedEmail = emailInput.value.trim();


      // Prevent repeated submissions while processing
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML =
          '<span>Sending Your Inquiry...</span>';
      }

      const formData = new FormData(contactForm);


      // ----------------------------------------------------------------------
      // SEND INQUIRY TO FORMSPREE
      // ----------------------------------------------------------------------

      try {

        const response = await fetch(contactForm.action, {

          method: 'POST',

          body: formData,

          headers: {
            'Accept': 'application/json'
          }

        });


        // --------------------------------------------------------------------
        // SUCCESSFUL SUBMISSION
        // --------------------------------------------------------------------

        if (response.ok) {

          showFormMessage(
            'success',
            'Inquiry Submitted Successfully!',
            '',
            false,
            {
            name: submittedName,
            email: submittedEmail
            }
          );

          // Clear the form after successful submission
          contactForm.reset();

        }


        // --------------------------------------------------------------------
        // FORMSPREE RETURNED AN ERROR
        // --------------------------------------------------------------------

        else {

          let serviceErrorMessage =
            'There was a problem submitting your inquiry. Please try again.';

          // Some server responses may not contain valid JSON
          try {

            const responseData = await response.json();

            if (
              responseData &&
              Array.isArray(responseData.errors) &&
              responseData.errors.length > 0
            ) {

              serviceErrorMessage = responseData.errors
                .map(error => error.message)
                .filter(Boolean)
                .join(', ');

            }

          } catch (parseError) {

            // Keep the general error message if JSON parsing fails
          }


          showFormMessage(
            'error',
            'Submission Error',
            serviceErrorMessage,
            true
          );

        }


      } catch (networkError) {

        // --------------------------------------------------------------------
        // NETWORK OR CONNECTION FAILURE
        // --------------------------------------------------------------------

        showFormMessage(
          'error',
          'Connection Error',
          'We could not connect to the inquiry submission service. Please check your internet connection and try again.',
          true
        );

      } finally {

        // --------------------------------------------------------------------
        // RESTORE SUBMIT BUTTON
        // --------------------------------------------------------------------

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

      if (!targetId || targetId === '#') return;

      const targetElement = document.querySelector(targetId);

      if (targetElement) {

        e.preventDefault();

        const headerOffset = 80;

        const elementPosition =
          targetElement.getBoundingClientRect().top;

        const offsetPosition =
          elementPosition + window.pageYOffset - headerOffset;

        window.scrollTo({

          top: offsetPosition,

          behavior: prefersReducedMotion ? 'auto' : 'smooth'

        });

      }

    });

  });

});