/* ======================================================
   AKSHIT PAWAR — PORTFOLIO SCRIPTS (3D & SCROLL ENGINE)
   ====================================================== */

document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasFinePointer = window.matchMedia('(pointer: fine)').matches;

    const pointer = {
        x: window.innerWidth * 0.5,
        y: window.innerHeight * 0.5,
        nx: 0,
        ny: 0,
        targetNx: 0,
        targetNy: 0
    };

    /* ===================== LOADER ===================== */
    const loader = document.getElementById('loader');
    const loaderPercent = document.getElementById('loaderPercent');
    const loaderBarFill = document.getElementById('loaderBarFill');
    const loaderStatus = document.getElementById('loaderStatus');
    const loaderLetters = document.querySelectorAll('.loader-letter');
    document.body.style.overflow = 'hidden';

    const finishLoader = () => {
        loader.classList.add('hidden');
        document.body.style.overflow = 'auto';
        initRevealAnimations();
        handleScrollEffects();
    };

    if (prefersReducedMotion) {
        if (loaderPercent) loaderPercent.textContent = '100%';
        if (loaderBarFill) loaderBarFill.style.width = '100%';
        setTimeout(finishLoader, 100);
    } else {
        const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%*';
        const loaderDuration = 2200;
        const startTime = performance.now();
        let lastScramble = 0;

        const tickLoader = (now) => {
            const elapsed = now - startTime;
            const t = Math.min(1, elapsed / loaderDuration);
            const eased = t < 0.5
                ? 2 * t * t
                : 1 - Math.pow(-2 * t + 2, 2) / 2;
            const pct = Math.round(eased * 100);

            if (loaderPercent) loaderPercent.textContent = `${String(pct).padStart(2, '0')}%`;
            if (loaderBarFill) loaderBarFill.style.width = `${pct}%`;

            if (loaderStatus) {
                if (pct < 38) loaderStatus.textContent = 'BOOTING 3D ENGINE...';
                else if (pct < 82) loaderStatus.textContent = 'LINKING GLOBE & RIG...';
                else loaderStatus.textContent = 'SYSTEM READY';
            }

            const shouldScramble = now - lastScramble >= 55;
            if (shouldScramble) lastScramble = now;

            loaderLetters.forEach((el, idx) => {
                const targetChar = el.dataset.char || el.textContent;
                const lockThreshold = 0.30 + idx * 0.1;
                if (t >= lockThreshold) {
                    el.textContent = targetChar;
                } else if (shouldScramble && t > idx * 0.05) {
                    el.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
                }
            });

            if (t < 1) {
                requestAnimationFrame(tickLoader);
            } else {
                loaderLetters.forEach((el) => {
                    el.textContent = el.dataset.char || el.textContent;
                });
                if (loaderPercent) loaderPercent.textContent = '100%';
                if (loaderBarFill) loaderBarFill.style.width = '100%';
                if (loaderStatus) loaderStatus.textContent = 'SYSTEM READY';
                setTimeout(finishLoader, 350);
            }
        };

        requestAnimationFrame(tickLoader);
    }

    /* ===================== MOUSE TRACKING & CURSOR HUD ===================== */
    const cursorGlow = document.getElementById('cursorGlow');
    const cursorRing = document.getElementById('cursorRing');
    const mouseCoords = document.getElementById('mouseCoords');

    let glowX = pointer.x;
    let glowY = pointer.y;

    if (hasFinePointer && !prefersReducedMotion) {
        document.addEventListener('mousemove', (e) => {
            pointer.x = e.clientX;
            pointer.y = e.clientY;
            pointer.targetNx = (e.clientX / window.innerWidth - 0.5) * 2;
            pointer.targetNy = (e.clientY / window.innerHeight - 0.5) * 2;

            if (cursorRing) {
                cursorRing.classList.add('visible');
                cursorRing.style.left = `${e.clientX}px`;
                cursorRing.style.top = `${e.clientY}px`;
            }

            if (mouseCoords) {
                const cx = String(Math.round(e.clientX)).padStart(3, '0');
                const cy = String(Math.round(e.clientY)).padStart(3, '0');
                mouseCoords.textContent = `X: ${cx} • Y: ${cy}`;
            }
        });

        document.addEventListener('mouseleave', () => {
            if (cursorRing) cursorRing.classList.remove('visible');
        });

        document.querySelectorAll('a, button, .interactive-card').forEach((el) => {
            el.addEventListener('mouseenter', () => cursorRing && cursorRing.classList.add('hovering'));
            el.addEventListener('mouseleave', () => cursorRing && cursorRing.classList.remove('hovering'));
        });

        const animateCursorGlow = () => {
            glowX += (pointer.x - glowX) * 0.14;
            glowY += (pointer.y - glowY) * 0.14;
            pointer.nx += (pointer.targetNx - pointer.nx) * 0.08;
            pointer.ny += (pointer.targetNy - pointer.ny) * 0.08;

            if (cursorGlow) {
                cursorGlow.style.left = `${glowX}px`;
                cursorGlow.style.top = `${glowY}px`;
            }
            requestAnimationFrame(animateCursorGlow);
        };
        requestAnimationFrame(animateCursorGlow);
    }

    /* ===================== NAVBAR & SECTION RAIL ===================== */
    const navbar = document.getElementById('navbar');
    const navToggle = document.getElementById('navToggle');
    const navLinks = document.getElementById('navLinks');
    const allNavLinks = document.querySelectorAll('.nav-link');
    const railItems = document.querySelectorAll('.rail-item');
    const scrollProgress = document.getElementById('scrollProgress');
    const sections = document.querySelectorAll('section[id]');

    navToggle.addEventListener('click', () => {
        navToggle.classList.toggle('active');
        navLinks.classList.toggle('open');
    });

    allNavLinks.forEach((link) => {
        link.addEventListener('click', () => {
            navToggle.classList.remove('active');
            navLinks.classList.remove('open');
        });
    });

    function updateActiveSection() {
        const scrollY = window.scrollY + 180;
        let currentId = 'hero';

        sections.forEach((section) => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            if (scrollY >= top && scrollY < top + height) {
                currentId = section.getAttribute('id');
            }
        });

        allNavLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
        });

        railItems.forEach((item) => {
            item.classList.toggle('active', item.dataset.section === currentId);
        });
    }

    /* ===================== SCROLL PARALLAX & TIMELINE PROGRESS ===================== */
    const heroContent = document.getElementById('heroContent');
    const heroStage = document.getElementById('heroStage');
    const timeline = document.getElementById('timeline');
    const timelineProgress = document.getElementById('timelineProgress');
    const timelineItems = document.querySelectorAll('.timeline-item');
    const backToTop = document.getElementById('backToTop');

    if (backToTop) {
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        });
    }

    function handleScrollEffects() {
        const scrollTop = window.scrollY;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;

        navbar.classList.toggle('scrolled', scrollTop > 40);
        if (backToTop) {
            backToTop.classList.toggle('visible', scrollTop > 450);
        }
        if (scrollProgress) {
            scrollProgress.style.transform = `scaleX(${progress})`;
        }

        updateActiveSection();

        // Hero subtle 3D scroll depth
        if (!prefersReducedMotion && window.innerWidth > 1024 && heroContent && heroStage) {
            const heroRatio = Math.min(1, scrollTop / (window.innerHeight * 0.9));
            heroContent.style.transform = `translateY(${heroRatio * 42}px)`;
            heroContent.style.opacity = `${1 - heroRatio * 0.65}`;
            heroStage.style.transform = `translateY(${heroRatio * -28}px) scale(${1 - heroRatio * 0.05})`;
        } else if (heroContent && heroStage) {
            heroContent.style.transform = '';
            heroContent.style.opacity = '';
            heroStage.style.transform = '';
        }

        // Timeline progress line & active nodes
        if (timeline && timelineProgress) {
            const rect = timeline.getBoundingClientRect();
            const viewportAnchor = window.innerHeight * 0.65;
            const filled = Math.max(0, Math.min(rect.height, viewportAnchor - rect.top));
            const pct = rect.height > 0 ? (filled / rect.height) * 100 : 0;
            timelineProgress.style.height = `${pct}%`;

            timelineItems.forEach((item) => {
                const itemRect = item.getBoundingClientRect();
                item.classList.toggle('active', itemRect.top < viewportAnchor);
            });
        }
    }

    let scrollTicking = false;
    window.addEventListener('scroll', () => {
        if (!scrollTicking) {
            requestAnimationFrame(() => {
                handleScrollEffects();
                scrollTicking = false;
            });
            scrollTicking = true;
        }
    }, { passive: true });

    /* ===================== HERO TYPING EFFECT ===================== */
    const typingEl = document.getElementById('heroTyping');
    const phrases = [
        'B.Tech IT Student',
        'Web Developer',
        'Game Development Enthusiast',
        'Quick Learner & Team Player'
    ];
    let phraseIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    function typeEffect() {
        const currentPhrase = phrases[phraseIndex];
        let speed = 75;

        if (isDeleting) {
            typingEl.textContent = currentPhrase.substring(0, charIndex - 1);
            charIndex--;
            speed = 38;
        } else {
            typingEl.textContent = currentPhrase.substring(0, charIndex + 1);
            charIndex++;
            speed = 75;
        }

        if (!isDeleting && charIndex === currentPhrase.length) {
            speed = 1900;
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            phraseIndex = (phraseIndex + 1) % phrases.length;
            speed = 380;
        }

        setTimeout(typeEffect, speed);
    }

    setTimeout(typeEffect, prefersReducedMotion ? 100 : 2700);

    /* ===================== 3D BACKGROUND PARTICLE FIELD ===================== */
    const heroCanvas = document.getElementById('heroCanvas');
    if (heroCanvas) {
        const ctx = heroCanvas.getContext('2d');
        let width = 0;
        let height = 0;
        const nodes = [];
        const nodeCount = window.innerWidth < 768 ? 36 : 70;

        const resizeHeroCanvas = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = heroCanvas.clientWidth;
            height = heroCanvas.clientHeight;
            heroCanvas.width = width * dpr;
            heroCanvas.height = height * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };

        resizeHeroCanvas();
        window.addEventListener('resize', resizeHeroCanvas);

        for (let i = 0; i < nodeCount; i++) {
            nodes.push({
                x: (Math.random() - 0.5) * 1400,
                y: (Math.random() - 0.5) * 900,
                z: Math.random() * 800 + 120,
                vz: (Math.random() * 0.4 + 0.15)
            });
        }

        const renderField = () => {
            ctx.clearRect(0, 0, width, height);
            const focal = 480;
            const scrollShift = Math.min(200, window.scrollY * 0.25);
            const camX = pointer.nx * 90;
            const camY = pointer.ny * 65 - scrollShift * 0.3;

            const projected = [];

            for (let i = 0; i < nodes.length; i++) {
                const n = nodes[i];
                if (!prefersReducedMotion) {
                    n.z -= n.vz;
                    if (n.z < 80) {
                        n.z = 920;
                        n.x = (Math.random() - 0.5) * 1400;
                        n.y = (Math.random() - 0.5) * 900;
                    }
                }

                const scale = focal / (n.z + scrollShift * 0.4);
                const sx = width * 0.5 + (n.x - camX) * scale;
                const sy = height * 0.5 + (n.y - camY) * scale;

                if (sx >= -80 && sx <= width + 80 && sy >= -80 && sy <= height + 80) {
                    const alpha = Math.max(0.08, Math.min(0.75, 1 - n.z / 960));
                    const radius = Math.max(1, 2.6 * scale);
                    projected.push({ sx, sy, alpha, radius });
                }
            }

            // Connect close nodes for subtle 3D mesh depth
            for (let i = 0; i < projected.length; i++) {
                const a = projected[i];
                for (let j = i + 1; j < projected.length; j++) {
                    const b = projected[j];
                    const dx = a.sx - b.sx;
                    const dy = a.sy - b.sy;
                    const distSq = dx * dx + dy * dy;
                    if (distSq < 19000) {
                        const lineAlpha = (1 - distSq / 19000) * 0.14 * Math.min(a.alpha, b.alpha);
                        ctx.strokeStyle = `rgba(56, 189, 248, ${lineAlpha.toFixed(3)})`;
                        ctx.lineWidth = 1;
                        ctx.beginPath();
                        ctx.moveTo(a.sx, a.sy);
                        ctx.lineTo(b.sx, b.sy);
                        ctx.stroke();
                    }
                }

                ctx.fillStyle = `rgba(125, 211, 252, ${a.alpha.toFixed(3)})`;
                ctx.beginPath();
                ctx.arc(a.sx, a.sy, a.radius, 0, Math.PI * 2);
                ctx.fill();
            }

            if (!prefersReducedMotion) {
                requestAnimationFrame(renderField);
            }
        };

        renderField();
    }

    /* ===================== 3D WIREFRAME POLYHEDRON ORB ===================== */
    const orbCanvas = document.getElementById('heroOrbCanvas');
    if (orbCanvas) {
        const octx = orbCanvas.getContext('2d');
        const t = (1 + Math.sqrt(5)) / 2;

        const rawVertices = [
            [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
            [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
            [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]
        ].map(([x, y, z]) => {
            const len = Math.hypot(x, y, z);
            return [x / len, y / len, z / len];
        });

        // Build icosahedron edges based on vertex distance
        const edges = [];
        for (let i = 0; i < rawVertices.length; i++) {
            for (let j = i + 1; j < rawVertices.length; j++) {
                const d = Math.hypot(
                    rawVertices[i][0] - rawVertices[j][0],
                    rawVertices[i][1] - rawVertices[j][1],
                    rawVertices[i][2] - rawVertices[j][2]
                );
                if (d < 1.15) edges.push([i, j]);
            }
        }

        const innerVertices = [
            [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]
        ];
        const innerEdges = [
            [0, 2], [0, 3], [0, 4], [0, 5],
            [1, 2], [1, 3], [1, 4], [1, 5],
            [2, 4], [4, 3], [3, 5], [5, 2]
        ];

        let angleX = 0.4;
        let angleY = 0.6;

        const projectPoint = ([x, y, z], ax, ay, radius, cx, cy) => {
            // Rotate Y
            const cosY = Math.cos(ay);
            const sinY = Math.sin(ay);
            const x1 = x * cosY - z * sinY;
            const z1 = x * sinY + z * cosY;

            // Rotate X
            const cosX = Math.cos(ax);
            const sinX = Math.sin(ax);
            const y2 = y * cosX - z1 * sinX;
            const z2 = y * sinX + z1 * cosX;

            const perspective = 3.2 / (3.2 - z2);
            return {
                px: cx + x1 * radius * perspective,
                py: cy + y2 * radius * perspective,
                z: z2
            };
        };

        const renderOrb = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const cw = orbCanvas.clientWidth || 320;
            const ch = orbCanvas.clientHeight || 245;
            if (orbCanvas.width !== cw * dpr || orbCanvas.height !== ch * dpr) {
                orbCanvas.width = cw * dpr;
                orbCanvas.height = ch * dpr;
            }
            octx.setTransform(dpr, 0, 0, dpr, 0, 0);
            octx.clearRect(0, 0, cw, ch);

            if (!prefersReducedMotion) {
                angleY += 0.006 + pointer.nx * 0.015;
                angleX += 0.003 + pointer.ny * 0.012;
            }

            const cx = cw / 2;
            const cy = ch / 2;
            const radius = Math.min(cw, ch) * 0.34;

            const outerProj = rawVertices.map((v) => projectPoint(v, angleX, angleY, radius, cx, cy));
            const innerProj = innerVertices.map((v) => projectPoint(v, -angleX * 1.2, -angleY * 1.4, radius * 0.52, cx, cy));

            // Inner core edges
            innerEdges.forEach(([a, b]) => {
                const p1 = innerProj[a];
                const p2 = innerProj[b];
                octx.strokeStyle = 'rgba(45, 212, 191, 0.45)';
                octx.lineWidth = 1.2;
                octx.beginPath();
                octx.moveTo(p1.px, p1.py);
                octx.lineTo(p2.px, p2.py);
                octx.stroke();
            });

            // Outer icosahedron edges
            edges.forEach(([a, b]) => {
                const p1 = outerProj[a];
                const p2 = outerProj[b];
                const depth = (p1.z + p2.z) * 0.5;
                const alpha = Math.max(0.16, Math.min(0.9, 0.5 + depth * 0.38));
                octx.strokeStyle = `rgba(56, 189, 248, ${alpha.toFixed(3)})`;
                octx.lineWidth = depth > 0 ? 1.6 : 1;
                octx.beginPath();
                octx.moveTo(p1.px, p1.py);
                octx.lineTo(p2.px, p2.py);
                octx.stroke();
            });

            // Vertices
            outerProj.forEach((p) => {
                const alpha = Math.max(0.25, Math.min(1, 0.6 + p.z * 0.4));
                const r = p.z > 0 ? 3.2 : 2.1;
                octx.fillStyle = `rgba(125, 211, 252, ${alpha.toFixed(3)})`;
                octx.beginPath();
                octx.arc(p.px, p.py, r, 0, Math.PI * 2);
                octx.fill();
            });

            if (!prefersReducedMotion) {
                requestAnimationFrame(renderOrb);
            }
        };

        renderOrb();
    }

    /* ===================== HERO 3D CARD TILT ===================== */
    const heroCard = document.getElementById('heroCard');
    if (heroCard && hasFinePointer && !prefersReducedMotion) {
        heroCard.addEventListener('mousemove', (e) => {
            const rect = heroCard.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const rx = ((y - rect.height / 2) / rect.height) * -14;
            const ry = ((x - rect.width / 2) / rect.width) * 14;

            heroCard.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
            heroCard.style.setProperty('--shine-x', `${(x / rect.width) * 100}%`);
            heroCard.style.setProperty('--shine-y', `${(y / rect.height) * 100}%`);
        });

        heroCard.addEventListener('mouseleave', () => {
            heroCard.style.transform = 'rotateX(0deg) rotateY(0deg)';
        });
    }

    /* ===================== 3D TILT & SPOTLIGHT ON ALL CARDS ===================== */
    if (hasFinePointer) {
        document.querySelectorAll('.interactive-card').forEach((card) => {
            const supportsTilt = card.hasAttribute('data-tilt') && !prefersReducedMotion;

            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;

                card.style.setProperty('--mouse-x', `${x}px`);
                card.style.setProperty('--mouse-y', `${y}px`);

                if (supportsTilt && window.innerWidth > 768) {
                    const centerX = rect.width / 2;
                    const centerY = rect.height / 2;
                    const rotateX = ((y - centerY) / centerY) * -6.5;
                    const rotateY = ((x - centerX) / centerX) * 6.5;
                    card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
                }
            });

            card.addEventListener('mouseleave', () => {
                if (supportsTilt) {
                    card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
                }
            });
        });
    }

    /* ===================== MAGNETIC BUTTONS & SOCIALS ===================== */
    if (hasFinePointer && !prefersReducedMotion) {
        document.querySelectorAll('.magnetic').forEach((btn) => {
            btn.addEventListener('mousemove', (e) => {
                const rect = btn.getBoundingClientRect();
                const dx = e.clientX - (rect.left + rect.width / 2);
                const dy = e.clientY - (rect.top + rect.height / 2);
                btn.style.transform = `translate(${(dx * 0.2).toFixed(1)}px, ${(dy * 0.2).toFixed(1)}px)`;
            });

            btn.addEventListener('mouseleave', () => {
                btn.style.transform = 'translate(0px, 0px)';
            });
        });
    }

    /* ===================== STAT COUNTER ===================== */
    let countersAnimated = false;
    function animateCounters() {
        if (countersAnimated) return;
        countersAnimated = true;

        const counters = document.querySelectorAll('.stat-number');
        counters.forEach((counter) => {
            const target = +counter.getAttribute('data-target');
            const duration = 1200;
            const startTime = performance.now();

            const update = (now) => {
                const elapsed = now - startTime;
                const progress = Math.min(1, elapsed / duration);
                const eased = 1 - Math.pow(1 - progress, 3);
                counter.textContent = Math.round(eased * target);
                if (progress < 1) {
                    requestAnimationFrame(update);
                } else {
                    counter.textContent = target;
                }
            };
            requestAnimationFrame(update);
        });
    }

    /* ===================== SCROLL REVEAL & SKILL BARS ===================== */
    function initRevealAnimations() {
        const revealTargets = [
            '.section-header',
            '.about-text',
            '.about-details',
            '.skill-category',
            '.project-card',
            '.timeline-item',
            '.achievement-card',
            '.contact-card',
            '.contact-globe-panel'
        ];

        revealTargets.forEach((selector) => {
            document.querySelectorAll(selector).forEach((el, i) => {
                el.classList.add('reveal');
                el.style.transitionDelay = `${Math.min(i, 5) * 0.06}s`;
            });
        });

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    if (entry.target.hasAttribute('data-tilt')) {
                        setTimeout(() => {
                            entry.target.style.transitionDelay = '0s';
                            entry.target.classList.add('tilt-ready');
                        }, 750);
                    }

                    if (entry.target.classList.contains('about-text')) {
                        animateCounters();
                    }

                    if (entry.target.classList.contains('skill-category')) {
                        entry.target.querySelectorAll('.skill-tag').forEach((tag) => {
                            const lvl = tag.getAttribute('data-level') || '75';
                            tag.style.setProperty('--level', lvl);
                        });
                    }

                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.12,
            rootMargin: '0px 0px -40px 0px'
        });

        document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
    }

    /* ===================== PROJECT FILTER TABS ===================== */
    const projectTabs = document.querySelectorAll('.project-tab');
    const projectCards = document.querySelectorAll('.project-card[data-category]');

    if (projectTabs.length && projectCards.length) {
        projectTabs.forEach((tab) => {
            tab.addEventListener('click', () => {
                const filter = tab.getAttribute('data-filter') || 'all';

                projectTabs.forEach((t) => {
                    const isActive = t === tab;
                    t.classList.toggle('active', isActive);
                    t.setAttribute('aria-selected', String(isActive));
                });

                projectCards.forEach((card) => {
                    const category = card.getAttribute('data-category');
                    const match = filter === 'all' || category === filter;
                    card.classList.toggle('is-hidden', !match);

                    if (match) {
                        card.style.transitionDelay = '0s';
                        card.classList.add('active', 'tilt-ready');
                    }
                });

                handleScrollEffects();
            });
        });
    }

    /* ===================== INTERACTIVE 3D EARTH GLOBE ===================== */
    const earthCanvas = document.getElementById('earthCanvas');
    const globeStatus = document.getElementById('globeStatus');

    if (earthCanvas) {
        const gctx = earthCanvas.getContext('2d');

        // Simplified continental polygons [lon, lat] for crisp dot-matrix Earth
        const continents = [
            // North America
            [[-168, 65], [-160, 71], [-135, 69], [-125, 72], [-95, 74], [-78, 70], [-62, 62], [-55, 52], [-66, 45], [-75, 36], [-81, 25], [-88, 21], [-84, 10], [-78, 8], [-85, 11], [-94, 16], [-105, 20], [-112, 28], [-117, 32], [-124, 41], [-125, 49], [-136, 58], [-152, 60], [-162, 56]],
            // Greenland
            [[-52, 60], [-42, 60], [-20, 70], [-18, 81], [-45, 83], [-68, 77], [-54, 69]],
            // South America
            [[-78, 9], [-72, 12], [-62, 10], [-50, 1], [-35, -6], [-38, -15], [-42, -23], [-52, -33], [-62, -41], [-68, -54], [-74, -52], [-73, -40], [-71, -30], [-70, -18], [-77, -12], [-81, -5]],
            // Europe
            [[-9, 37], [-9, 43], [-2, 43], [-5, 48], [2, 51], [8, 54], [10, 58], [5, 61], [15, 69], [28, 71], [42, 68], [56, 68], [58, 55], [44, 45], [32, 46], [26, 40], [18, 40], [13, 45], [9, 44], [3, 42], [-5, 36]],
            // UK & Ireland
            [[-10, 52], [-6, 55], [-5, 59], [0, 58], [2, 52], [-5, 50]],
            // Africa
            [[-17, 15], [-13, 28], [-6, 36], [10, 37], [25, 32], [33, 31], [42, 12], [51, 12], [44, 2], [40, -10], [35, -24], [28, -33], [18, -35], [14, -22], [12, -12], [9, 4], [2, 6], [-8, 5], [-15, 11]],
            // Madagascar
            [[44, -25], [47, -25], [50, -15], [48, -12], [44, -18]],
            // Asia + Middle East + India + SE Asia
            [[27, 41], [36, 37], [35, 29], [43, 13], [55, 22], [60, 25], [68, 24], [73, 18], [77, 8], [81, 15], [88, 22], [94, 18], [98, 12], [103, 2], [105, 10], [109, 13], [108, 21], [118, 24], [122, 31], [120, 38], [127, 35], [131, 43], [141, 52], [150, 60], [162, 60], [178, 66], [165, 70], [135, 72], [105, 76], [75, 72], [58, 68], [56, 52], [47, 44], [38, 42]],
            // Japan
            [[130, 32], [135, 34], [140, 36], [145, 44], [141, 45], [138, 39], [132, 35]],
            // Indonesia / Borneo / Sumatra
            [[96, 5], [105, -6], [116, -8], [118, 2], [109, 2], [102, 0]],
            // Australia
            [[114, -22], [122, -17], [131, -12], [137, -15], [143, -11], [150, -22], [153, -29], [148, -38], [138, -36], [129, -32], [115, -34], [113, -27]]
        ];

        const pointInPoly = (lon, lat, poly) => {
            let inside = false;
            for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
                const xi = poly[i][0], yi = poly[i][1];
                const xj = poly[j][0], yj = poly[j][1];
                const intersect = ((yi > lat) !== (yj > lat)) &&
                    (lon < (xj - xi) * (lat - yi) / ((yj - yi) || 1e-9) + xi);
                if (intersect) inside = !inside;
            }
            return inside;
        };

        const isLand = (lon, lat) => continents.some((poly) => pointInPoly(lon, lat, poly));

        const latLonToVec = (lat, lon) => {
            const latRad = (lat * Math.PI) / 180;
            const lonRad = (lon * Math.PI) / 180;
            return [
                Math.cos(latRad) * Math.sin(lonRad),
                -Math.sin(latRad),
                Math.cos(latRad) * Math.cos(lonRad)
            ];
        };

        // Fibonacci sphere lattice for crisp, even globe dot distribution
        const globeDots = [];
        const totalSamples = 2400;
        const goldenAngle = Math.PI * (3 - Math.sqrt(5));

        for (let i = 0; i < totalSamples; i++) {
            const y = 1 - (i / (totalSamples - 1)) * 2;
            const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
            const theta = goldenAngle * i;
            const x = Math.cos(theta) * radiusAtY;
            const z = Math.sin(theta) * radiusAtY;

            const lat = Math.asin(-y) * (180 / Math.PI);
            const lon = Math.atan2(x, z) * (180 / Math.PI);

            if (isLand(lon, lat)) {
                globeDots.push({ v: [x, y, z], isOriginRegion: Math.hypot(lat - 18.52, lon - 73.85) < 6 });
            }
        }

        const originHub = { name: 'Pune, IN', lat: 18.52, lon: 73.85 };
        const originVec = latLonToVec(originHub.lat, originHub.lon);

        const targetHubs = [
            { name: 'San Francisco', lat: 37.77, lon: -122.42, speed: 0.0055, offset: 0.1 },
            { name: 'New York', lat: 40.71, lon: -74.01, speed: 0.0062, offset: 0.45 },
            { name: 'Toronto', lat: 43.65, lon: -79.38, speed: 0.0057, offset: 0.68 },
            { name: 'Sao Paulo', lat: -23.55, lon: -46.63, speed: 0.0052, offset: 0.22 },
            { name: 'London', lat: 51.51, lon: -0.13, speed: 0.0068, offset: 0.25 },
            { name: 'Berlin', lat: 52.52, lon: 13.40, speed: 0.0060, offset: 0.72 },
            { name: 'Cape Town', lat: -33.92, lon: 18.42, speed: 0.0059, offset: 0.90 },
            { name: 'Dubai', lat: 25.20, lon: 55.27, speed: 0.0085, offset: 0.55 },
            { name: 'Singapore', lat: 1.35, lon: 103.82, speed: 0.0076, offset: 0.15 },
            { name: 'Seoul', lat: 37.57, lon: 126.98, speed: 0.0066, offset: 0.48 },
            { name: 'Tokyo', lat: 35.68, lon: 139.69, speed: 0.0064, offset: 0.85 },
            { name: 'Sydney', lat: -33.87, lon: 151.21, speed: 0.0058, offset: 0.35 }
        ];

        // Precompute elevated 3D great-circle arc points (slerp + altitude curve)
        const arcs = targetHubs.map((hub) => {
            const destVec = latLonToVec(hub.lat, hub.lon);
            const dot = Math.max(-1, Math.min(1,
                originVec[0] * destVec[0] + originVec[1] * destVec[1] + originVec[2] * destVec[2]
            ));
            const omega = Math.acos(dot);
            const sinOmega = Math.sin(omega) || 1e-6;
            const steps = 42;
            const points = [];
            const archHeight = 0.14 + (omega / Math.PI) * 0.26;

            for (let s = 0; s <= steps; s++) {
                const t = s / steps;
                const a = Math.sin((1 - t) * omega) / sinOmega;
                const b = Math.sin(t * omega) / sinOmega;
                const vx = a * originVec[0] + b * destVec[0];
                const vy = a * originVec[1] + b * destVec[1];
                const vz = a * originVec[2] + b * destVec[2];
                const len = Math.hypot(vx, vy, vz) || 1;
                const lift = 1 + Math.sin(t * Math.PI) * archHeight;
                points.push([(vx / len) * lift, (vy / len) * lift, (vz / len) * lift]);
            }

            return {
                hub,
                destVec,
                points,
                progress: hub.offset
            };
        });

        // Subtle latitude rings
        const latRings = [-60, -30, 0, 30, 60].map((lat) => {
            const pts = [];
            for (let lon = -180; lon <= 180; lon += 10) {
                pts.push(latLonToVec(lat, lon));
            }
            return pts;
        });

        let rotY = 1.25; // Start centered nicely around India / Eurasia
        let rotX = -0.30;
        let velY = 0.0028;
        let velX = 0;
        let isDragging = false;
        let lastDragX = 0;
        let lastDragY = 0;
        let hoverLocalX = -9999;
        let hoverLocalY = -9999;
        let pulsePhase = 0;

        const rotateVec = ([x, y, z], rx, ry) => {
            const cosY = Math.cos(ry);
            const sinY = Math.sin(ry);
            const x1 = x * cosY - z * sinY;
            const z1 = x * sinY + z * cosY;

            const cosX = Math.cos(rx);
            const sinX = Math.sin(rx);
            const y2 = y * cosX - z1 * sinX;
            const z2 = y * sinX + z1 * cosX;

            return [x1, y2, z2];
        };

        const projectGlobe = (vec, cx, cy, r) => {
            const [x, y, z] = rotateVec(vec, rotX, rotY);
            const persp = 3.6 / (3.6 - z * 0.65);
            return {
                sx: cx + x * r * persp,
                sy: cy + y * r * persp,
                z
            };
        };

        earthCanvas.addEventListener('pointerdown', (e) => {
            isDragging = true;
            lastDragX = e.clientX;
            lastDragY = e.clientY;
            earthCanvas.setPointerCapture(e.pointerId);
            if (globeStatus) globeStatus.textContent = 'ROTATING GLOBE';
        });

        earthCanvas.addEventListener('pointermove', (e) => {
            const rect = earthCanvas.getBoundingClientRect();
            hoverLocalX = e.clientX - rect.left;
            hoverLocalY = e.clientY - rect.top;

            if (isDragging) {
                const dx = e.clientX - lastDragX;
                const dy = e.clientY - lastDragY;
                rotY -= dx * 0.008;
                rotX = Math.max(-1.1, Math.min(1.1, rotX - dy * 0.007));
                velY = -dx * 0.0022;
                velX = -dy * 0.0018;
                lastDragX = e.clientX;
                lastDragY = e.clientY;
            }
        });

        const stopDrag = () => {
            if (!isDragging) return;
            isDragging = false;
            if (globeStatus) globeStatus.textContent = 'DRAG TO ROTATE';
        };

        earthCanvas.addEventListener('pointerup', stopDrag);
        earthCanvas.addEventListener('pointercancel', stopDrag);
        earthCanvas.addEventListener('mouseleave', () => {
            hoverLocalX = -9999;
            hoverLocalY = -9999;
            stopDrag();
        });

        const renderEarth = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const cw = earthCanvas.clientWidth || 380;
            const ch = earthCanvas.clientHeight || 320;

            if (earthCanvas.width !== cw * dpr || earthCanvas.height !== ch * dpr) {
                earthCanvas.width = cw * dpr;
                earthCanvas.height = ch * dpr;
            }

            gctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            gctx.clearRect(0, 0, cw, ch);

            if (!prefersReducedMotion) {
                pulsePhase += 0.04;
                if (!isDragging) {
                    rotY += velY;
                    rotX = Math.max(-1.05, Math.min(1.05, rotX + velX));
                    // Dampen drag velocity back toward gentle auto-spin
                    velY = velY * 0.96 + 0.0024 * 0.04;
                    velX *= 0.92;
                }
            }

            const cx = cw * 0.5;
            const cy = ch * 0.5;
            const radius = Math.min(cw, ch) * 0.39;

            // Atmospheric glow + dark sphere core
            const atmo = gctx.createRadialGradient(cx - radius * 0.25, cy - radius * 0.25, radius * 0.2, cx, cy, radius * 1.24);
            atmo.addColorStop(0, 'rgba(56, 189, 248, 0.14)');
            atmo.addColorStop(0.68, 'rgba(13, 22, 38, 0.72)');
            atmo.addColorStop(0.82, 'rgba(56, 189, 248, 0.16)');
            atmo.addColorStop(1, 'rgba(6, 7, 10, 0)');

            gctx.fillStyle = atmo;
            gctx.beginPath();
            gctx.arc(cx, cy, radius * 1.24, 0, Math.PI * 2);
            gctx.fill();

            // Crisp globe silhouette rim
            gctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
            gctx.lineWidth = 1;
            gctx.beginPath();
            gctx.arc(cx, cy, radius, 0, Math.PI * 2);
            gctx.stroke();

            // Subtle latitude rings
            latRings.forEach((ring) => {
                gctx.beginPath();
                ring.forEach((pt, idx) => {
                    const p = projectGlobe(pt, cx, cy, radius);
                    if (idx === 0) gctx.moveTo(p.sx, p.sy);
                    else gctx.lineTo(p.sx, p.sy);
                });
                gctx.strokeStyle = 'rgba(125, 211, 252, 0.06)';
                gctx.lineWidth = 0.8;
                gctx.stroke();
            });

            // Landmass dot-matrix
            for (let i = 0; i < globeDots.length; i++) {
                const dot = globeDots[i];
                const p = projectGlobe(dot.v, cx, cy, radius);
                const isFront = p.z > -0.05;
                const alpha = isFront
                    ? Math.max(0.28, Math.min(0.95, 0.45 + p.z * 0.55))
                    : Math.max(0.05, 0.14 + p.z * 0.1);
                const rDot = isFront ? (1.35 + p.z * 0.75) : 1.0;

                gctx.fillStyle = dot.isOriginRegion && isFront
                    ? `rgba(45, 212, 191, ${alpha.toFixed(3)})`
                    : `rgba(125, 211, 252, ${alpha.toFixed(3)})`;
                gctx.beginPath();
                gctx.arc(p.sx, p.sy, rDot, 0, Math.PI * 2);
                gctx.fill();
            }

            // Great-circle connection arcs + flowing data packets
            let hoveredHub = null;

            arcs.forEach((arc) => {
                if (!prefersReducedMotion) {
                    arc.progress = (arc.progress + arc.hub.speed) % 1;
                }

                const projPts = arc.points.map((pt) => projectGlobe(pt, cx, cy, radius));

                // Draw arc segments with depth-based alpha
                for (let i = 0; i < projPts.length - 1; i++) {
                    const p1 = projPts[i];
                    const p2 = projPts[i + 1];
                    const avgZ = (p1.z + p2.z) * 0.5;
                    const segAlpha = avgZ > -0.1 ? 0.34 : 0.08;

                    gctx.strokeStyle = `rgba(56, 189, 248, ${segAlpha})`;
                    gctx.lineWidth = avgZ > 0 ? 1.4 : 0.8;
                    gctx.beginPath();
                    gctx.moveTo(p1.sx, p1.sy);
                    gctx.lineTo(p2.sx, p2.sy);
                    gctx.stroke();
                }

                // Draw flowing glowing packet + tail along arc
                const totalSegs = projPts.length - 1;
                const headFloat = arc.progress * totalSegs;
                const tailLength = 6;
                const startIdx = Math.max(0, Math.floor(headFloat - tailLength));
                const endIdx = Math.min(totalSegs, Math.ceil(headFloat));

                for (let i = startIdx; i < endIdx; i++) {
                    const p1 = projPts[i];
                    const p2 = projPts[i + 1];
                    const ratio = (i - startIdx + 1) / Math.max(1, endIdx - startIdx);
                    const avgZ = (p1.z + p2.z) * 0.5;
                    const pulseAlpha = (avgZ > -0.15 ? 0.95 : 0.2) * ratio;

                    gctx.strokeStyle = `rgba(45, 212, 191, ${pulseAlpha.toFixed(3)})`;
                    gctx.lineWidth = 2.2 * ratio + 0.6;
                    gctx.beginPath();
                    gctx.moveTo(p1.sx, p1.sy);
                    gctx.lineTo(p2.sx, p2.sy);
                    gctx.stroke();
                }

                const headIdx = Math.min(totalSegs, Math.round(headFloat));
                const headPt = projPts[headIdx];
                if (headPt && headPt.z > -0.15) {
                    gctx.fillStyle = '#e0f2fe';
                    gctx.beginPath();
                    gctx.arc(headPt.sx, headPt.sy, 2.4, 0, Math.PI * 2);
                    gctx.fill();
                }

                // Destination node beacon
                const destProj = projectGlobe(arc.destVec, cx, cy, radius);
                if (destProj.z > -0.05) {
                    gctx.fillStyle = '#38bdf8';
                    gctx.beginPath();
                    gctx.arc(destProj.sx, destProj.sy, 3, 0, Math.PI * 2);
                    gctx.fill();

                    const distToMouse = Math.hypot(hoverLocalX - destProj.sx, hoverLocalY - destProj.sy);
                    if (distToMouse < 22) {
                        hoveredHub = { hub: arc.hub, sx: destProj.sx, sy: destProj.sy };
                    }
                }
            });

            // Pune origin pulsing beacon
            const originProj = projectGlobe(originVec, cx, cy, radius);
            if (originProj.z > -0.1) {
                const ringR = 5 + ((Math.sin(pulsePhase) + 1) * 0.5) * 8;
                gctx.strokeStyle = `rgba(45, 212, 191, ${(0.7 - (ringR - 5) * 0.06).toFixed(2)})`;
                gctx.lineWidth = 1.4;
                gctx.beginPath();
                gctx.arc(originProj.sx, originProj.sy, ringR, 0, Math.PI * 2);
                gctx.stroke();

                gctx.fillStyle = '#2dd4bf';
                gctx.beginPath();
                gctx.arc(originProj.sx, originProj.sy, 4.2, 0, Math.PI * 2);
                gctx.fill();

                gctx.font = '600 10px "JetBrains Mono", monospace';
                gctx.fillStyle = '#99f6e4';
                gctx.fillText('PUNE', originProj.sx + 9, originProj.sy - 6);
            }

            // Highlight hovered destination node
            if (hoveredHub) {
                gctx.strokeStyle = '#7dd3fc';
                gctx.lineWidth = 1.5;
                gctx.beginPath();
                gctx.arc(hoveredHub.sx, hoveredHub.sy, 8, 0, Math.PI * 2);
                gctx.stroke();

                gctx.font = '600 10px "JetBrains Mono", monospace';
                gctx.fillStyle = '#f1f4fa';
                gctx.fillText(hoveredHub.hub.name.toUpperCase(), hoveredHub.sx + 10, hoveredHub.sy - 6);

                if (globeStatus && !isDragging) {
                    globeStatus.textContent = `PUNE -> ${hoveredHub.hub.name.toUpperCase()}`;
                }
            } else if (globeStatus && !isDragging) {
                globeStatus.textContent = 'DRAG TO ROTATE';
            }

            if (!prefersReducedMotion) {
                requestAnimationFrame(renderEarth);
            }
        };

        renderEarth();
    }

    /* ===================== SMOOTH SCROLL ===================== */
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (!href || href === '#') return;
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
            }
        });
    });
});
