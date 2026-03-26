/**
 * Smart To-Do List Application
 * 
 * A production-ready, optimized task management application
 * with smart features and premium UI/UX.
 */

// ========================================
// CONFIGURATION
// ========================================
const CONFIG = {
    INITIAL_RENDER_COUNT: 10,
    LAZY_LOAD_COUNT: 10,
    DEBOUNCE_DELAY: 300,
    STORAGE_KEY: 'smartTodoTasks',
    THEME_KEY: 'smartTodoTheme',
    ANIMATION_DURATION: 300
};

// ========================================
// SMART SUGGESTIONS DATA
// ========================================
const SMART_SUGGESTIONS = {
    study: ['Revise notes', 'Solve practice questions', 'Review flashcards', 'Create summary', 'Watch lecture'],
    gym: ['Workout session', 'Stretching', 'Warm-up routine', 'Track progress', 'Rest day'],
    work: ['Check emails', 'Review deadlines', 'Team meeting', 'Update status', 'Document progress'],
    shopping: ['Create list', 'Check store hours', 'Compare prices', 'Order online', 'Pick up orders'],
    health: ['Take vitamins', 'Schedule checkup', 'Exercise', 'Meditation', 'Track sleep'],
    book: ['Read chapter', 'Take notes', 'Write summary', 'Discuss with friend', 'Find next book'],
    code: ['Write tests', 'Review PRs', 'Fix bugs', 'Refactor code', 'Update docs'],
    cook: ['Plan menu', 'Shop ingredients', 'Prep food', 'Cook meal', 'Clean kitchen'],
    clean: ['Organize space', 'Deep clean', 'Vacuum floors', 'Wash dishes', 'Do laundry'],
    meeting: ['Prepare agenda', 'Set calendar', 'Share link', 'Take notes', 'Follow up']
};

// ========================================
// CATEGORY KEYWORDS
// ========================================
const CATEGORIES = {
    Study: ['study', 'exam', 'revision', 'notes', 'quiz', 'test', 'homework', 'learn', 'read', 'book', 'course'],
    Health: ['gym', 'health', 'exercise', 'workout', 'yoga', 'meditation', 'run', 'walk', 'sleep', 'vitamin', 'doctor'],
    Work: ['work', 'meeting', 'email', 'deadline', 'project', 'office', 'call', 'conference', 'report'],
    Shopping: ['shop', 'shopping', 'buy', 'grocery', 'store', 'market', 'order', 'amazon'],
    Personal: ['personal', 'call', 'message', 'birthday', 'appointment', 'bank', 'errand'],
    Home: ['clean', 'cook', 'laundry', 'dish', 'organize', 'fix', 'repair', 'garden'],
    Finance: ['bill', 'payment', 'invoice', 'tax', 'budget', 'save', 'investment', 'money'],
    Entertainment: ['movie', 'music', 'game', 'show', 'watch', 'play', 'concert', 'event']
};

// ========================================
// STATE MANAGEMENT
// ========================================
class TodoState {
    constructor() {
        this.tasks = [];
        this.filteredTasks = [];
        this.currentFilter = 'all';
        this.searchQuery = '';
        this.renderedCount = CONFIG.INITIAL_RENDER_COUNT;
        this.theme = 'light';
    }

    // Save tasks to LocalStorage
    save() {
        try {
            localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(this.tasks));
        } catch (e) {
            console.warn('LocalStorage save failed:', e);
        }
    }

    // Load tasks from LocalStorage
    load() {
        try {
            const saved = localStorage.getItem(CONFIG.STORAGE_KEY);
            if (saved) {
                this.tasks = JSON.parse(saved);
            }
        } catch (e) {
            console.warn('LocalStorage load failed:', e);
            this.tasks = [];
        }
        this.applyFilter();
    }

    // Load theme preference
    loadTheme() {
        try {
            const saved = localStorage.getItem(CONFIG.THEME_KEY);
            if (saved) {
                this.theme = saved;
            }
        } catch (e) {
            this.theme = 'light';
        }
    }

    // Save theme preference
    saveTheme() {
        try {
            localStorage.setItem(CONFIG.THEME_KEY, this.theme);
        } catch (e) {
            console.warn('Theme save failed:', e);
        }
    }

    // Add new task
    addTask(text, priority) {
        const category = this.autoCategorize(text);
        const task = {
            id: this.generateId(),
            text: text.trim(),
            priority: priority,
            completed: false,
            category: category,
            createdAt: new Date().toISOString()
        };
        
        this.tasks.unshift(task);
        this.save();
        this.applyFilter();
        
        // Update UI after state change
        renderTasks();
        updateProgress();
        
        return task;
    }

    // Generate unique ID
    generateId() {
        return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    // Delete task with animation support
    deleteTask(id) {
        this.tasks = this.tasks.filter(t => t.id !== id);
        this.save();
        this.applyFilter();
    }

    // Toggle task completion
    toggleComplete(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            this.save();
            this.applyFilter();
        }
    }

    // Auto-categorize based on keywords
    autoCategorize(text) {
        const lowerText = text.toLowerCase();
        for (const [category, keywords] of Object.entries(CATEGORIES)) {
            if (keywords.some(keyword => lowerText.includes(keyword))) {
                return category;
            }
        }
        return 'General';
    }

    // Apply filters and search
    applyFilter() {
        let filtered = [...this.tasks];

        // Apply status filter
        if (this.currentFilter === 'completed') {
            filtered = filtered.filter(t => t.completed);
        } else if (this.currentFilter === 'pending') {
            filtered = filtered.filter(t => !t.completed);
        } else if (['high', 'medium', 'low'].includes(this.currentFilter)) {
            filtered = filtered.filter(t => t.priority === this.currentFilter);
        }

        // Apply search filter
        if (this.searchQuery) {
            const query = this.searchQuery.toLowerCase();
            filtered = filtered.filter(t => 
                t.text.toLowerCase().includes(query) ||
                t.category.toLowerCase().includes(query)
            );
        }

        this.filteredTasks = filtered;
        this.renderedCount = CONFIG.INITIAL_RENDER_COUNT;
    }

    // Get visible tasks for rendering
    getVisibleTasks() {
        return this.filteredTasks.slice(0, this.renderedCount);
    }

    // Check if more tasks available
    hasMoreTasks() {
        return this.renderedCount < this.filteredTasks.length;
    }

    // Load more tasks
    loadMore() {
        this.renderedCount += CONFIG.LAZY_LOAD_COUNT;
    }

    // Get statistics
    getStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(t => t.completed).length;
        const pending = total - completed;
        const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
        return { total, completed, pending, percentage };
    }
}

// ========================================
// DOM ELEMENTS
// ========================================
const elements = {
    // Theme
    themeToggle: document.getElementById('theme-toggle'),
    
    // Stats
    totalTasks: document.getElementById('total-tasks'),
    completedTasks: document.getElementById('completed-tasks'),
    pendingTasks: document.getElementById('pending-tasks'),
    progressBar: document.getElementById('progress-bar'),
    progressPercentage: document.getElementById('progress-percentage'),
    
    // Search & Filter
    searchInput: document.getElementById('search-input'),
    clearSearch: document.getElementById('clear-search'),
    filterPills: document.querySelectorAll('.filter-pill'),
    
    // Task Input
    taskForm: document.getElementById('task-form'),
    taskInput: document.getElementById('task-input'),
    prioritySelect: document.getElementById('priority-select'),
    suggestionsContainer: document.getElementById('suggestions-container'),
    suggestionsList: document.getElementById('suggestions-list'),
    
    // Tasks
    tasksContainer: document.getElementById('tasks-container'),
    emptyState: document.getElementById('empty-state'),
    loadMoreBtn: document.getElementById('load-more-btn')
};

// ========================================
// UTILITY FUNCTIONS
// ========================================

/**
 * Debounce function for performance
 */
function debounce(func, delay) {
    let timeoutId;
    return function(...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func.apply(this, args), delay);
    };
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ========================================
// RENDERING FUNCTIONS
// ========================================

/**
 * Render a single task card with animations
 */
function renderTaskCard(task) {
    const card = document.createElement('div');
    card.className = `task-card ${task.completed ? 'completed' : ''}`;
    card.dataset.id = task.id;
    
    card.innerHTML = `
        <label class="task-checkbox">
            <input type="checkbox" ${task.completed ? 'checked' : ''}>
            <span class="checkbox-custom"></span>
        </label>
        <div class="task-content">
            <p class="task-text">${escapeHtml(task.text)}</p>
            <div class="task-meta">
                <span class="task-category">${escapeHtml(task.category)}</span>
                <span class="task-priority ${task.priority}">${task.priority}</span>
            </div>
        </div>
        <div class="task-actions">
            <button class="btn-action btn-complete" aria-label="Complete task">
                <i class="fas fa-check"></i>
            </button>
            <button class="btn-action btn-delete" aria-label="Delete task">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `;

    // Event listeners
    const checkbox = card.querySelector('input[type="checkbox"]');
    checkbox.addEventListener('change', () => {
        state.toggleComplete(task.id);
        renderTasks();
        updateProgress();
    });

    const completeBtn = card.querySelector('.btn-complete');
    completeBtn.addEventListener('click', () => {
        state.toggleComplete(task.id);
        renderTasks();
        updateProgress();
    });

    const deleteBtn = card.querySelector('.btn-delete');
    deleteBtn.addEventListener('click', () => {
        // Add exit animation
        card.classList.add('deleting');
        setTimeout(() => {
            state.deleteTask(task.id);
            renderTasks();
            updateProgress();
        }, CONFIG.ANIMATION_DURATION);
    });

    return card;
}

/**
 * Render all tasks with lazy loading
 */
function renderTasks() {
    const visibleTasks = state.getVisibleTasks();
    
    // Clear container
    elements.tasksContainer.innerHTML = '';
    
    // Show empty state or tasks
    if (state.filteredTasks.length === 0) {
        elements.emptyState.classList.remove('hidden');
        elements.loadMoreBtn.classList.add('hidden');
    } else {
        elements.emptyState.classList.add('hidden');
        
        // Use DocumentFragment for better performance
        const fragment = document.createDocumentFragment();
        visibleTasks.forEach(task => {
            fragment.appendChild(renderTaskCard(task));
        });
        elements.tasksContainer.appendChild(fragment);
        
        // Show/hide load more button
        if (state.hasMoreTasks()) {
            elements.loadMoreBtn.classList.remove('hidden');
        } else {
            elements.loadMoreBtn.classList.add('hidden');
        }
    }
}

/**
 * Update progress statistics
 */
function updateProgress() {
    const stats = state.getStats();
    
    // Animate numbers
    animateNumber(elements.totalTasks, stats.total);
    animateNumber(elements.completedTasks, stats.completed);
    animateNumber(elements.pendingTasks, stats.pending);
    
    // Update progress bar
    elements.progressBar.style.width = `${stats.percentage}%`;
    elements.progressPercentage.textContent = `${stats.percentage}%`;
}

/**
 * Animate number counting
 */
function animateNumber(element, target) {
    const current = parseInt(element.textContent) || 0;
    const duration = 300;
    const start = performance.now();
    
    function update(currentTime) {
        const elapsed = currentTime - start;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const value = Math.round(current + (target - current) * easeOut);
        
        element.textContent = value;
        
        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }
    
    requestAnimationFrame(update);
}

/**
 * Update theme
 */
function updateTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    const icon = elements.themeToggle.querySelector('i');
    icon.className = state.theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
}

/**
 * Show smart suggestions
 */
function showSuggestions(keyword) {
    const suggestions = getSuggestionsForKeyword(keyword);
    
    if (suggestions.length === 0) {
        elements.suggestionsContainer.classList.add('hidden');
        return;
    }

    elements.suggestionsList.innerHTML = suggestions
        .map(s => `<span class="suggestion-chip" data-text="${escapeHtml(s)}">${escapeHtml(s)}</span>`)
        .join('');

    elements.suggestionsContainer.classList.remove('hidden');

    // Add click listeners
    elements.suggestionsList.querySelectorAll('.suggestion-chip').forEach(chip => {
        chip.addEventListener('click', () => {
            elements.taskInput.value = chip.dataset.text;
            elements.suggestionsContainer.classList.add('hidden');
            elements.taskInput.focus();
        });
    });
}

/**
 * Get suggestions for keyword
 */
function getSuggestionsForKeyword(keyword) {
    const lowerKeyword = keyword.toLowerCase();
    
    for (const [key, suggestions] of Object.entries(SMART_SUGGESTIONS)) {
        if (lowerKeyword.includes(key)) {
            return suggestions;
        }
    }
    
    return [];
}
// ========================================
// EVENT HANDLERS
// ========================================

/**
 * Initialize all event listeners
 */
function initEventListeners() {
    // Theme toggle
    elements.themeToggle.addEventListener('click', () => {
        state.theme = state.theme === 'light' ? 'dark' : 'light';
        state.saveTheme();
        updateTheme();
    });

    // Task form submission
    elements.taskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = elements.taskInput.value.trim();
        if (text) {
            const priority = elements.prioritySelect.value;
            state.addTask(text, priority);
            elements.taskInput.value = '';
            elements.suggestionsContainer.classList.add('hidden');
        }
    });

    // Search with debounce
    const debouncedSearch = debounce((query) => {
        state.searchQuery = query;
        state.applyFilter();
        renderTasks();
        updateProgress();
    }, CONFIG.DEBOUNCE_DELAY);

    elements.searchInput.addEventListener('input', (e) => {
        const query = e.target.value;
        state.searchQuery = query;
        
        // Toggle clear button
        if (query) {
            elements.clearSearch.classList.remove('hidden');
        } else {
            elements.clearSearch.classList.add('hidden');
        }
        
        // Show smart suggestions
        if (query.length > 2) {
            showSuggestions(query);
        } else {
            elements.suggestionsContainer.classList.add('hidden');
        }
        
        debouncedSearch(query);
    });

    // Clear search
    elements.clearSearch.addEventListener('click', () => {
        elements.searchInput.value = '';
        state.searchQuery = '';
        elements.clearSearch.classList.add('hidden');
        elements.suggestionsContainer.classList.add('hidden');
        state.applyFilter();
        renderTasks();
        updateProgress();
    });

    // Filter buttons
    elements.filterPills.forEach(btn => {
        btn.addEventListener('click', () => {
            elements.filterPills.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.currentFilter = btn.dataset.filter;
            state.applyFilter();
            renderTasks();
            updateProgress();
        });
    });

    // Load more button
    elements.loadMoreBtn.addEventListener('click', () => {
        state.loadMore();
        renderTasks();
    });
}

// ========================================
// INITIALIZATION
// ========================================

// Create state instance
const state = new TodoState();

/**
 * Initialize the application
 */

function init() {
    // Load saved data
    state.load();
    state.loadTheme();

    // Update UI
    updateTheme();
    updateProgress();
    renderTasks();

    // Initialize event listeners
    initEventListeners();
}

// Start when DOM is ready
document.addEventListener('DOMContentLoaded', init);
