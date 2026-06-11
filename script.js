document.addEventListener("DOMContentLoaded", () => {
    const htmlElement = document.documentElement;
    const themeToggleBtn = document.getElementById("theme-toggle");
    const navbar = document.getElementById("navbar");
    const hamburger = document.querySelector(".hamburger");
    const navLinks = document.querySelector(".nav-links");
    const hamburgerIcon = hamburger?.querySelector("i");
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const applyTheme = (theme) => {
        htmlElement.setAttribute("data-theme", theme);
        document.dispatchEvent(new CustomEvent("portfolio-theme-change"));
    };

    applyTheme("light");

    themeToggleBtn?.addEventListener("click", () => {
        const currentTheme = htmlElement.getAttribute("data-theme") || "light";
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

    const drawRoundedRect = (context, x, y, width, height, radius) => {
        context.beginPath();
        context.moveTo(x + radius, y);
        context.lineTo(x + width - radius, y);
        context.quadraticCurveTo(x + width, y, x + width, y + radius);
        context.lineTo(x + width, y + height - radius);
        context.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        context.lineTo(x + radius, y + height);
        context.quadraticCurveTo(x, y + height, x, y + height - radius);
        context.lineTo(x, y + radius);
        context.quadraticCurveTo(x, y, x + radius, y);
        context.closePath();
    };

    document.querySelectorAll("[data-command-center]").forEach((panel) => {
        const reducedMotion = reducedMotionQuery.matches;
        const topKRange = panel.querySelector("[data-topk-range]");
        const topKLabel = panel.querySelector("[data-topk-label]");
        const chunkRows = Array.from(panel.querySelectorAll(".cc-chunk-row"));
        const progressFill = panel.querySelector("[data-command-progress]");
        const tokenRate = panel.querySelector("[data-token-rate]");
        const clock = panel.querySelector("[data-cc-clock]");
        const pipeline = Array.from(panel.querySelectorAll("[data-pipeline] span"));
        const modelNodes = Array.from(panel.querySelectorAll(".cc-model-node"));
        const corePulse = panel.querySelector("[data-core-pulse]");

        const getPanelColor = (name) => getComputedStyle(panel).getPropertyValue(name).trim();

        const updateClock = () => {
            if (!clock) return;
            clock.textContent = new Intl.DateTimeFormat("en-US", {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hour12: false
            }).format(new Date());
        };

        const updateChunkBars = (topK) => {
            topKLabel && (topKLabel.textContent = `top-k=${topK}`);

            chunkRows.forEach((row, index) => {
                const score = Number(row.dataset.score || 0);
                const fill = row.querySelector("em");
                const scoreClass = score >= 0.85 ? "score-high" : score >= 0.6 ? "score-mid" : "score-low";

                row.classList.toggle("is-selected", index < topK);
                row.classList.remove("score-high", "score-mid", "score-low");
                row.classList.add(scoreClass);

                if (fill) {
                    fill.style.width = `${Math.round(score * 100)}%`;
                }
            });
        };

        chunkRows.forEach((row) => {
            row.addEventListener("click", () => {
                const nextTopK = Number(row.dataset.index || 1);
                if (topKRange) topKRange.value = String(nextTopK);
                updateChunkBars(nextTopK);
            });
        });

        topKRange?.addEventListener("input", () => {
            updateChunkBars(Number(topKRange.value));
        });

        updateChunkBars(Number(topKRange?.value || 3));

        panel.querySelectorAll(".cc-embedding-stat em").forEach((bar) => {
            requestAnimationFrame(() => {
                bar.style.width = "88%";
            });
        });

        panel.querySelectorAll("[data-toggle-tags] button").forEach((button) => {
            button.addEventListener("click", () => {
                button.classList.toggle("is-on");
            });
        });

        const animateProgress = (value = 91) => {
            if (!progressFill) return;
            progressFill.style.width = "0%";
            requestAnimationFrame(() => {
                progressFill.style.transition = "width 0.7s ease";
                progressFill.style.width = `${value}%`;
            });
        };

        animateProgress();

        const histogram = panel.querySelector("[data-histogram]");
        const drawHistogram = (progress = 1) => {
            if (!histogram) return;
            const context = histogram.getContext("2d");
            const scores = chunkRows.map((row) => Number(row.dataset.score || 0));
            const width = histogram.width;
            const height = histogram.height;
            const gap = 8;
            const barWidth = (width - gap * (scores.length + 1)) / scores.length;

            context.clearRect(0, 0, width, height);

            scores.forEach((score, index) => {
                const x = gap + index * (barWidth + gap);
                const barHeight = Math.max(5, score * (height - 12) * progress);
                const y = height - barHeight - 4;
                context.fillStyle = score >= 0.85 ? getPanelColor("--cc-green") : score >= 0.6 ? getPanelColor("--cc-amber") : getPanelColor("--cc-subtle");
                drawRoundedRect(context, x, y, barWidth, barHeight, 5);
                context.fill();
            });
        };

        if (histogram) {
            if (reducedMotion) {
                drawHistogram(1);
            } else {
                const start = performance.now();
                const animateHistogram = (now) => {
                    const progress = Math.min(1, (now - start) / 700);
                    drawHistogram(progress);
                    if (progress < 1) requestAnimationFrame(animateHistogram);
                };
                requestAnimationFrame(animateHistogram);
            }
        }

        const orbitCanvas = panel.querySelector("[data-orbit-canvas]");
        const orbitContext = orbitCanvas?.getContext("2d");
        const orbitModels = [
            { angle: 270, color: "#4285f4" }, // Gemini
            { angle: 315, color: "#10a37f" }, // OpenAI
            { angle: 0,   color: "#cc785c" }, // Claude
            { angle: 45,  color: "#e59b12" }, // Hugging Face
            { angle: 90,  color: "#2a2a2a" }, // Ollama
            { angle: 135, color: "#13c2c2" }, // LangChain
            { angle: 180, color: "#7c3aed" }, // MCP
            { angle: 225, color: "#00a3b0" }  // Perplexity
        ];
        let orbitPulseUntil = 0;
        let orbitFrame = null;

        const drawOrbit = (now = performance.now()) => {
            if (!orbitCanvas || !orbitContext) return;

            const center = orbitCanvas.width / 2;
            const radius = Math.round(orbitCanvas.width * 0.37);
            const pulse = now < orbitPulseUntil ? 1 : 0;

            orbitContext.clearRect(0, 0, orbitCanvas.width, orbitCanvas.height);

            // Subtle pulsing central glow
            const glowSize = pulse ? 68 : 62;
            const glow = orbitContext.createRadialGradient(center, center, 10, center, center, glowSize);
            glow.addColorStop(0, "rgba(29, 158, 117, 0.14)");
            glow.addColorStop(0.58, "rgba(29, 158, 117, 0.05)");
            glow.addColorStop(1, "rgba(29, 158, 117, 0)");
            orbitContext.fillStyle = glow;
            orbitContext.beginPath();
            orbitContext.arc(center, center, glowSize, 0, Math.PI * 2);
            orbitContext.fill();

            // Concentric radar background rings
            orbitContext.setLineDash([3, 6]);
            orbitContext.strokeStyle = "rgba(29, 158, 117, 0.09)";
            orbitContext.lineWidth = 0.8;
            
            // Inner grid ring
            orbitContext.beginPath();
            orbitContext.arc(center, center, radius * 0.45, 0, Math.PI * 2);
            orbitContext.stroke();

            // Mid grid ring
            orbitContext.beginPath();
            orbitContext.arc(center, center, radius * 0.72, 0, Math.PI * 2);
            orbitContext.stroke();

            // Main outer orbit ring
            orbitContext.setLineDash([6, 8]);
            orbitContext.strokeStyle = pulse ? "rgba(29, 158, 117, 0.3)" : "rgba(29, 158, 117, 0.16)";
            orbitContext.lineWidth = 1.0;
            orbitContext.beginPath();
            orbitContext.arc(center, center, radius, 0, Math.PI * 2);
            orbitContext.stroke();
            orbitContext.setLineDash([]);

            // Draw spokes with fading linear gradients
            orbitModels.forEach((model) => {
                const angle = (model.angle * Math.PI) / 180;
                const x = center + Math.cos(angle) * radius;
                const y = center + Math.sin(angle) * radius;

                const spokeGrad = orbitContext.createLinearGradient(center, center, x, y);
                spokeGrad.addColorStop(0, "rgba(29, 158, 117, 0)");
                spokeGrad.addColorStop(0.48, "rgba(29, 158, 117, 0.06)");
                spokeGrad.addColorStop(1, pulse ? model.color : "rgba(29, 158, 117, 0.28)");

                orbitContext.strokeStyle = spokeGrad;
                orbitContext.lineWidth = pulse ? 1.6 : 0.95;
                orbitContext.beginPath();
                orbitContext.moveTo(center, center);
                orbitContext.lineTo(x, y);
                orbitContext.stroke();
            });

            if (!reducedMotion && now < orbitPulseUntil) {
                orbitFrame = requestAnimationFrame(drawOrbit);
            } else {
                orbitFrame = null;
            }
        };

        drawOrbit();

        const pulseNodes = (nodes = modelNodes) => {
            orbitPulseUntil = performance.now() + 520;
            if (!orbitFrame) {
                orbitFrame = requestAnimationFrame(drawOrbit);
            }
            nodes.forEach((node) => {
                node.classList.add("is-core-pulse");
                window.setTimeout(() => node.classList.remove("is-core-pulse"), 540);
            });
        };

        corePulse?.addEventListener("click", () => pulseNodes());

        modelNodes.forEach((node) => {
            node.addEventListener("click", () => {
                node.classList.add("is-pulsing");
                window.setTimeout(() => node.classList.remove("is-pulsing"), 520);
                pulseNodes([node]);

                if (progressFill) {
                    progressFill.style.width = "30%";
                    window.setTimeout(() => {
                        progressFill.style.width = "91%";
                    }, 420);
                }
            });
        });

        const waveform = panel.querySelector("[data-waveform]");
        const waveformContext = waveform?.getContext("2d");
        let wavePhase = 0;

        const drawWaveform = () => {
            if (!waveform || !waveformContext) return;
            waveformContext.clearRect(0, 0, waveform.width, waveform.height);
            waveformContext.beginPath();

            for (let x = 0; x < waveform.width; x += 1) {
                const y = 22 + Math.sin((x + wavePhase) * 0.1) * 8 + Math.sin((x + wavePhase) * 0.035) * 4;
                if (x === 0) {
                    waveformContext.moveTo(x, y);
                } else {
                    waveformContext.lineTo(x, y);
                }
            }

            waveformContext.strokeStyle = getPanelColor("--cc-green");
            waveformContext.lineWidth = 1.7;
            waveformContext.lineCap = "round";
            waveformContext.stroke();

            if (!reducedMotion) {
                wavePhase += 0.58; // Slower wave speed (slow slow)
                requestAnimationFrame(drawWaveform);
            }
        };

        drawWaveform();

        const lossCanvas = panel.querySelector("[data-loss-canvas]");
        const drawLoss = () => {
            if (!lossCanvas) return;
            const context = lossCanvas.getContext("2d");
            context.clearRect(0, 0, lossCanvas.width, lossCanvas.height);
            context.beginPath();

            for (let x = 0; x < lossCanvas.width; x += 1) {
                const decay = Math.exp(-x / 55);
                const y = 6 + decay * 26 + Math.sin(x * 0.16) * 1.5;
                if (x === 0) {
                    context.moveTo(x, y);
                } else {
                    context.lineTo(x, y);
                }
            }

            context.strokeStyle = getPanelColor("--cc-coral");
            context.lineWidth = 1.6;
            context.stroke();
        };

        drawLoss();

        let pipelineIndex = 0;
        const updatePipeline = () => {
            pipeline.forEach((step, index) => {
                step.classList.toggle("is-active", index === pipelineIndex);
            });
            pipelineIndex = (pipelineIndex + 1) % pipeline.length;
        };

        const updateTokenRate = () => {
            if (!tokenRate) return;
            tokenRate.textContent = String(Math.round(230 + Math.random() * 50));
        };

        const updateMetrics = () => {
            const f1 = panel.querySelector('[data-metric="f1"]');
            const latency = panel.querySelector('[data-metric="latency"]');
            const precision = panel.querySelector('[data-metric="precision"]');
            const recall = panel.querySelector('[data-metric="recall"]');

            f1 && (f1.textContent = (0.9 + Math.random() * 0.025).toFixed(2));
            latency && (latency.textContent = `${Math.round(34 + Math.random() * 9)}ms`);
            precision && (precision.textContent = `${Math.round(92 + Math.random() * 4)}%`);
            recall && (recall.textContent = `${Math.round(87 + Math.random() * 4)}%`);
        };

        updateClock();
        updateTokenRate();
        updatePipeline();
        updateMetrics();

        if (!reducedMotion) {
            window.setInterval(updateClock, 1000);
            window.setInterval(updateTokenRate, 2600);
            window.setInterval(updateMetrics, 2600);
            window.setInterval(updatePipeline, 1800);
        }

        document.addEventListener("portfolio-theme-change", () => {
            drawHistogram(1);
            drawLoss();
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
