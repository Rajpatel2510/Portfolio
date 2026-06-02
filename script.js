document.addEventListener("DOMContentLoaded", () => {
    const htmlElement = document.documentElement;
    const themeToggleBtn = document.getElementById("theme-toggle");
    const navbar = document.getElementById("navbar");
    const hamburger = document.querySelector(".hamburger");
    const navLinks = document.querySelector(".nav-links");
    const hamburgerIcon = hamburger?.querySelector("i");
    const systemThemeQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const getSystemTheme = () => systemThemeQuery.matches ? "dark" : "light";

    const applyTheme = (theme) => {
        htmlElement.setAttribute("data-theme", theme);
        document.dispatchEvent(new CustomEvent("portfolio-theme-change"));
    };

    applyTheme(getSystemTheme());

    systemThemeQuery.addEventListener("change", () => {
        applyTheme(getSystemTheme());
    });

    themeToggleBtn?.addEventListener("click", () => {
        const currentTheme = htmlElement.getAttribute("data-theme") || "dark";
        const nextTheme = currentTheme === "dark" ? "light" : "dark";

        applyTheme(nextTheme);
    });

    const updateNavbar = () => {
        if (!navbar) return;
        navbar.classList.toggle("scrolled", window.scrollY > 12);
    };

    updateNavbar();
    window.addEventListener("scroll", updateNavbar, { passive: true });

    const closeMenu = () => {
        navLinks?.classList.remove("active");
        hamburger?.setAttribute("aria-expanded", "false");
        hamburgerIcon?.classList.remove("ph-x");
        hamburgerIcon?.classList.add("ph-list");
    };

    hamburger?.addEventListener("click", () => {
        const isOpen = navLinks?.classList.toggle("active") ?? false;
        hamburger.setAttribute("aria-expanded", String(isOpen));
        hamburgerIcon?.classList.toggle("ph-list", !isOpen);
        hamburgerIcon?.classList.toggle("ph-x", isOpen);
    });

    document.querySelectorAll(".nav-link").forEach((link) => {
        link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeMenu();
        }
    });

    const revealElements = document.querySelectorAll(".reveal");

    if ("IntersectionObserver" in window) {
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("active");
                    revealObserver.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.12,
            rootMargin: "0px 0px -50px 0px"
        });

        revealElements.forEach((element) => revealObserver.observe(element));
    } else {
        revealElements.forEach((element) => element.classList.add("active"));
    }

    const spotlightCards = document.querySelectorAll(".surface-card, .timeline-card, .education-panel, .project-card, .contact-panel, .hero-facts div");

    spotlightCards.forEach((card) => {
        card.addEventListener("pointermove", (event) => {
            const rect = card.getBoundingClientRect();
            const x = ((event.clientX - rect.left) / rect.width) * 100;
            const y = ((event.clientY - rect.top) / rect.height) * 100;

            card.style.setProperty("--mx", `${x}%`);
            card.style.setProperty("--my", `${y}%`);
        });
    });

    const chunkSets = [
        [
            ["chunk_042", "0.94"],
            ["chunk_017", "0.81"],
            ["chunk_089", "0.73"],
            ["chunk_003", "0.61"],
            ["chunk_055", "0.48"]
        ],
        [
            ["chunk_031", "0.91"],
            ["chunk_074", "0.78"],
            ["chunk_022", "0.69"],
            ["chunk_061", "0.57"],
            ["chunk_008", "0.43"]
        ],
        [
            ["chunk_067", "0.96"],
            ["chunk_011", "0.83"],
            ["chunk_048", "0.70"],
            ["chunk_095", "0.55"],
            ["chunk_029", "0.41"]
        ]
    ];

    const monitorTimers = new WeakMap();

    const createTimerStore = () => {
        const timeouts = new Set();
        const intervals = new Set();

        return {
            setTimeout(callback, delay) {
                const id = window.setTimeout(() => {
                    timeouts.delete(id);
                    callback();
                }, delay);
                timeouts.add(id);
                return id;
            },
            setInterval(callback, delay) {
                const id = window.setInterval(callback, delay);
                intervals.add(id);
                return id;
            },
            clearAll() {
                timeouts.forEach((id) => window.clearTimeout(id));
                intervals.forEach((id) => window.clearInterval(id));
                timeouts.clear();
                intervals.clear();
            }
        };
    };

    const getCssVar = (name) => getComputedStyle(htmlElement).getPropertyValue(name).trim();

    const getScoreClass = (score) => {
        const value = Number(score);
        if (value > 0.85) return "score-high";
        if (value >= 0.6) return "score-mid";
        return "score-low";
    };

    const renderChunkSet = (rows, setIndex) => {
        chunkSets[setIndex].forEach(([id, score], index) => {
            const row = rows[index];
            const label = row?.querySelector(".chunk-id");
            const badge = row?.querySelector("b");

            if (!row || !label || !badge) return;

            row.className = `chunk-row monitor-reveal is-visible${index === 0 ? " is-active" : ""}`;
            label.textContent = id;
            badge.textContent = score;
            badge.className = getScoreClass(score);
        });
    };

    const flashActiveChunk = (row, timers) => {
        row.classList.add("is-flashing", "is-glowing");
        timers.setTimeout(() => row.classList.remove("is-glowing"), 400);
        timers.setTimeout(() => row.classList.remove("is-flashing"), 320);
    };

    const setupChunkCycle = (panel, timers, reducedMotion) => {
        const rows = Array.from(panel.querySelectorAll(".chunk-row"));
        let setIndex = 0;

        renderChunkSet(rows, setIndex);

        if (rows[0]) {
            flashActiveChunk(rows[0], timers);
        }

        if (reducedMotion) return;

        timers.setInterval(() => {
            rows.forEach((row) => row.classList.add("is-hiding"));

            timers.setTimeout(() => {
                setIndex = (setIndex + 1) % chunkSets.length;
                renderChunkSet(rows, setIndex);

                rows.forEach((row, index) => {
                    row.classList.add("is-entering");
                    row.style.transitionDelay = `${index * 70}ms`;

                    timers.setTimeout(() => {
                        row.classList.remove("is-entering");
                    }, index * 70 + 20);
                });

                if (rows[0]) {
                    flashActiveChunk(rows[0], timers);
                }

                timers.setTimeout(() => {
                    rows.forEach((row) => {
                        row.style.transitionDelay = "";
                    });
                }, 520);
            }, 200);
        }, 3800);
    };

    const setupSparkline = (panel, timers, reducedMotion) => {
        const canvas = panel.querySelector("[data-sparkline]");
        const stat = panel.querySelector("[data-sparkline-stat]");
        if (!canvas || !stat) return;

        const context = canvas.getContext("2d");
        const offscreen = document.createElement("canvas");
        offscreen.width = canvas.width;
        offscreen.height = canvas.height;
        const offscreenContext = offscreen.getContext("2d");
        let readings = Array.from({ length: 20 }, () => 160 + Math.random() * 200);

        const draw = () => {
            const width = canvas.width;
            const height = canvas.height;
            const min = 140;
            const max = 380;
            const average = Math.round(readings.reduce((sum, value) => sum + value, 0) / readings.length);

            offscreenContext.clearRect(0, 0, width, height);
            offscreenContext.beginPath();

            readings.forEach((value, index) => {
                const x = (index / (readings.length - 1)) * (width - 4) + 2;
                const y = height - 4 - ((value - min) / (max - min)) * (height - 8);

                if (index === 0) {
                    offscreenContext.moveTo(x, y);
                } else {
                    offscreenContext.lineTo(x, y);
                }
            });

            offscreenContext.strokeStyle = getCssVar("--sparkline");
            offscreenContext.lineWidth = 1.5;
            offscreenContext.lineCap = "round";
            offscreenContext.lineJoin = "round";
            offscreenContext.stroke();
            context.clearRect(0, 0, width, height);
            context.drawImage(offscreen, 0, 0);
            stat.textContent = `avg ${average} tok/s`;
        };

        draw();
        document.addEventListener("portfolio-theme-change", draw);

        if (reducedMotion) return;

        timers.setInterval(() => {
            window.requestAnimationFrame(() => {
                readings = readings.slice(1).concat(160 + Math.random() * 200);
                draw();
            });
        }, 750);
    };

    const setupStream = (panel, timers, reducedMotion) => {
        const stream = panel.querySelector("[data-monitor-stream]");
        const cursor = panel.querySelector("[data-monitor-cursor]");
        const tags = panel.querySelector("[data-output-tags]");
        if (!stream || !cursor) return;

        const text = stream.dataset.streamText || "";
        const speed = reducedMotion ? 8 : 36;
        let tagsShown = false;

        const typeText = () => {
            stream.classList.remove("is-fading");
            cursor.classList.remove("is-visible");
            stream.textContent = "";

            let index = 0;
            const id = timers.setInterval(() => {
                index += 1;
                stream.textContent = text.slice(0, index);

                if (index >= text.length) {
                    window.clearInterval(id);
                    cursor.classList.add("is-visible");

                    if (!tagsShown && tags) {
                        tagsShown = true;
                        timers.setTimeout(() => tags.classList.add("is-visible"), 400);
                    }

                    if (reducedMotion) return;

                    timers.setTimeout(() => {
                        stream.classList.add("is-fading");
                        cursor.classList.remove("is-visible");
                    }, 1590);

                    timers.setTimeout(typeText, 2040);
                }
            }, speed);
        };

        typeText();
    };

    const setupProgress = (panel, timers, reducedMotion) => {
        const fill = panel.querySelector("[data-progress-fill]");
        if (!fill) return;

        const fillTo = (value) => {
            fill.style.transition = "none";
            fill.style.width = "0%";

            window.requestAnimationFrame(() => {
                window.requestAnimationFrame(() => {
                    fill.style.transition = reducedMotion ? "none" : "width 2.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)";
                    fill.style.width = `${value}%`;
                });
            });
        };

        if (reducedMotion) {
            fill.style.width = "82%";
            return;
        }

        timers.setTimeout(() => fillTo(82), 1500);
        timers.setInterval(() => {
            fillTo(Math.round(73 + Math.random() * 22));
        }, 5500);
    };

    const revealMonitor = (panel, timers, reducedMotion) => {
        const show = (selector) => {
            panel.querySelectorAll(selector).forEach((element) => element.classList.add("is-visible"));
        };

        if (reducedMotion) {
            panel.classList.add("is-ready");
            show(".monitor-reveal");
            panel.querySelector("[data-output-tags]")?.classList.add("is-visible");
            return;
        }

        timers.setTimeout(() => show(".monitor-chip-in"), 100);

        panel.querySelectorAll(".chunk-row").forEach((row, index) => {
            timers.setTimeout(() => row.classList.add("is-visible"), 200 + index * 65);
        });

        timers.setTimeout(() => {
            show(".monitor-flow");
            panel.classList.add("is-ready");
        }, 420);
        timers.setTimeout(() => show(".rp-monitor-card"), 480);
        timers.setTimeout(() => show(".thinking-ring"), 580);
        timers.setTimeout(() => show(".monitor-chip-out"), 680);
        timers.setTimeout(() => show(".output-card"), 750);
        timers.setTimeout(() => show(".sparkline"), 860);
        timers.setTimeout(() => show(".sparkline-stat, .processing-pill, .eval-row, .chunk-stat"), 900);
    };

    document.querySelectorAll("[data-ai-monitor]").forEach((panel) => {
        const timers = createTimerStore();
        const reducedMotion = reducedMotionQuery.matches;

        monitorTimers.set(panel, timers);
        revealMonitor(panel, timers, reducedMotion);
        setupChunkCycle(panel, timers, reducedMotion);
        setupSparkline(panel, timers, reducedMotion);
        setupStream(panel, timers, reducedMotion);
        setupProgress(panel, timers, reducedMotion);
    });
});
