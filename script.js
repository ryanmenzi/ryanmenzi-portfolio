document.addEventListener('DOMContentLoaded', () => {
    const greetingElement = document.querySelector('.greeting-text');
    
    if (greetingElement) {
        try {
            const languages = JSON.parse(greetingElement.getAttribute('data-languages'));
            let currentLangIndex = 0;
            let charIndex = 0;
            let isDeleting = false;
            let typingDelay = 150;
            const erasingDelay = 100;
            const newTextDelay = 2000; // Delay before starting to erase
            
            function type() {
                const currentText = languages[currentLangIndex];
                
                if (isDeleting) {
                    greetingElement.textContent = currentText.substring(0, charIndex - 1);
                    charIndex--;
                    typingDelay = erasingDelay;
                } else {
                    greetingElement.textContent = currentText.substring(0, charIndex + 1);
                    charIndex++;
                    typingDelay = 150; // Randomize typing speed slightly for realism if wanted
                }
                
                if (!isDeleting && charIndex === currentText.length) {
                    // Pause at the end of the word
                    isDeleting = true;
                    setTimeout(type, newTextDelay);
                } else if (isDeleting && charIndex === 0) {
                    isDeleting = false;
                    currentLangIndex++;
                    if (currentLangIndex >= languages.length) {
                        currentLangIndex = 0;
                    }
                    setTimeout(type, typingDelay + 200);
                } else {
                    setTimeout(type, typingDelay);
                }
            }
            
            // Start the typing effect
            setTimeout(type, newTextDelay + 250);
            
        } catch (e) {
            console.error("Failed to parse languages data", e);
        }
    }

    // Invert Colors Logic
    const invertToggle = document.getElementById('invert-toggle');
    if (invertToggle) {
        invertToggle.addEventListener('click', (e) => {
            e.preventDefault();
            let activeScheme = document.documentElement.style.colorScheme;
            if (!activeScheme || activeScheme === 'light dark') {
                const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                activeScheme = prefersDark ? 'dark' : 'light';
            }
            document.documentElement.style.colorScheme = activeScheme === 'dark' ? 'light' : 'dark';
        });
    }
    // Image Load Animation (Scroll-triggered)
    const gridItems = document.querySelectorAll('.project-card');
    if (gridItems.length > 0) {
        const gridObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target.querySelector('.project-img');
                    if (img) {
                        if (img.complete) {
                            img.classList.add('loaded');
                        } else {
                            img.addEventListener('load', () => {
                                img.classList.add('loaded');
                            });
                        }
                    }
                    gridObserver.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.01,
            rootMargin: "0px 0px 250px 0px"
        });

        gridItems.forEach((item) => {
            gridObserver.observe(item);
        });
    }
    // Case Study Scroll Animation
    const csItems = document.querySelectorAll('.cs-bento-item');
    if (csItems.length > 0) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0,
            rootMargin: "0px 0px 100px 0px"
        });

        csItems.forEach((item, index) => {
            // Force the first two items to animate in immediately
            if (index < 2) {
                setTimeout(() => item.classList.add('visible'), 100 + (index * 100));
            } else {
                observer.observe(item);
            }
        });

        // Aspect Ratio Detection
        const csImages = document.querySelectorAll('.cs-bento-item img');
        csImages.forEach(img => {
            if (img.complete) {
                if (img.naturalHeight > img.naturalWidth) img.closest('.cs-bento-item').classList.add('vertical-slide');
            } else {
                img.addEventListener('load', () => {
                    if (img.naturalHeight > img.naturalWidth) img.closest('.cs-bento-item').classList.add('vertical-slide');
                });
            }
        });
    }

    // Accordion Toggle
    const toggles = document.querySelectorAll('.statement-toggle');
    toggles.forEach(toggle => {
        toggle.addEventListener('click', () => {
            toggle.classList.toggle('active');
            const content = toggle.nextElementSibling;
            content.classList.toggle('open');
        });
    });

    // Interactive Booklet Readers (snap-swipe track + controls + lightbox)
    const booklets = document.querySelectorAll('[data-booklet]');
    booklets.forEach(booklet => {
        const track = booklet.querySelector('[data-booklet-track]');
        const slides = Array.from(booklet.querySelectorAll('.booklet-slide'));
        const thumbs = Array.from(booklet.querySelectorAll('.booklet-thumb'));
        const dots = Array.from(booklet.querySelectorAll('.booklet-dot'));
        const titleEl = booklet.querySelector('[data-booklet-title]');
        const counterEl = booklet.querySelector('[data-booklet-counter]');
        const prevButtons = booklet.querySelectorAll('[data-booklet-prev]');
        const nextButtons = booklet.querySelectorAll('[data-booklet-next]');
        const stage = booklet.querySelector('.booklet-stage');
        const thumbsWrap = booklet.querySelector('.booklet-thumbs');
        const expandBtn = booklet.querySelector('[data-booklet-expand]');
        const lightbox = booklet.querySelector('[data-booklet-lightbox]');
        const lightboxImg = booklet.querySelector('[data-booklet-lightbox-img]');
        const lightboxTitle = booklet.querySelector('[data-booklet-lightbox-title]');
        const closeBtn = booklet.querySelector('[data-booklet-close]');

        if (!track || !slides.length) return;

        let currentIndex = 0;

        const updateUI = (index) => {
            currentIndex = index;
            const slide = slides[currentIndex];
            const label = slide.dataset.label || `Page ${currentIndex + 1}`;
            if (titleEl) titleEl.textContent = label;
            if (counterEl) counterEl.textContent = `${currentIndex + 1} / ${slides.length}`;

            thumbs.forEach((btn, idx) => {
                const active = idx === currentIndex;
                btn.classList.toggle('is-active', active);
                btn.setAttribute('aria-selected', active ? 'true' : 'false');
            });

            dots.forEach((dot, idx) => {
                dot.classList.toggle('is-active', idx === currentIndex);
            });

            if (thumbsWrap && thumbsWrap.scrollWidth > thumbsWrap.clientWidth && thumbs[currentIndex]) {
                const target = thumbs[currentIndex];
                const left = target.offsetLeft - (thumbsWrap.clientWidth - target.clientWidth) / 2;
                thumbsWrap.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
            }

            prevButtons.forEach(btn => { btn.disabled = currentIndex === 0; });
            nextButtons.forEach(btn => { btn.disabled = currentIndex === slides.length - 1; });
        };

        const goToPage = (index) => {
            if (index < 0 || index >= slides.length) return;
            const targetLeft = slides[index].offsetLeft;
            track.scrollTo({ left: targetLeft, behavior: 'smooth' });
            updateUI(index);
        };

        // Sync UI smoothly when user swipes natively on mobile
        let scrollTimer = null;
        track.addEventListener('scroll', () => {
            if (scrollTimer) cancelAnimationFrame(scrollTimer);
            scrollTimer = requestAnimationFrame(() => {
                const w = track.clientWidth;
                if (w <= 0) return;
                const nearest = Math.round(track.scrollLeft / w);
                const clamped = Math.max(0, Math.min(slides.length - 1, nearest));
                if (clamped !== currentIndex) {
                    updateUI(clamped);
                }
            });
        }, { passive: true });

        thumbs.forEach((btn, idx) => {
            btn.addEventListener('click', () => goToPage(idx));
        });
        prevButtons.forEach(btn => {
            btn.addEventListener('click', () => goToPage(currentIndex - 1));
        });
        nextButtons.forEach(btn => {
            btn.addEventListener('click', () => goToPage(currentIndex + 1));
        });

        if (stage) {
            stage.addEventListener('keydown', (e) => {
                if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    goToPage(currentIndex + 1);
                } else if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    goToPage(currentIndex - 1);
                }
            });
        }

        // Lightbox support
        const openLightbox = () => {
            if (!lightbox || !lightboxImg) return;
            const activeImg = slides[currentIndex].querySelector('img');
            if (!activeImg) return;
            lightboxImg.src = activeImg.src;
            lightboxImg.alt = activeImg.alt;
            if (lightboxTitle) lightboxTitle.textContent = `${slides[currentIndex].dataset.label || ''} (${currentIndex + 1} / ${slides.length})`;
            lightbox.hidden = false;
            document.body.style.overflow = 'hidden';
        };

        const closeLightbox = () => {
            if (!lightbox) return;
            lightbox.hidden = true;
            document.body.style.overflow = '';
        };

        if (expandBtn) expandBtn.addEventListener('click', openLightbox);
        slides.forEach(s => {
            const frame = s.querySelector('.booklet-page-frame');
            if (frame) {
                frame.style.cursor = 'zoom-in';
                frame.addEventListener('click', openLightbox);
            }
        });
        if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
        if (lightbox) {
            lightbox.addEventListener('click', (e) => {
                if (e.target === lightbox || e.target.classList.contains('booklet-lightbox__body')) {
                    closeLightbox();
                }
            });
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && !lightbox.hidden) closeLightbox();
            });
        }
    });

    // Flipbook Sliders
    const flipbooks = document.querySelectorAll('.flipbook-container');
    flipbooks.forEach(container => {
        const prevBtn = container.querySelector('.prev-btn');
        const nextBtn = container.querySelector('.next-btn');
        const slider = container.querySelector('.flipbook-scroll');
        
        if (slider && prevBtn && nextBtn) {
            prevBtn.addEventListener('click', () => {
                slider.scrollBy({ left: -slider.clientWidth + 40, behavior: 'smooth' });
            });
            nextBtn.addEventListener('click', () => {
                slider.scrollBy({ left: slider.clientWidth - 40, behavior: 'smooth' });
            });
        }
    });

    // Skill Scroller Logic
    const skillWrapper = document.querySelector('.skill-wrapper');
    const skillCurrent = document.querySelector('.skill-current');
    
    if (skillWrapper && skillCurrent) {
        const skills = ["Identity Designer", "UI/UX Designer", "Storyteller", "Problem Solver", "Graphic Designer"];
        let currentIndex = 0;
        
        // Initial width setup (use ceil + resize sync so Nohemi metrics never clip)
        const syncWidth = () => {
            const w = Math.ceil(skillCurrent.getBoundingClientRect().width);
            if (w > 0) {
                skillWrapper.style.width = (w + 2) + 'px';
            }
        };
        syncWidth();
        
        if (document.fonts) {
            document.fonts.ready.then(syncWidth);
        }
        requestAnimationFrame(syncWidth);
        window.addEventListener('resize', syncWidth);
        
        // Wait for the hook text to fade out before starting
        setTimeout(() => {
            const interval = setInterval(() => {
                currentIndex++;
                if (currentIndex >= skills.length) {
                    clearInterval(interval);
                    setTimeout(() => {
                        const stratText = document.getElementById('brand-strategist');
                        if(stratText) stratText.classList.add('script-text');
                    }, 400);
                    return;
                }
                
                // 1. Clone current text to animate it OUT
                const oldText = skillCurrent.cloneNode(true);
                skillWrapper.appendChild(oldText);
                oldText.style.transition = 'transform 0.3s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.3s ease';
                
                // Trigger reflow then animate OUT
                requestAnimationFrame(() => {
                    oldText.style.transform = 'translateY(-100%)';
                    oldText.style.opacity = '0';
                });
                
                // Remove old node after animation
                setTimeout(() => oldText.remove(), 300);
                
                // 2. Setup the actual node with NEW text to animate IN
                skillCurrent.textContent = skills[currentIndex];
                skillCurrent.style.transition = 'none';
                skillCurrent.style.transform = 'translateY(100%)';
                skillCurrent.style.opacity = '0';
                
                // Update wrapper width so the rest of the sentence slides over smoothly!
                syncWidth();
                
                // Trigger reflow then animate IN
                requestAnimationFrame(() => {
                    skillCurrent.style.transition = 'transform 0.3s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.3s ease';
                    skillCurrent.style.transform = 'translateY(0)';
                    skillCurrent.style.opacity = '1';
                });
                
            }, 700); // Wait 700ms on each word
        }, 2100);
    }

    // --- Scroll to Top Button ---
    const scrollTopBtn = document.createElement('button');
    scrollTopBtn.classList.add('scroll-top-btn');
    scrollTopBtn.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
    document.body.appendChild(scrollTopBtn);

    window.addEventListener('scroll', () => {
        if (window.scrollY > 800) {
            scrollTopBtn.classList.add('show');
        } else {
            scrollTopBtn.classList.remove('show');
        }
    });

    scrollTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

});
