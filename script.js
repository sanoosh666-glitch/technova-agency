const TechNova = (() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const select = (selector, scope = document) => scope.querySelector(selector);
    const selectAll = (selector, scope = document) => [...scope.querySelectorAll(selector)];

    const initLoader = () => {
        const loader = select("#loader");
        if (!loader) return;

        document.body.classList.add("loading");

        window.addEventListener("load", () => {
            window.setTimeout(() => {
                loader.classList.add("loader-hidden");
                document.body.classList.remove("loading");
            }, prefersReducedMotion ? 100 : 1200);
        }, { once: true });
    };

    const initScrollProgress = () => {
        const progressBar = select("#progress-bar");
        if (!progressBar) return;

        const updateProgress = () => {
            const scrollable = document.documentElement.scrollHeight - window.innerHeight;
            const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
            progressBar.style.width = `${Math.min(progress, 100)}%`;
        };

        updateProgress();
        window.addEventListener("scroll", updateProgress, { passive: true });
        window.addEventListener("resize", updateProgress);
    };

    const initMobileMenu = () => {
        const menu = select("#mobileMenu");
        const openButton = select(".menu-toggle");
        const closeButton = select(".menu-close");
        const menuLinks = selectAll(".mobile-menu a");

        if (!menu || !openButton || !closeButton) return;

        const setMenu = (isOpen) => {
            menu.classList.toggle("active", isOpen);
            document.body.classList.toggle("menu-open", isOpen);
            openButton.setAttribute("aria-expanded", String(isOpen));
        };

        openButton.addEventListener("click", () => setMenu(true));
        closeButton.addEventListener("click", () => setMenu(false));
        menuLinks.forEach((link) => link.addEventListener("click", () => setMenu(false)));

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") setMenu(false);
        });
    };

    const initRevealAnimations = () => {
        const revealItems = selectAll(".reveal");
        if (!revealItems.length) return;

        selectAll(".stagger-group").forEach((group) => {
            selectAll(".reveal", group).forEach((item, index) => {
                item.style.setProperty("--delay", `${index * 90}ms`);
            });
        });

        if (prefersReducedMotion) {
            revealItems.forEach((item) => item.classList.add("is-visible"));
            return;
        }

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            });
        }, {
            threshold: 0.18,
            rootMargin: "0px 0px -70px 0px"
        });

        revealItems.forEach((item) => observer.observe(item));
    };

    const initCounters = () => {
        const counters = selectAll(".counter");
        if (!counters.length) return;

        const formatValue = (value, target) => `${Math.round(value)}${target === 99 ? "%" : "+"}`;

        const animateCounter = (counter) => {
            const target = Number(counter.dataset.target || 0);
            const duration = prefersReducedMotion ? 1 : 1300;
            const start = performance.now();

            const tick = (now) => {
                const elapsed = now - start;
                const progress = Math.min(elapsed / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3);
                counter.textContent = formatValue(target * eased, target);

                if (progress < 1) {
                    requestAnimationFrame(tick);
                } else {
                    counter.textContent = formatValue(target, target);
                }
            };

            requestAnimationFrame(tick);
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                animateCounter(entry.target);
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.45 });

        counters.forEach((counter) => observer.observe(counter));
    };

    const initCursorGlow = () => {
        const glow = select(".cursor-glow");
        if (!glow || prefersReducedMotion || window.matchMedia("(pointer: coarse)").matches) return;

        let targetX = window.innerWidth / 2;
        let targetY = window.innerHeight / 2;
        let currentX = targetX;
        let currentY = targetY;

        window.addEventListener("pointermove", (event) => {
            targetX = event.clientX;
            targetY = event.clientY;
        }, { passive: true });

        const render = () => {
            currentX += (targetX - currentX) * 0.16;
            currentY += (targetY - currentY) * 0.16;
            glow.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;
            requestAnimationFrame(render);
        };

        render();
    };

    const initMagneticButtons = () => {
        const buttons = selectAll(".magnetic");
        if (!buttons.length || prefersReducedMotion || window.matchMedia("(pointer: coarse)").matches) return;

        buttons.forEach((button) => {
            button.addEventListener("pointermove", (event) => {
                const rect = button.getBoundingClientRect();
                const x = event.clientX - rect.left - rect.width / 2;
                const y = event.clientY - rect.top - rect.height / 2;
                button.style.transform = `translate3d(${x * 0.18}px, ${y * 0.24}px, 0)`;
            });

            button.addEventListener("pointerleave", () => {
                button.style.transform = "translate3d(0, 0, 0)";
            });
        });
    };

    const initReactiveSphere = () => {
        const stage = select(".sphere-stage");
        if (!stage || prefersReducedMotion) return;

        let targetX = 0;
        let targetY = 0;
        let currentX = 0;
        let currentY = 0;

        window.addEventListener("pointermove", (event) => {
            const x = (event.clientX / window.innerWidth) - 0.5;
            const y = (event.clientY / window.innerHeight) - 0.5;
            targetX = x * 22;
            targetY = y * -18;
        }, { passive: true });

        const render = () => {
            currentX += (targetX - currentX) * 0.08;
            currentY += (targetY - currentY) * 0.08;
            stage.style.transform = `rotateX(${currentY}deg) rotateY(${currentX}deg)`;
            requestAnimationFrame(render);
        };

        render();
    };

    const initInteractiveCards = () => {
        const cards = selectAll(".service-card, .process-card, .testimonial-card, .stat-box, .contact-form");
        if (!cards.length || window.matchMedia("(pointer: coarse)").matches) return;

        cards.forEach((card) => {
            card.addEventListener("pointermove", (event) => {
                const rect = card.getBoundingClientRect();
                const x = ((event.clientX - rect.left) / rect.width) * 100;
                const y = ((event.clientY - rect.top) / rect.height) * 100;
                card.style.setProperty("--mx", `${x}%`);
                card.style.setProperty("--my", `${y}%`);
            });
        });
    };

    const initContactForm = () => {
        const form = select(".contact-form");
        if (!form) return;

        form.addEventListener("submit", (event) => {
            event.preventDefault();
            form.reset();
        });
    };

    const init = () => {
        initLoader();
        initScrollProgress();
        initMobileMenu();
        initRevealAnimations();
        initCounters();
        initCursorGlow();
        initMagneticButtons();
        initReactiveSphere();
        initInteractiveCards();
        initContactForm();
    };

    return { init };
})();

document.addEventListener("DOMContentLoaded", TechNova.init);
