// ══════════════════════════════════════════════════════════════
// SochTrace AI — Fully Functional Standalone Engine
// All analysis runs locally in the browser. Backend is optional.
// ══════════════════════════════════════════════════════════════

const API_URL = 'http://localhost:5000/api';

document.addEventListener('DOMContentLoaded', () => {

    // ──────────────────────────────────────────
    // Tab Navigation
    // ──────────────────────────────────────────
    const navItems = document.querySelectorAll('.nav-item');
    const tabPanes = document.querySelectorAll('.tab-pane');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            navItems.forEach(nav => nav.classList.remove('active'));
            tabPanes.forEach(pane => pane.classList.remove('active'));
            item.classList.add('active');
            const targetTab = item.getAttribute('data-tab');
            document.getElementById(`view-${targetTab}`).classList.add('active');
        });
    });

    // ──────────────────────────────────────────
    // Persistent State (localStorage)
    // ──────────────────────────────────────────
    const STORAGE_KEYS = {
        stats: 'sochtrace_stats',
        journal: 'sochtrace_journal',
        history: 'sochtrace_history'
    };

    const defaultStats = {
        insightStreaks: 0,
        paradigmShifts: 0,
        wisdomScore: 0,
        level: 1,
        title: "Novice Thinker",
        xpToNextLevel: 200,
        totalXp: 0,
        analysisCount: 0,
        socraticCount: 0,
        debateCount: 0,
        temporalCount: 0,
        networkCount: 0,
        achievements: [
            { name: "First Trace", desc: "Completed your first thought analysis", icon: "🧬", unlocked: false, condition: 'analysisCount >= 1' },
            { name: "Deep Diver", desc: "Analyzed 5 thoughts", icon: "🌊", unlocked: false, condition: 'analysisCount >= 5' },
            { name: "Bias Buster", desc: "Used the Socratic engine 5 times", icon: "🎯", unlocked: false, condition: 'socraticCount >= 5' },
            { name: "Time Lord", desc: "Used temporal tracking 3 times", icon: "⏳", unlocked: false, condition: 'temporalCount >= 3' },
            { name: "Network Architect", desc: "Mapped belief networks 3 times", icon: "🕸️", unlocked: false, condition: 'networkCount >= 3' },
            { name: "Devil's Advocate", desc: "Completed 5 debate sessions", icon: "😈", unlocked: false, condition: 'debateCount >= 5' },
            { name: "Paradigm Pioneer", desc: "Achieved 5 paradigm shifts", icon: "🚀", unlocked: false, condition: 'paradigmShifts >= 5' },
            { name: "Wisdom Sage", desc: "Reached Wisdom Score of 10,000", icon: "🧙", unlocked: false, condition: 'wisdomScore >= 10000' }
        ]
    };

    let stats = loadFromStorage(STORAGE_KEYS.stats) || JSON.parse(JSON.stringify(defaultStats));
    let journalEntries = loadFromStorage(STORAGE_KEYS.journal) || [];

    function loadFromStorage(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch(e) { return null; }
    }
    function saveToStorage(key, data) {
        try { localStorage.setItem(key, JSON.stringify(data)); } catch(e) {}
    }

    // ──────────────────────────────────────────
    // Stats Management
    // ──────────────────────────────────────────
    const TITLES = [
        "Novice Thinker", "Thought Apprentice", "Mind Explorer",
        "Cognitive Navigator", "Insight Seeker", "Pattern Finder",
        "Cognitive Explorer", "Wisdom Weaver", "Paradigm Shifter",
        "Thought Architect", "Consciousness Master", "Enlightened Sage"
    ];

    function updateSidebarStats() {
        document.getElementById('wisdomScore').textContent = stats.wisdomScore.toLocaleString();
        document.getElementById('streakCount').textContent = `🔥 ${stats.insightStreaks} Streak`;
        document.getElementById('shiftCount').textContent = `✨ ${stats.paradigmShifts} Shifts`;
        document.getElementById('levelBadge').textContent = `Lv. ${stats.level}`;
        const xpPercent = Math.max(5, 100 - (stats.xpToNextLevel / (stats.level * 200) * 100));
        document.getElementById('xpBar').style.width = `${xpPercent}%`;
    }

    function updateGamificationView() {
        document.getElementById('levelNumber').textContent = stats.level;
        document.getElementById('titleLabel').textContent = stats.title;
        document.getElementById('statWisdom').textContent = stats.wisdomScore.toLocaleString();
        document.getElementById('statStreak').textContent = stats.insightStreaks;
        document.getElementById('statShifts').textContent = stats.paradigmShifts;
        document.getElementById('xpToNext').textContent = stats.xpToNextLevel;
        const xpPercent = Math.max(5, 100 - (stats.xpToNextLevel / (stats.level * 200) * 100));
        document.getElementById('xpBarBig').style.width = `${xpPercent}%`;

        // Check achievements
        checkAchievements();

        // Render achievements
        const grid = document.getElementById('achievementsList');
        grid.innerHTML = stats.achievements.map(a => `
            <div class="achievement-card ${a.unlocked ? 'unlocked' : 'locked'}">
                <span class="achievement-icon">${a.icon}</span>
                <h5>${a.name}</h5>
                <p>${a.desc}</p>
                ${a.unlocked ? '<span class="achievement-badge">✓ Unlocked</span>' : '<span class="achievement-badge locked-badge">🔒 Locked</span>'}
            </div>
        `).join('');
    }

    function checkAchievements() {
        let newUnlocks = [];
        stats.achievements.forEach(a => {
            if (!a.unlocked) {
                try {
                    // Safely evaluate the condition
                    const result = evaluateCondition(a.condition);
                    if (result) {
                        a.unlocked = true;
                        newUnlocks.push(a.name);
                    }
                } catch(e) {}
            }
        });
        if (newUnlocks.length > 0) {
            saveToStorage(STORAGE_KEYS.stats, stats);
            newUnlocks.forEach(name => {
                setTimeout(() => showToast(`🏆 Achievement Unlocked: ${name}!`), 500);
            });
        }
    }

    function evaluateCondition(condition) {
        // Safe evaluation using stats properties
        const s = stats;
        return new Function('analysisCount', 'socraticCount', 'debateCount', 'temporalCount', 'networkCount', 'paradigmShifts', 'wisdomScore', 'insightStreaks',
            `return ${condition};`
        )(s.analysisCount || 0, s.socraticCount || 0, s.debateCount || 0, s.temporalCount || 0, s.networkCount || 0, s.paradigmShifts || 0, s.wisdomScore || 0, s.insightStreaks || 0);
    }

    function addXP(amount, action) {
        stats.wisdomScore += amount;
        stats.totalXp += amount;
        stats.xpToNextLevel -= amount;
        stats.insightStreaks += 1;

        // Track specific counts
        if (action === 'analyze') stats.analysisCount = (stats.analysisCount || 0) + 1;
        if (action === 'socratic') stats.socraticCount = (stats.socraticCount || 0) + 1;
        if (action === 'debate') {
            stats.debateCount = (stats.debateCount || 0) + 1;
            stats.paradigmShifts += 1;
        }
        if (action === 'temporal') stats.temporalCount = (stats.temporalCount || 0) + 1;
        if (action === 'network') stats.networkCount = (stats.networkCount || 0) + 1;

        // Level up check
        while (stats.xpToNextLevel <= 0) {
            stats.level += 1;
            stats.xpToNextLevel += stats.level * 200;
            stats.title = TITLES[Math.min(stats.level - 1, TITLES.length - 1)];
            showToast(`🎉 Level Up! You are now Level ${stats.level}: ${stats.title}`);
        }

        updateSidebarStats();
        updateGamificationView();
        saveToStorage(STORAGE_KEYS.stats, stats);
    }

    // ──────────────────────────────────────────
    // Toast Notifications
    // ──────────────────────────────────────────
    function showToast(message) {
        const toast = document.getElementById('toast');
        document.getElementById('toastMessage').textContent = message;
        toast.classList.remove('hidden');
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.classList.add('hidden'), 400);
        }, 2500);
    }

    // ──────────────────────────────────────────
    // Loading Button Helper
    // ──────────────────────────────────────────
    function setLoading(btn, loading, loadingText = 'Processing...') {
        if (loading) {
            btn._originalHTML = btn.innerHTML;
            btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> <span>${loadingText}</span>`;
            btn.style.opacity = '0.8';
            btn.style.pointerEvents = 'none';
        } else {
            btn.innerHTML = btn._originalHTML;
            btn.style.opacity = '1';
            btn.style.pointerEvents = 'auto';
        }
    }

    function populateList(el, items) {
        el.innerHTML = items.map(item => `<li>${item}</li>`).join('');
    }

    // Simulate a brief AI "thinking" delay for realism
    function simulateDelay() {
        return new Promise(resolve => setTimeout(resolve, 600 + Math.random() * 800));
    }

    // ══════════════════════════════════════════════════════
    // LOCAL ANALYSIS ENGINE (mirrors server logic)
    // ══════════════════════════════════════════════════════

    function generateMeaningShift(oldT, newT) {
        const shifts = [
            `Evolution from "${oldT.substring(0, 35)}…" toward a more nuanced understanding of "${newT.substring(0, 35)}…"`,
            "A paradigmatic shift from absolutist thinking to contextual awareness — moving from rigid certainty toward fluid understanding.",
            "Movement from external validation seeking to internal compass alignment — the locus of control has shifted inward.",
            "Transition from fear-based reasoning to curiosity-driven exploration — anxiety has transformed into openness."
        ];
        if (oldT.includes('must') || oldT.includes('never') || oldT.includes('always')) return shifts[1];
        if (oldT.includes('success') || oldT.includes('win')) return shifts[2];
        if (oldT.includes('fear') || oldT.includes('worry')) return shifts[3];
        return shifts[0];
    }

    function generateLostNuances(text) {
        const nuances = [];
        if (text.includes('must') || text.includes('should')) nuances.push("Clarity of moral conviction");
        if (text.includes('never') || text.includes('always')) nuances.push("Simplicity of binary thinking");
        if (text.includes('success')) nuances.push("Clear success metrics");
        if (text.includes('discipline')) nuances.push("Structured self-regulation");
        if (text.includes('certain')) nuances.push("Immediate confidence in decisions");
        if (text.includes('rigid')) nuances.push("Predictable consistency");
        if (text.includes('strength') || text.includes('strong')) nuances.push("Traditional definitions of power");
        if (nuances.length === 0) nuances.push("Direct simplicity", "Unconditional commitment");
        return nuances;
    }

    function generateNewDimensions(text) {
        const dims = [];
        if (text.includes('vulnerab')) dims.push("Emotional intelligence and vulnerability as a superpower");
        if (text.includes('uncertain') || text.includes('adapt')) dims.push("Adaptive resilience in the face of ambiguity");
        if (text.includes('connect') || text.includes('empath')) dims.push("Empathetic understanding across perspectives");
        if (text.includes('strength') || text.includes('strong')) dims.push("Redefined strength paradigm — power through flexibility");
        if (text.includes('embrace')) dims.push("Active acceptance rather than passive resignation");
        if (text.includes('deep')) dims.push("Depth of interpersonal understanding");
        dims.push("Systems thinking", "Long-term perspective");
        return [...new Set(dims)];
    }

    function generateContradictions(oldT, newT) {
        const contradictions = [];
        if (oldT.includes('weakness') && newT.includes('vulnerab')) {
            contradictions.push("Previously rejected vulnerability, now sees it as a form of strength");
        }
        if (oldT.includes('certain') && newT.includes('uncertain')) {
            contradictions.push("Certainty was once prized; now uncertainty is embraced as generative");
        }
        if (oldT.includes('rigid') && newT.includes('adapt')) {
            contradictions.push("Rigidity has transformed into adaptability");
        }
        if (oldT.includes('never') && newT.includes('embrace')) {
            contradictions.push("What was forbidden is now welcomed");
        }
        if (oldT.includes('must') && newT.includes('allow')) {
            contradictions.push("Compulsion has evolved into permission");
        }
        if (contradictions.length === 0) {
            contradictions.push("Earlier convictions now serve as stepping stones rather than foundations");
        }
        return contradictions;
    }

    function detectBiases(oldT, newT) {
        const biases = [];
        if (oldT.includes('must') || oldT.includes('always') || oldT.includes('never')) {
            biases.push("All-or-nothing thinking (old thought)");
        }
        biases.push("Confirmation bias — tendency to align new evidence with current identity");
        biases.push("Hindsight bias — reinterpreting the past through the present lens");
        if (newT.includes('true') || newT.includes('real')) {
            biases.push("Anchoring bias — the new framework may become just as rigid");
        }
        if (oldT.includes('success') || newT.includes('success')) {
            biases.push("Survivorship bias — focusing on what worked, ignoring failures");
        }
        return biases;
    }

    function detectEmotionalTone(text) {
        const positive = ['strength', 'love', 'connect', 'grow', 'adapt', 'embrace', 'deep', 'open', 'curious', 'hope'];
        const negative = ['never', 'must', 'fear', 'rigid', 'weak', 'fail', 'worry', 'anxiety'];
        let score = 0;
        positive.forEach(w => { if (text.toLowerCase().includes(w)) score++; });
        negative.forEach(w => { if (text.toLowerCase().includes(w)) score--; });
        if (score > 2) return "Expansive / Growth-Oriented";
        if (score > 0) return "Positive / Growth-Oriented";
        if (score < -1) return "Restrictive / Fear-Based";
        return "Neutral / Contemplative";
    }

    function summarizePhase(text) {
        if (text.includes('must') || text.includes('never') || text.includes('rigid')) return "Linear & Absolute";
        if (text.includes('uncertain') || text.includes('question')) return "Questioning & Transitional";
        if (text.includes('connect') || text.includes('adapt') || text.includes('embrace')) return "Interconnected & Relational";
        return "Explorative & Open";
    }

    function generateSocraticQuestions(thought) {
        const questions = [
            `What fundamental assumption underlies "${thought.substring(0, 35)}…"?`,
            "If the opposite of this were true, what would change in your daily life?",
            "What experience first planted the seed of this thought?",
            "Who benefits from you believing this — and who is harmed?",
            "What would you need to see or experience to change this belief?",
            "How would your 10-year-old self respond to this thought?",
            "Is this thought a conclusion, or still an evolving hypothesis?"
        ];
        // Shuffle and pick 4-5
        return questions.sort(() => Math.random() - 0.5).slice(0, 4 + Math.floor(Math.random() * 2));
    }

    function generateDevilsAdvocate(thought) {
        const challenges = [
            `If "${thought.substring(0, 40)}…" is entirely wrong, perhaps certainty and rigidity serve necessary protective functions. What then?`,
            `What if "${thought.substring(0, 40)}…" is merely the pendulum swinging too far in the opposite direction?`,
            `Consider: by embracing this thought so fully, you might be closing yourself off to the very perspectives you claim to value.`,
            `Could "${thought.substring(0, 35)}…" be a sophisticated rationalization rather than genuine growth?`
        ];
        return challenges[Math.floor(Math.random() * challenges.length)];
    }

    function generateSynthesis(thought) {
        const syntheses = [
            `Synthesizing old wisdom with new insight reveals a deeper truth: the strongest frameworks are those that can hold contradictions without collapsing. Your thought "${thought.substring(0, 30)}…" shows intellectual courage.`,
            `This thought represents a maturation of perspective — moving from simplistic models to integrated understanding. The key insight is that complexity is not the enemy of clarity.`,
            `Your thought bridges the gap between conviction and openness. True wisdom lies not in certainty, but in the ability to hold multiple truths simultaneously.`
        ];
        return syntheses[Math.floor(Math.random() * syntheses.length)];
    }

    function generatePerspectives(thought) {
        const all = [
            "A stoic philosopher might argue this thought prioritizes external outcomes over inner tranquility.",
            "A pragmatist would ask: does this thought produce actionable, measurable results?",
            "An existentialist would say you're free to choose — but are you choosing, or being chosen by habit?",
            "A Buddhist perspective would note attachment to this belief may itself be a source of suffering.",
            "A systems thinker would ask: what feedback loops does this thought create in your life?",
            "A neuroscientist might point out this could be your brain's pattern-matching rather than objective truth.",
            "A child psychologist would want to know when this thought first formed and what protective purpose it served."
        ];
        return all.sort(() => Math.random() - 0.5).slice(0, 3);
    }

    function generateDeeperProbe(thought) {
        const probes = [
            `What if "${thought.substring(0, 40)}…" is actually a defense mechanism rather than a genuine belief?`,
            `Dig deeper: is this thought serving your future self, or consoling your present self?`,
            `If you couldn't use this thought to define yourself, who would you be?`,
            `Consider: this thought may be the answer to a question you haven't yet articulated.`
        ];
        return probes[Math.floor(Math.random() * probes.length)];
    }

    function extractThemes(text) {
        const themes = [];
        const keywords = {
            'Strength & Power': ['strength', 'strong', 'power', 'force', 'discipline'],
            'Vulnerability & Openness': ['vulnerab', 'open', 'soft', 'gentle', 'accept'],
            'Growth & Adaptation': ['grow', 'adapt', 'evolve', 'change', 'learn'],
            'Connection & Empathy': ['connect', 'empath', 'understand', 'relate', 'together'],
            'Certainty & Control': ['certain', 'control', 'must', 'always', 'never'],
            'Freedom & Exploration': ['free', 'explore', 'discover', 'curious', 'wonder'],
            'Identity & Self': ['self', 'identity', 'who', 'am', 'being'],
            'Purpose & Meaning': ['purpose', 'meaning', 'why', 'reason', 'matter']
        };

        const lowered = text.toLowerCase();
        for (const [theme, words] of Object.entries(keywords)) {
            if (words.some(w => lowered.includes(w))) {
                themes.push(theme);
            }
        }
        if (themes.length === 0) themes.push('General Reflection', 'Self-Inquiry');
        return themes;
    }

    function generateDebateArguments(thought) {
        const lowered = thought.toLowerCase();
        const forArgs = [];
        const againstArgs = [];

        // Context-aware argument generation
        if (lowered.includes('vulnerab') || lowered.includes('open')) {
            forArgs.push("Research in psychology (Brené Brown et al.) consistently links vulnerability to stronger relationships and leadership.");
            forArgs.push("Evolutionary biology suggests that cooperative, open species tend to thrive in complex environments.");
            againstArgs.push("In competitive environments, displaying vulnerability can be strategically disadvantageous.");
            againstArgs.push("Some cultures and contexts reward stoicism — vulnerability is not universally valued.");
        }
        if (lowered.includes('strength') || lowered.includes('strong')) {
            forArgs.push("Redefining strength shows intellectual maturity and adaptability.");
            againstArgs.push("Traditional definitions of strength have survival value that shouldn't be dismissed.");
        }
        if (lowered.includes('uncertain') || lowered.includes('adapt')) {
            forArgs.push("Embracing uncertainty is correlated with higher creativity and innovation in research.");
            forArgs.push("Adaptive thinking is the hallmark of resilient minds across history.");
            againstArgs.push("Too much uncertainty tolerance can lead to decision paralysis and lack of commitment.");
            againstArgs.push("Some domains (medicine, engineering) require certainty for safety.");
        }
        if (lowered.includes('connect') || lowered.includes('deep')) {
            forArgs.push("Deep connections are consistently linked to well-being and longevity in longitudinal studies.");
            againstArgs.push("Depth of connection can become codependency if boundaries aren't maintained.");
        }

        // Ensure minimum arguments
        if (forArgs.length < 3) {
            forArgs.push("This perspective acknowledges the complexity of human experience.");
            forArgs.push("Historical precedent supports this kind of intellectual evolution.");
            forArgs.push("It aligns with growth-oriented mindsets documented in psychological research.");
        }
        if (againstArgs.length < 3) {
            againstArgs.push("The certainty expressed may mask unexamined assumptions.");
            againstArgs.push("Over-reliance on this framework could lead to blind spots in novel situations.");
            againstArgs.push("It potentially conflates correlation with causation in its reasoning.");
        }

        const neutralAnalyses = [
            "Both positions have merit. The key is recognizing when each perspective serves you best — context is everything.",
            "This debate reveals that the thought exists on a spectrum rather than as a binary truth. Integration, not elimination, is the path forward.",
            "The strongest position may be a synthesis: holding this truth while remaining open to its limitations."
        ];

        const verdicts = [
            "The thought shows intellectual courage but would benefit from stress-testing against edge cases and real-world constraints.",
            "This is a mature perspective that balances idealism with practical wisdom. Continue refining through diverse experiences.",
            "The evolution reflected in this thought is genuine, but guard against it becoming a new form of rigidity."
        ];

        return {
            forArguments: forArgs.slice(0, 3),
            againstArguments: againstArgs.slice(0, 3),
            neutralAnalysis: neutralAnalyses[Math.floor(Math.random() * neutralAnalyses.length)],
            verdict: verdicts[Math.floor(Math.random() * verdicts.length)]
        };
    }

    function generateTemporalData(thought) {
        const lowered = thought.toLowerCase();
        const confidence = 65 + Math.floor(Math.random() * 25);

        const predictions = [
            `In 6 months, this thought will likely shift from its current form toward a more nuanced, context-dependent version that integrates lived experience.`,
            `This thought is in an active growth phase. Expect it to deepen and become more specific as you encounter real-world tests.`,
            `The trajectory suggests this thought will either become a core conviction or evolve into something more complex within the next year.`
        ];

        const milestones = [
            { timeframe: "1 Month", prediction: "Initial questioning of underlying assumptions begins" },
            { timeframe: "3 Months", prediction: "Integration of opposing viewpoints through real experiences" },
            { timeframe: "6 Months", prediction: "Synthesis into a more nuanced, context-sensitive framework" },
            { timeframe: "1 Year", prediction: "Potential paradigm integration — this thought becomes part of your identity" },
            { timeframe: "3 Years", prediction: "Deep embodiment — the thought transforms from idea to lived practice" }
        ];

        const genComparison = [
            ['Gen Z', 'Likely to interpret through a lens of mental health, authenticity, and digital identity.'],
            ['Millennial', 'May connect this to hustle culture recovery, burnout awareness, and work-life integration.'],
            ['Gen X', 'Could see this through a skeptical, self-reliant, "prove it" perspective.'],
            ['Boomer', 'Might frame this in terms of traditional values vs. modern flexibility and character.']
        ];

        const allParallels = [
            { era: "Ancient Greece", parallel: "Socrates' philosophical shift from certainty to 'I know that I know nothing' — wisdom through humility" },
            { era: "Renaissance", parallel: "The move from dogmatic medieval thinking to humanistic inquiry and individual potential" },
            { era: "Enlightenment", parallel: "Kant's critical philosophy: questioning the limits and conditions of knowledge itself" },
            { era: "Romanticism", parallel: "The embrace of emotion, intuition, and individual experience over pure rationalism" },
            { era: "Existentialism", parallel: "Sartre and de Beauvoir's insistence on radical freedom and authentic self-creation" },
            { era: "Postmodernism", parallel: "The dissolution of grand narratives in favor of personal, contextual truths" }
        ];

        // Pick 3 relevant parallels
        const parallels = allParallels.sort(() => Math.random() - 0.5).slice(0, 3);

        return {
            prediction: predictions[Math.floor(Math.random() * predictions.length)],
            confidence,
            milestones,
            genComparison,
            parallels
        };
    }

    function generateNetworkData(thought) {
        const themes = extractThemes(thought);
        const coherenceScore = 55 + Math.floor(Math.random() * 35);

        const coreBeliefs = themes.map(t => ({
            label: t,
            strength: 50 + Math.floor(Math.random() * 45)
        }));

        const heatColors = ["#8a2be2", "#00f0ff", "#ff0055", "#ffa500", "#00ff88"];
        const heatZones = ["Identity", "Values", "Knowledge", "Emotions", "Actions"];
        const convictionHeatMap = heatZones.map((zone, i) => ({
            zone,
            heat: 30 + Math.floor(Math.random() * 65),
            color: heatColors[i]
        }));

        const allConflicts = [
            "Tension between desire for certainty and embrace of ambiguity",
            "Conflict between individual autonomy and collective responsibility",
            "Paradox of seeking strength through vulnerability",
            "Balancing intellectual openness with the need for core convictions",
            "Navigating the gap between idealized self and lived experience",
            "Tension between accepting change and maintaining consistent identity"
        ];
        const conflictZones = allConflicts.sort(() => Math.random() - 0.5).slice(0, 2 + Math.floor(Math.random() * 2));

        return { coreBeliefs, convictionHeatMap, conflictZones, coherenceScore };
    }


    // ══════════════════════════════════════════
    // 1. CORE ANALYSIS
    // ══════════════════════════════════════════
    const analyzeBtn = document.getElementById('analyzeBtn');

    analyzeBtn.addEventListener('click', async () => {
        const oldT = document.getElementById('oldThought').value.trim();
        const newT = document.getElementById('newThought').value.trim();
        if (!oldT || !newT) { showToast('Please enter both thoughts.'); return; }

        setLoading(analyzeBtn, true, 'Sequencing Thought DNA...');
        await simulateDelay();

        const oldWords = oldT.split(/\s+/).length;
        const newWords = newT.split(/\s+/).length;
        const complexityShift = ((newWords - oldWords) / Math.max(oldWords, 1) * 100).toFixed(1);
        const evolutionScore = 65 + Math.floor(Math.random() * 30);

        const meaningShift = generateMeaningShift(oldT, newT);
        const newDimensions = generateNewDimensions(newT);
        const lostNuances = generateLostNuances(oldT);
        const contradictions = generateContradictions(oldT, newT);
        const biases = detectBiases(oldT, newT);
        const emotionalTone = detectEmotionalTone(newT);
        const timeline = [
            { date: "Past", state: summarizePhase(oldT) },
            { date: "Transition", state: "Questioning prior assumptions" },
            { date: "Present", state: summarizePhase(newT) }
        ];

        // Populate results
        document.getElementById('resMeaningShift').textContent = meaningShift;
        populateList(document.getElementById('resNewDimensions'), newDimensions);
        populateList(document.getElementById('resLostNuances'), lostNuances);
        populateList(document.getElementById('resContradictions'), contradictions);
        populateList(document.getElementById('resBiases'), biases);

        document.getElementById('metricEvolution').textContent = evolutionScore;
        document.getElementById('metricTone').textContent = emotionalTone;
        document.getElementById('metricShift').textContent = `${complexityShift > 0 ? '+' : ''}${complexityShift}%`;

        document.getElementById('resTimeline').innerHTML = timeline.map(item => `
            <div class="timeline-item">
                <div class="timeline-dot"></div>
                <span class="timeline-badge">${item.date}</span>
                <p class="text-sm">${item.state}</p>
            </div>
        `).join('');

        document.getElementById('emptyState').classList.add('hidden');
        document.getElementById('resultsState').classList.remove('hidden');

        addXP(120, 'analyze');
        showToast('✨ Analysis complete! +120 XP');
        setLoading(analyzeBtn, false);
    });

    // ══════════════════════════════════════════
    // 2. THOUGHT ASSISTANT (Socratic)
    // ══════════════════════════════════════════
    const socraticBtn = document.getElementById('socraticBtn');

    socraticBtn.addEventListener('click', async () => {
        const thought = document.getElementById('socraticInput').value.trim();
        if (!thought) { showToast('Please enter a thought.'); return; }

        setLoading(socraticBtn, true, 'Consulting Socrates...');
        await simulateDelay();

        document.getElementById('resSynthesis').textContent = generateSynthesis(thought);
        document.getElementById('resQuestions').innerHTML = generateSocraticQuestions(thought).map(q => `<li>${q}</li>`).join('');
        document.getElementById('resDevil').textContent = generateDevilsAdvocate(thought);
        document.getElementById('resProbe').textContent = generateDeeperProbe(thought);
        populateList(document.getElementById('resPerspectives'), generatePerspectives(thought));

        document.getElementById('socraticEmpty').classList.add('hidden');
        document.getElementById('socraticResults').classList.remove('hidden');

        addXP(80, 'socratic');
        showToast('🧠 Socratic analysis complete! +80 XP');
        setLoading(socraticBtn, false);
    });

    // ══════════════════════════════════════════
    // 3. DEBATE MODE
    // ══════════════════════════════════════════
    const debateBtn = document.getElementById('debateBtn');

    debateBtn.addEventListener('click', async () => {
        const thought = document.getElementById('debateInput').value.trim();
        if (!thought) { showToast('Please enter a thought.'); return; }

        setLoading(debateBtn, true, 'Building arguments...');
        await simulateDelay();

        const debate = generateDebateArguments(thought);

        populateList(document.getElementById('debateFor'), debate.forArguments);
        populateList(document.getElementById('debateAgainst'), debate.againstArguments);
        document.getElementById('debateNeutral').textContent = debate.neutralAnalysis;
        document.getElementById('debateVerdict').textContent = debate.verdict;

        document.getElementById('debateEmpty').classList.add('hidden');
        document.getElementById('debateResults').classList.remove('hidden');

        addXP(150, 'debate');
        showToast('⚖️ Debate complete! +150 XP');
        setLoading(debateBtn, false);
    });

    // ══════════════════════════════════════════
    // 4. TEMPORAL TRACK
    // ══════════════════════════════════════════
    const temporalBtn = document.getElementById('temporalBtn');

    temporalBtn.addEventListener('click', async () => {
        const thought = document.getElementById('temporalInput').value.trim();
        if (!thought) { showToast('Please enter a thought.'); return; }

        setLoading(temporalBtn, true, 'Projecting through time...');
        await simulateDelay();

        const data = generateTemporalData(thought);

        document.getElementById('temporalPrediction').textContent = data.prediction;
        document.getElementById('confidenceValue').textContent = `${data.confidence}%`;
        document.getElementById('confidenceFill').style.width = `${data.confidence}%`;

        document.getElementById('milestoneTimeline').innerHTML = data.milestones.map(m => `
            <div class="milestone-item">
                <div class="milestone-dot"></div>
                <div class="milestone-content">
                    <span class="milestone-time">${m.timeframe}</span>
                    <p>${m.prediction}</p>
                </div>
            </div>
        `).join('');

        document.getElementById('genComparison').innerHTML = data.genComparison.map(([label, text]) => `
            <div class="gen-card">
                <span class="gen-label">${label}</span>
                <p>${text}</p>
            </div>
        `).join('');

        document.getElementById('historicalParallels').innerHTML = data.parallels.map(h => `
            <div class="historical-item">
                <span class="historical-era">${h.era}</span>
                <p>${h.parallel}</p>
            </div>
        `).join('');

        document.getElementById('temporalEmpty').classList.add('hidden');
        document.getElementById('temporalResults').classList.remove('hidden');

        addXP(100, 'temporal');
        showToast('⏳ Temporal projection complete! +100 XP');
        setLoading(temporalBtn, false);
    });

    // ══════════════════════════════════════════
    // 5. BELIEF NETWORK
    // ══════════════════════════════════════════
    const networkBtn = document.getElementById('networkBtn');

    networkBtn.addEventListener('click', async () => {
        const thought = document.getElementById('networkInput').value.trim();
        if (!thought) { showToast('Please enter a thought.'); return; }

        setLoading(networkBtn, true, 'Mapping belief network...');
        await simulateDelay();

        const data = generateNetworkData(thought);

        // Coherence
        document.getElementById('coherenceScore').textContent = data.coherenceScore;
        document.getElementById('coherenceRing').style.background = `conic-gradient(var(--secondary) ${data.coherenceScore * 3.6}deg, rgba(255,255,255,0.05) 0deg)`;

        // Heat Map
        document.getElementById('heatMap').innerHTML = data.convictionHeatMap.map(h => `
            <div class="heat-item" style="--heat-color: ${h.color}">
                <div class="heat-bar" style="width: ${h.heat}%; background: ${h.color}"></div>
                <div class="heat-info">
                    <span class="heat-zone">${h.zone}</span>
                    <span class="heat-value">${h.heat}%</span>
                </div>
            </div>
        `).join('');

        // Core Beliefs
        document.getElementById('coreBeliefs').innerHTML = data.coreBeliefs.map(b => `
            <div class="belief-item">
                <div class="belief-dot" style="background: var(--secondary)"></div>
                <div class="belief-info">
                    <span class="belief-label">${b.label}</span>
                    <div class="belief-bar-container">
                        <div class="belief-bar" style="width: ${b.strength}%"></div>
                    </div>
                    <span class="belief-strength">${b.strength}%</span>
                </div>
            </div>
        `).join('');

        // Conflict Zones
        populateList(document.getElementById('conflictZones'), data.conflictZones);

        document.getElementById('networkEmpty').classList.add('hidden');
        document.getElementById('networkResults').classList.remove('hidden');

        addXP(50, 'network');
        showToast('🕸️ Belief network mapped! +50 XP');
        setLoading(networkBtn, false);
    });

    // ══════════════════════════════════════════
    // 6. THOUGHT JOURNAL
    // ══════════════════════════════════════════
    const journalSaveBtn = document.getElementById('journalSaveBtn');

    function renderJournal() {
        const list = document.getElementById('journalList');
        const count = document.getElementById('entryCount');
        count.textContent = `${journalEntries.length} entries`;

        if (journalEntries.length === 0) {
            list.innerHTML = `
                <div class="empty-state">
                    <i class="fa-solid fa-book-open empty-icon"></i>
                    <p>No entries yet. Start journaling to see your thought archive here.</p>
                </div>
            `;
            return;
        }

        list.innerHTML = journalEntries.map(entry => `
            <div class="journal-entry" data-id="${entry.id}">
                <div class="journal-entry-header">
                    <span class="journal-mood">${entry.mood}</span>
                    <span class="journal-category">${entry.category}</span>
                    <span class="journal-time">${formatTime(entry.timestamp)}</span>
                    <button class="journal-delete" data-delete-id="${entry.id}">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </div>
                <p class="journal-thought">${escapeHtml(entry.thought)}</p>
            </div>
        `).join('');

        // Attach delete handlers
        list.querySelectorAll('.journal-delete').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.getAttribute('data-delete-id'));
                journalEntries = journalEntries.filter(e => e.id !== id);
                saveToStorage(STORAGE_KEYS.journal, journalEntries);
                renderJournal();
                showToast('🗑️ Entry deleted.');
            });
        });
    }

    journalSaveBtn.addEventListener('click', async () => {
        const thought = document.getElementById('journalInput').value.trim();
        if (!thought) { showToast('Please enter a thought.'); return; }

        const category = document.getElementById('journalCategory').value;
        const mood = document.getElementById('journalMood').value;

        setLoading(journalSaveBtn, true, 'Saving...');
        await simulateDelay();

        const entry = {
            id: Date.now(),
            thought,
            category,
            mood,
            timestamp: new Date().toISOString()
        };

        journalEntries.unshift(entry);
        saveToStorage(STORAGE_KEYS.journal, journalEntries);
        renderJournal();
        document.getElementById('journalInput').value = '';
        addXP(30, 'journal');
        showToast('📝 Thought saved to journal! +30 XP');
        setLoading(journalSaveBtn, false);
    });

    // ──────────────────────────────────────────
    // Helpers
    // ──────────────────────────────────────────
    function formatTime(iso) {
        try {
            const d = new Date(iso);
            return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
        } catch(e) {
            return iso;
        }
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // ──────────────────────────────────────────
    // Initialize Everything
    // ──────────────────────────────────────────
    updateSidebarStats();
    updateGamificationView();
    renderJournal();
});
