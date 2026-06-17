/**
 * xyz Portfolio - Main Application Logic
 * Architecture: Modular vanilla JS handling interactions, 
 * intersection observers, and UI state management.
 */
document.addEventListener('DOMContentLoaded', () => {
    
    /* ==========================================================================
       CUSTOM CURSOR IMPLEMENTATION
       Handles the dot and trailing ring cursor effects with magnetic snapping.
       ========================================================================== */
    const cursor = document.querySelector('.cursor');
    const follower = document.querySelector('.cursor-follower');
    
    document.addEventListener('mousemove', (e) => {
        // Direct position for inner dot
        cursor.style.left = e.clientX + 'px';
        cursor.style.top = e.clientY + 'px';
        
        // Delayed position for outer ring (smooth follow)
        setTimeout(() => {
            follower.style.left = e.clientX + 'px';
            follower.style.top = e.clientY + 'px';
        }, 80);
    });

    // Add hover states to interactive elements
    const interactiveElements = document.querySelectorAll('a, button, .arch-node, .cmd-item, .project-card, .dash-card');
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => cursor.classList.add('hovered'));
        el.addEventListener('mouseleave', () => cursor.classList.remove('hovered'));
    });

    /* ==========================================================================
       MAGNETIC UI ELEMENTS
       Creates a pulling physics effect when hovering over buttons/cards.
       ========================================================================== */
    const magneticElements = document.querySelectorAll('.magnetic-btn, .magnetic-card');
    magneticElements.forEach(el => {
        el.addEventListener('mousemove', (e) => {
            const rect = el.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            
            // Adjust multiplier based on element size for subtlety
            const multiplier = el.classList.contains('magnetic-card') ? 0.05 : 0.2;
            el.style.transform = `translate(${x * multiplier}px, ${y * multiplier}px)`;
        });
        
        el.addEventListener('mouseleave', () => {
            el.style.transform = `translate(0px, 0px)`;
        });
    });

    /* ==========================================================================
       SCROLLSPY NAVIGATION
       Tracks active section on scroll to highlight corresponding nav links.
       ========================================================================== */
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-links a');

    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (pageYOffset >= (sectionTop - sectionHeight / 3)) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href').includes(current)) {
                link.classList.add('active');
            }
        });
    });

    /* ==========================================================================
       SCROLL REVEAL (INTERSECTION OBSERVER)
       Triggers entry animations as elements scroll into the viewport.
       ========================================================================== */
    const revealElements = document.querySelectorAll('.reveal');
    
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                // Optional: stop observing once revealed
                // observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1, // Trigger when 10% visible
        rootMargin: '0px 0px -50px 0px' 
    });

    revealElements.forEach(el => revealObserver.observe(el));
    
    // Trigger reveals for elements already in viewport on load
    setTimeout(() => {
        revealElements.forEach(el => {
            const rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight) {
                el.classList.add('active');
            }
        });
    }, 100);

    /* ==========================================================================
       TYPEWRITER EFFECT ENGINE
       Cycles through a predefined list of titles in the hero subtitle.
       ========================================================================== */
    const typewriterElement = document.querySelector('.typewriter-container');
    if(typewriterElement) {
        const words = ['Frontend Developer', 'Systems Enthusiast', 'Creative Coder'];
        let wordIndex = 0;
        let charIndex = 0;
        let isDeleting = false;

        const type = () => {
            const currentWord = words[wordIndex];
            const currentChars = currentWord.substring(0, charIndex);
            
            typewriterElement.textContent = currentChars;
            typewriterElement.classList.add('typing');

            let typeSpeed = isDeleting ? 50 : 100;

            if (!isDeleting && charIndex === currentWord.length) {
                typeSpeed = 2000; // Pause at end of word
                isDeleting = true;
                typewriterElement.classList.remove('typing'); // Blink cursor
            } else if (isDeleting && charIndex === 0) {
                isDeleting = false;
                wordIndex = (wordIndex + 1) % words.length;
                typeSpeed = 500; // Pause before next word
            }

            charIndex += isDeleting ? -1 : 1;
            setTimeout(type, typeSpeed);
        };

        // Start typing after initial reveal animation
        setTimeout(type, 1200); 
    }

    /* ==========================================================================
       3D TILT EFFECT
       Calculates mouse relative position to rotate project cards in 3D space.
       ========================================================================== */
    document.querySelectorAll('.tilt-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            // More pronounced rotation values
            const rotateX = ((y - centerY) / centerY) * -10; 
            const rotateY = ((x - centerX) / centerX) * 10;
            
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.03, 1.03, 1.03)`;
            card.style.zIndex = '10';
            card.style.boxShadow = '0 15px 30px rgba(0,0,0,0.3)';
            card.style.borderColor = 'var(--accent-mint)';
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
            card.style.zIndex = '1';
            card.style.boxShadow = 'none';
            card.style.borderColor = 'var(--border-color)';
        });
    });

    /* ==========================================================================
       COMMAND PALETTE (CTRL+K)
       Keyboard-accessible navigation menu mimicking IDE command palettes.
       ========================================================================== */
    const cmdOverlay = document.querySelector('.command-palette-overlay');
    const cmdInput = document.querySelector('.cmd-input');
    const cmdResults = document.querySelector('.cmd-results');
    
    // Commands data
    const commands = [
        { name: 'Navigate to Architecture/Skills', action: () => window.location.hash = 'skills', shortcut: 'S' },
        { name: 'Navigate to Case Studies', action: () => window.location.hash = 'projects', shortcut: 'P' },
        { name: 'Navigate to Identity/About', action: () => window.location.hash = 'about', shortcut: 'A' },
        { name: 'Download Technical Resume PDF', action: () => alert('Mock: Downloading resume...'), shortcut: 'D' },
        { name: 'Initialize Handshake (Email)', action: () => window.location.href = 'mailto:engineer@example.com', shortcut: 'E' },
        { name: 'Clear Terminal (Scroll Top)', action: () => window.scrollTo(0, 0), shortcut: 'C' }
    ];

    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            toggleCmdPalette();
        }
        if (e.key === 'Escape' && cmdOverlay.classList.contains('active')) {
            toggleCmdPalette();
        }
    });
    
    cmdOverlay.addEventListener('click', (e) => {
        if (e.target === cmdOverlay) toggleCmdPalette();
    });

    function toggleCmdPalette() {
        cmdOverlay.classList.toggle('active');
        if (cmdOverlay.classList.contains('active')) {
            cmdInput.focus();
            cmdInput.value = '';
            renderCommands();
        }
    }

    function renderCommands(filter = '') {
        cmdResults.innerHTML = '';
        const filtered = commands.filter(c => c.name.toLowerCase().includes(filter.toLowerCase()));
        
        if (filtered.length === 0) {
            cmdResults.innerHTML = '<div class="cmd-item" style="color: var(--text-secondary)">No commands found matching criteria.</div>';
            return;
        }

        filtered.forEach((cmd, index) => {
            const div = document.createElement('div');
            div.className = 'cmd-item';
            if (index === 0) div.classList.add('active'); // highlight first item
            
            div.innerHTML = `
                <span class="cmd-item-name">${cmd.name}</span>
                <span class="cmd-item-shortcut">CTRL+${cmd.shortcut}</span>
            `;
            
            div.addEventListener('click', () => {
                cmd.action();
                toggleCmdPalette();
            });
            
            // Allow hover to act as cursor entry for custom cursor logic
            div.addEventListener('mouseenter', () => cursor.classList.add('hovered'));
            div.addEventListener('mouseleave', () => cursor.classList.remove('hovered'));
            
            cmdResults.appendChild(div);
        });
    }
    
    cmdInput.addEventListener('input', (e) => renderCommands(e.target.value));

    /* ==========================================================================
       ANIMATED STAT COUNTERS
       Progressively increments numbers for metrics in the hero dashboard.
       ========================================================================== */
    const counters = document.querySelectorAll('.counter');
    
    const animateCounters = (entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = +entry.target.getAttribute('data-target');
                const duration = 2000; // ms
                const increment = target / (duration / 16); // 60fps
                let current = 0;
                
                const updateCounter = () => {
                    current += increment;
                    if (current < target) {
                        entry.target.innerText = Math.ceil(current);
                        requestAnimationFrame(updateCounter);
                    } else {
                        entry.target.innerText = target;
                    }
                };
                updateCounter();
                observer.unobserve(entry.target); // Run only once
            }
        });
    };
    
    const counterObserver = new IntersectionObserver(animateCounters, { threshold: 0.5 });
    counters.forEach(counter => counterObserver.observe(counter));

    /* ==========================================================================
       TIMELINE PROGRESS BAR
       Fills the timeline center line based on scroll position.
       ========================================================================== */
    const timeline = document.querySelector('.timeline');
    const timelineProgress = document.querySelector('.timeline-progress');
    
    if (timeline && timelineProgress) {
        window.addEventListener('scroll', () => {
            const rect = timeline.getBoundingClientRect();
            const windowHeight = window.innerHeight;
            
            // Start filling when timeline enters viewport
            // 100% when timeline is fully scrolled past
            let progress = 0;
            const startScroll = windowHeight * 0.8; // Trigger point
            
            if (rect.top < startScroll) {
                const totalScroll = rect.height;
                const currentScroll = startScroll - rect.top;
                progress = (currentScroll / totalScroll) * 100;
                progress = Math.min(Math.max(progress, 0), 100); // Clamp 0-100
            }
            
            timelineProgress.style.height = `${progress}%`;
        });
    }

    /* ==========================================================================
       PROJECT PORTFOLIO FILTERING
       Filters case studies based on their associated data-tech tags.
       ========================================================================== */
    const filterBtns = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active state
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const filter = btn.getAttribute('data-filter');
            
            projectCards.forEach(card => {
                const techStack = card.getAttribute('data-tech');
                
                if (filter === 'all' || techStack.includes(filter)) {
                    card.style.display = 'flex';
                    // slight delay to allow display flex to apply before opacity transition
                    setTimeout(() => { 
                        card.style.opacity = '1'; 
                        card.style.transform = 'scale(1) translateY(0)'; 
                    }, 10);
                } else {
                    card.style.opacity = '0';
                    card.style.transform = 'scale(0.95) translateY(10px)';
                    // wait for transition to finish before hiding
                    setTimeout(() => { card.style.display = 'none'; }, 300);
                }
            });
        });
    });

});
