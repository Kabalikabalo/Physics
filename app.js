/**
 * GCSE Physics Equation Practice - Main Application
 * Handles UI, routing, state, and user interaction
 */

// Application state
const state = {
    questionsData: null,
    currentTopic: null,
    currentQuestion: null,
    currentSolved: null,
    showingSolution: false,
    activeEquations: {} // Track which equations are active per topic
};

// DOM Elements
const elements = {};

// Initialize the application
async function init() {
    // Cache DOM elements
    elements.welcomeView = document.getElementById('welcome-view');
    elements.practiceView = document.getElementById('practice-view');
    elements.sidebarNav = document.getElementById('sidebar-nav');
    elements.equationFilter = document.getElementById('equation-filter');
    elements.equationButtons = document.getElementById('equation-buttons');
    elements.topicTitle = document.getElementById('topic-title');
    elements.questionText = document.getElementById('question-text');
    elements.answerInput = document.getElementById('answer-input');
    elements.unitDisplay = document.getElementById('unit-display');
    elements.checkBtn = document.getElementById('check-btn');
    elements.nextBtn = document.getElementById('next-btn');
    elements.showSolutionBtn = document.getElementById('show-solution-btn');
    elements.feedbackArea = document.getElementById('feedback-area');
    elements.solutionArea = document.getElementById('solution-area');
    elements.solutionSteps = document.getElementById('solution-steps');

    // Load questions data
    try {
        const response = await fetch('questions.json');
        state.questionsData = await response.json();
        renderSidebar();
    } catch (error) {
        console.error('Failed to load questions:', error);
        elements.sidebarNav.innerHTML = '<p class="error">Failed to load questions. Please refresh the page.</p>';
    }

    // Setup event listeners
    setupEventListeners();

    // Handle initial route
    handleRoute();

    // Listen for hash changes
    window.addEventListener('hashchange', handleRoute);
}

// Setup event listeners
function setupEventListeners() {
    elements.checkBtn.addEventListener('click', checkUserAnswer);
    elements.nextBtn.addEventListener('click', nextQuestion);
    elements.showSolutionBtn.addEventListener('click', toggleSolution);
    
    // Toggle equation reference
    const toggleEquationsBtn = document.getElementById('toggle-equations-btn');
    if (toggleEquationsBtn) {
        toggleEquationsBtn.addEventListener('click', () => {
            const eqRef = document.getElementById('equation-reference');
            const toggleText = toggleEquationsBtn.querySelector('.toggle-text');
            const isCollapsed = eqRef.classList.toggle('collapsed');
            toggleText.textContent = isCollapsed ? 'Show' : 'Hide';
        });
    }    
    // Hamburger menu for mobile
    const hamburgerBtn = document.getElementById('hamburger-btn');
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    if (hamburgerBtn && sidebar && overlay) {
        hamburgerBtn.addEventListener('click', () => {
            sidebar.classList.toggle('open');
            hamburgerBtn.classList.toggle('active');
            overlay.classList.toggle('visible');
        });
        
        // Close sidebar when clicking overlay
        overlay.addEventListener('click', () => {
            sidebar.classList.remove('open');
            hamburgerBtn.classList.remove('active');
            overlay.classList.remove('visible');
        });
        
        // Close sidebar when selecting a topic on mobile
        document.querySelectorAll('.sidebar-item').forEach(item => {
            item.addEventListener('click', () => {
                if (window.innerWidth <= 768) {
                    sidebar.classList.remove('open');
                    hamburgerBtn.classList.remove('active');
                    overlay.classList.remove('visible');
                }
            });
        });
    }
    
    // Allow Enter key to submit answer
    elements.answerInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            checkUserAnswer();
        }
    });
}

// Render the sidebar navigation
function renderSidebar() {
    if (!state.questionsData) return;

    const topics = state.questionsData.topics;
    let html = '';

    for (const [topicId, topic] of Object.entries(topics)) {
        const equationCount = topic.equations ? topic.equations.length : 0;
        html += `
            <div class="sidebar-item" data-topic="${topicId}">
                <span class="sidebar-icon">${topic.icon}</span>
                <div class="sidebar-text">
                    <div class="topic-name">${topic.name}</div>
                    <div class="topic-info">${equationCount} equations</div>
                </div>
            </div>
        `;
    }

    elements.sidebarNav.innerHTML = html;

    // Add click listeners to sidebar items
    document.querySelectorAll('.sidebar-item').forEach(item => {
        item.addEventListener('click', () => {
            const topicId = item.dataset.topic;
            window.location.hash = `#topic=${topicId}`;
            
            // Close sidebar on mobile
            if (window.innerWidth <= 768) {
                const sidebar = document.getElementById('sidebar');
                const hamburger = document.getElementById('hamburger-btn');
                const overlay = document.getElementById('sidebar-overlay');
                if (sidebar) sidebar.classList.remove('open');
                if (hamburger) hamburger.classList.remove('active');
                if (overlay) overlay.classList.remove('visible');
            }
        });
    });
}

// Handle URL routing
function handleRoute() {
    const hash = window.location.hash.slice(1) || 'home';
    const params = new URLSearchParams(hash.replace(/^[^?]*\??/, ''));
    
    // Parse hash for topic
    const topicMatch = hash.match(/topic=([^&]+)/);
    const seedMatch = hash.match(/seed=(\d+)/);
    const questionMatch = hash.match(/question=([^&]+)/);

    if (topicMatch) {
        const topicId = topicMatch[1];
        const seed = seedMatch ? parseInt(seedMatch[2]) : null;
        const questionId = questionMatch ? questionMatch[1] : null;
        showPracticeView(topicId, seed, questionId);
    } else {
        showWelcomeView();
    }
}

// Show welcome view
function showWelcomeView() {
    elements.welcomeView.classList.remove('hidden');
    elements.practiceView.classList.add('hidden');
    
    // Hide equation filter
    if (elements.equationFilter) {
        elements.equationFilter.classList.add('hidden');
    }
    
    // Remove active state from all sidebar items
    document.querySelectorAll('.sidebar-item').forEach(item => {
        item.classList.remove('active');
    });
    
    state.currentTopic = null;
    state.currentQuestion = null;
    state.currentSolved = null;
}

// Show practice view
function showPracticeView(topicId, seed = null, questionId = null) {
    if (!state.questionsData) return;

    const topic = state.questionsData.topics[topicId];
    if (!topic) {
        window.location.hash = '#home';
        return;
    }

    state.currentTopic = topicId;
    
    elements.welcomeView.classList.add('hidden');
    elements.practiceView.classList.remove('hidden');
    
    // Update active state in sidebar
    document.querySelectorAll('.sidebar-item').forEach(item => {
        if (item.dataset.topic === topicId) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });
    
    // Show equation filter for this topic
    // Removed - now handled by equation badges
    
    // Update topic title
    elements.topicTitle.textContent = `${topic.icon} ${topic.name}`;
    
    // Show equation reference badges with filtering
    const badgesContainer = document.getElementById('equation-badges');
    if (badgesContainer) {
        // Initialize all equations as active
        if (!state.activeEquations[topicId]) {
            state.activeEquations[topicId] = topic.equations.map(() => true);
        }
        
        badgesContainer.innerHTML = topic.equations
            .map((eq, index) => {
                const isActive = state.activeEquations[topicId][index];
                return `<span class="ref-equation ${isActive ? '' : 'inactive'}" data-eq-index="${index}">${eq}</span>`;
            })
            .join('');
        
        // Add click listeners to equation badges
        document.querySelectorAll('.ref-equation').forEach((badge) => {
            badge.addEventListener('click', () => {
                const eqIndex = parseInt(badge.dataset.eqIndex);
                state.activeEquations[topicId][eqIndex] = !state.activeEquations[topicId][eqIndex];
                badge.classList.toggle('inactive');
            });
        });
    }

    // Generate or load question
    loadQuestion(topic, seed, questionId);
}

// Make equation reference clickable for filtering
function makeEquationsClickable() {
    // This is now handled in showPracticeView
}

// Load a question (new random or specific seed)
function loadQuestion(topic, seed = null, questionId = null) {
    // Select a random question template from the topic
    const rng = new SeededRandom(seed || generateSeed());
    const topicId = state.currentTopic;
    
    let template;
    let availableQuestions = topic.questions;
    
    // Filter by active equations
    if (state.activeEquations[topicId]) {
        const activeIndices = state.activeEquations[topicId]
            .map((active, index) => active ? index : -1)
            .filter(index => index !== -1);
        
        // If all equations are inactive, use all questions (fallback)
        // Otherwise, filter to only questions whose equation is active
        if (activeIndices.length > 0 && activeIndices.length < topic.equations.length) {
            availableQuestions = topic.questions.filter(q => {
                // Use the equation_index field, default to 0 if not set
                const eqIndex = q.equation_index !== undefined ? q.equation_index : 0;
                return activeIndices.includes(eqIndex);
            });
        } else if (activeIndices.length === 0) {
            // No equations selected, use all questions
            availableQuestions = topic.questions;
        }
    }
    
    if (availableQuestions.length === 0) {
        elements.questionText.textContent = 'No questions available with selected equations.';
        return;
    }
    
    if (questionId) {
        template = availableQuestions.find(q => q.id === questionId);
    }
    if (!template) {
        const index = rng.nextInt(0, availableQuestions.length - 1);
        template = availableQuestions[index];
    }
    
    state.currentQuestion = template;
    
    // Solve the question
    const solved = solveQuestion(template, seed);
    state.currentSolved = solved;
    
    // Update URL with seed for sharing
    updateURL(state.currentTopic, solved.seed, template.id);
    
    // Render the question
    renderQuestion(solved);
}

// Update URL without triggering route handler
function updateURL(topicId, seed, questionId) {
    const newHash = `#topic=${topicId}&seed=${seed}&question=${questionId}`;
    history.replaceState(null, '', newHash);
}

// Render the question in the UI
function renderQuestion(solved) {
    elements.questionText.textContent = solved.questionText;
    elements.unitDisplay.textContent = solved.unit;
    elements.answerInput.value = '';
    elements.answerInput.disabled = false;
    elements.answerInput.focus();
    
    // Reset UI state
    elements.feedbackArea.classList.add('hidden');
    elements.feedbackArea.classList.remove('correct', 'incorrect');
    elements.solutionArea.classList.add('hidden');
    elements.checkBtn.disabled = false;
    elements.showSolutionBtn.textContent = 'Show Solution';
    state.showingSolution = false;
}

// Check the user's answer
function checkUserAnswer() {
    if (!state.currentSolved) return;
    
    const userInput = elements.answerInput.value.trim();
    if (!userInput) {
        showFeedback('Please enter an answer', false);
        return;
    }
    
    const result = checkAnswer(
        userInput, 
        state.currentSolved.answer, 
        state.currentSolved.tolerance
    );
    
    showFeedback(result.feedback, result.correct);
    
    if (result.correct) {
        elements.answerInput.disabled = true;
        elements.checkBtn.disabled = true;
    }
}

// Show feedback to the user
function showFeedback(message, isCorrect) {
    elements.feedbackArea.textContent = message;
    elements.feedbackArea.classList.remove('hidden', 'correct', 'incorrect');
    elements.feedbackArea.classList.add(isCorrect ? 'correct' : 'incorrect');
}

// Toggle solution visibility
function toggleSolution() {
    state.showingSolution = !state.showingSolution;
    
    if (state.showingSolution) {
        renderSolution();
        elements.solutionArea.classList.remove('hidden');
        elements.showSolutionBtn.textContent = 'Hide Solution';
    } else {
        elements.solutionArea.classList.add('hidden');
        elements.showSolutionBtn.textContent = 'Show Solution';
    }
}

// Render the worked solution using KaTeX
function renderSolution() {
    if (!state.currentSolved) return;
    
    elements.solutionSteps.innerHTML = '';
    
    // Wait for KaTeX to load if not ready
    const renderKatex = () => {
        if (typeof katex === 'undefined') {
            console.warn('KaTeX not loaded yet, waiting...');
            setTimeout(renderKatex, 100);
            return;
        }
        
        // Render steps inline with arrows between them
        state.currentSolved.steps.forEach((step, index) => {
            const stepSpan = document.createElement('span');
            stepSpan.className = 'solution-step';
            
            try {
                katex.render(step.latex, stepSpan, {
                    displayMode: false,
                    throwOnError: false,
                    trust: true,
                    strict: false,
                    output: 'html'
                });
            } catch (e) {
                console.error('KaTeX render error:', e);
                stepSpan.textContent = step.latex;
            }
            
            elements.solutionSteps.appendChild(stepSpan);
            
            // Add arrow between steps
            if (index < state.currentSolved.steps.length - 1) {
                const arrow = document.createElement('span');
                arrow.textContent = ' → ';
                arrow.style.margin = '0 0.5rem';
                elements.solutionSteps.appendChild(arrow);
            }
        });
    };
    
    renderKatex();
}

// Generate next question
function nextQuestion() {
    if (!state.currentTopic || !state.questionsData) return;
    
    const topic = state.questionsData.topics[state.currentTopic];
    loadQuestion(topic); // New random seed
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', init);
