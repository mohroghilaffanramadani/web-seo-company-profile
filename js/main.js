/**
 * Nexus Digital Solutions - Main JavaScript
 * Version: 3.1.0 - Improved Navigation & Mobile
 * Description: Modular, performance-optimized JavaScript with active navigation
 * Author: Web Developer & SEO Specialist
 */

(function() {
    'use strict';
    
    // ==========================================================================
    // Configuration & Constants
    // ==========================================================================
    
    const CONFIG = {
        debounceDelay: 100,
        scrollThreshold: 100,
        animationOffset: 100,
        localStorageKey: 'nexus-theme',
        formValidationRules: {
            name: {
                minLength: 2,
                maxLength: 100
            },
            email: {
                regex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
            },
            message: {
                minLength: 10,
                maxLength: 2000
            }
        }
    };
    
    // ==========================================================================
    // DOM Elements Cache
    // ==========================================================================
    
    const elements = {
        body: document.body,
        navbar: document.querySelector('.navbar'),
        navbarToggle: document.querySelector('.navbar__toggle'),
        navbarMobile: document.querySelector('.navbar__mobile'),
        themeToggle: document.querySelector('.theme-toggle'),
        backToTop: document.querySelector('.back-to-top'),
        contactForm: document.getElementById('contact-form'),
        loadingOverlay: document.querySelector('.loading-overlay'),
        currentYear: document.getElementById('current-year'),
        navLinks: document.querySelectorAll('.navbar__link, .navbar__mobile-link')
    };
    
    // ==========================================================================
    // State Management
    // ==========================================================================
    
    const state = {
        isMobileMenuOpen: false,
        isScrolled: false,
        currentTheme: 'light',
        isFormSubmitting: false,
        currentSection: 'home'
    };
    
    // ==========================================================================
    // Utility Functions
    // ==========================================================================
    
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
    
    function isInViewport(element, offset = 0) {
        const rect = element.getBoundingClientRect();
        return (
            rect.top <= (window.innerHeight || document.documentElement.clientHeight) - offset &&
            rect.bottom >= offset
        );
    }
    
    function isValidEmail(email) {
        return CONFIG.formValidationRules.email.regex.test(email);
    }
    
    function showError(fieldId, message) {
        const errorElement = document.getElementById(`${fieldId}-error`);
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.classList.add('form__error--visible');
        }
    }
    
    function hideError(fieldId) {
        const errorElement = document.getElementById(`${fieldId}-error`);
        if (errorElement) {
            errorElement.textContent = '';
            errorElement.classList.remove('form__error--visible');
        }
    }
    
    function showSuccess() {
        const successElement = document.getElementById('form-success');
        if (successElement) {
            successElement.classList.add('form__success--visible');
            setTimeout(() => {
                successElement.classList.remove('form__success--visible');
            }, 5000);
        }
    }
    
    // ==========================================================================
    // ACTIVE NAVIGATION MANAGEMENT
    // ==========================================================================
    
    function updateActiveNav() {
        const sections = document.querySelectorAll('section[id]');
        const scrollPos = window.scrollY + 100;
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            const sectionId = section.getAttribute('id');
            
            if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
                state.currentSection = sectionId;
                
                // Update desktop navigation
                elements.navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
                
                // Update mobile navigation
                const mobileLinks = document.querySelectorAll('.navbar__mobile-link');
                mobileLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }
    
    // ==========================================================================
    // Theme Management
    // ==========================================================================
    
    function initTheme() {
        const savedTheme = localStorage.getItem(CONFIG.localStorageKey);
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        
        if (savedTheme) {
            state.currentTheme = savedTheme;
        } else if (systemPrefersDark) {
            state.currentTheme = 'dark';
        }
        
        applyTheme();
    }
    
    function applyTheme() {
        elements.body.setAttribute('data-theme', state.currentTheme);
        localStorage.setItem(CONFIG.localStorageKey, state.currentTheme);
    }
    
    function toggleTheme() {
        state.currentTheme = state.currentTheme === 'light' ? 'dark' : 'light';
        applyTheme();
    }
    
    // ==========================================================================
    // Navigation & Scrolling
    // ==========================================================================
    
    function initSmoothScroll() {
        document.querySelectorAll('a[data-scroll]').forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                const targetId = this.getAttribute('href');
                if (targetId.startsWith('#')) {
                    const targetElement = document.querySelector(targetId);
                    if (targetElement) {
                        // Close mobile menu if open
                        if (state.isMobileMenuOpen) {
                            toggleMobileMenu();
                        }
                        
                        // Smooth scroll to target
                        const headerHeight = elements.navbar.offsetHeight;
                        const targetPosition = targetElement.offsetTop - headerHeight;
                        
                        window.scrollTo({
                            top: targetPosition,
                            behavior: 'smooth'
                        });
                        
                        // Update URL without page reload
                        history.pushState(null, null, targetId);
                    }
                }
            });
        });
    }
    
    function toggleMobileMenu() {
        state.isMobileMenuOpen = !state.isMobileMenuOpen;
        
        elements.navbarToggle.classList.toggle('navbar__toggle--active', state.isMobileMenuOpen);
        elements.navbarMobile.classList.toggle('navbar__mobile--active', state.isMobileMenuOpen);
        
        // Prevent body scroll when menu is open
        if (state.isMobileMenuOpen) {
            elements.body.style.overflow = 'hidden';
            elements.body.style.position = 'fixed';
            elements.body.style.width = '100%';
        } else {
            elements.body.style.overflow = '';
            elements.body.style.position = '';
            elements.body.style.width = '';
        }
    }
    
    function handleScroll() {
        const scrollPosition = window.scrollY;
        
        // Update navbar state
        state.isScrolled = scrollPosition > CONFIG.scrollThreshold;
        elements.navbar.classList.toggle('navbar--scrolled', state.isScrolled);
        
        // Show/hide back-to-top button
        elements.backToTop.classList.toggle('back-to-top--visible', scrollPosition > 500);
        
        // Update active navigation
        updateActiveNav();
    }
    
    // ==========================================================================
    // Form Handling
    // ==========================================================================
    
    function validateField(field) {
        const fieldId = field.id;
        const value = field.value.trim();
        
        hideError(fieldId);
        
        switch (fieldId) {
            case 'name':
                if (!value) {
                    showError(fieldId, 'Name is required');
                    return false;
                }
                if (value.length < CONFIG.formValidationRules.name.minLength) {
                    showError(fieldId, `Name must be at least ${CONFIG.formValidationRules.name.minLength} characters`);
                    return false;
                }
                break;
                
            case 'email':
                if (!value) {
                    showError(fieldId, 'Email is required');
                    return false;
                }
                if (!isValidEmail(value)) {
                    showError(fieldId, 'Please enter a valid email address');
                    return false;
                }
                break;
                
            case 'message':
                if (!value) {
                    showError(fieldId, 'Message is required');
                    return false;
                }
                if (value.length < CONFIG.formValidationRules.message.minLength) {
                    showError(fieldId, `Message must be at least ${CONFIG.formValidationRules.message.minLength} characters`);
                    return false;
                }
                break;
        }
        
        return true;
    }
    
    function handleFormSubmit(e) {
        e.preventDefault();
        
        if (state.isFormSubmitting) return;
        
        // Validate all fields
        const fields = ['name', 'email', 'message'];
        let isValid = true;
        
        fields.forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (field && !validateField(field)) {
                isValid = false;
            }
        });
        
        if (!isValid) {
            return;
        }
        
        // Simulate form submission
        state.isFormSubmitting = true;
        
        // Show loading state
        const submitBtn = e.target.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
        submitBtn.disabled = true;
        
        // In a real application, you would send the data to a server here
        setTimeout(() => {
            showSuccess();
            e.target.reset();
            
            // Reset button state
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
            
            state.isFormSubmitting = false;
        }, 1500);
    }
    
    function initFormValidation() {
        if (!elements.contactForm) return;
        
        // Real-time validation on blur
        const fields = ['name', 'email', 'message'];
        fields.forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (field) {
                field.addEventListener('blur', () => validateField(field));
                field.addEventListener('input', () => hideError(fieldId));
            }
        });
        
        // Form submission
        elements.contactForm.addEventListener('submit', handleFormSubmit);
    }
    
    // ==========================================================================
    // Animations & Interactions
    // ==========================================================================
    
    function initScrollAnimations() {
        const animatedElements = document.querySelectorAll('.about__card, .service-card, .portfolio-card, .testimonial-card, .blog-card, .why-us__item');
        
        function checkAnimations() {
            animatedElements.forEach((element, index) => {
                if (isInViewport(element, CONFIG.animationOffset)) {
                    setTimeout(() => {
                        element.classList.add('animate-in');
                    }, index * 100);
                }
            });
        }
        
        // Check on load and scroll
        checkAnimations();
        window.addEventListener('scroll', debounce(checkAnimations, CONFIG.debounceDelay));
    }
    
    function initLazyLoading() {
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        if (img.dataset.src) {
                            img.src = img.dataset.src;
                            img.removeAttribute('data-src');
                        }
                        imageObserver.unobserve(img);
                    }
                });
            });
            
            document.querySelectorAll('img[data-src]').forEach(img => imageObserver.observe(img));
        }
    }
    
    // ==========================================================================
    // MOBILE OPTIMIZATIONS
    // ==========================================================================
    
    function handleResize() {
        // Close mobile menu if resizing to desktop
        if (window.innerWidth > 1024 && state.isMobileMenuOpen) {
            toggleMobileMenu();
        }
        
        // Adjust animation offset for mobile
        CONFIG.animationOffset = window.innerWidth < 768 ? 50 : 100;
    }
    
    function initTouchEvents() {
        // Add touch feedback for mobile buttons
        document.querySelectorAll('.btn, .navbar__mobile-link').forEach(button => {
            button.addEventListener('touchstart', function() {
                this.classList.add('touch-active');
            });
            
            button.addEventListener('touchend', function() {
                this.classList.remove('touch-active');
            });
        });
    }
    
    // ==========================================================================
    // Initialization
    // ==========================================================================
    
    function init() {
        // Set current year in footer
        if (elements.currentYear) {
            elements.currentYear.textContent = new Date().getFullYear();
        }
        
        // Set dynamic year in about section
        const dynamicYearElements = document.querySelectorAll('.dynamic-year');
        dynamicYearElements.forEach(el => {
            el.textContent = new Date().getFullYear();
        });
        
        // Initialize modules
        initTheme();
        initSmoothScroll();
        initFormValidation();
        initScrollAnimations();
        initLazyLoading();
        initTouchEvents();
        
        // Event listeners
        elements.navbarToggle?.addEventListener('click', toggleMobileMenu);
        elements.themeToggle?.addEventListener('click', toggleTheme);
        elements.backToTop?.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
        
        // Close mobile menu when clicking outside
        document.addEventListener('click', (e) => {
            if (state.isMobileMenuOpen && 
                !elements.navbar.contains(e.target) && 
                !elements.navbarMobile.contains(e.target)) {
                toggleMobileMenu();
            }
        });
        
        // Close mobile menu when clicking ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && state.isMobileMenuOpen) {
                toggleMobileMenu();
            }
        });
        
        // Handle scroll events
        window.addEventListener('scroll', debounce(handleScroll, CONFIG.debounceDelay));
        handleScroll(); // Initial check
        
        // Handle window resize
        window.addEventListener('resize', debounce(handleResize, CONFIG.debounceDelay));
        
        // Handle page load
        window.addEventListener('load', () => {
            // Hide loading overlay
            if (elements.loadingOverlay) {
                setTimeout(() => {
                    elements.loadingOverlay.classList.add('loading-overlay--hidden');
                    
                    // Remove from DOM after animation
                    setTimeout(() => {
                        if (elements.loadingOverlay.parentNode) {
                            elements.loadingOverlay.remove();
                        }
                    }, 500);
                }, 500);
            }
            
            // Initialize active navigation based on URL hash
            if (window.location.hash) {
                const targetElement = document.querySelector(window.location.hash);
                if (targetElement) {
                    setTimeout(() => {
                        const headerHeight = elements.navbar.offsetHeight;
                        window.scrollTo({
                            top: targetElement.offsetTop - headerHeight,
                            behavior: 'smooth'
                        });
                    }, 100);
                }
            }
        });
        
        // Handle beforeunload for form submission warning
        window.addEventListener('beforeunload', (e) => {
            if (state.isFormSubmitting) {
                e.preventDefault();
                e.returnValue = '';
            }
        });
        
        console.log('Nexus Digital Solutions - Website initialized successfully');
    }
    
    // ==========================================================================
    // Public API
    // ==========================================================================
    
    window.Nexus = {
        toggleTheme,
        toggleMobileMenu,
        validateField,
        updateActiveNav
    };
    
    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();