/**
 * VRCafe Haarlem Todo App
 * Hoofdlogica voor taakbeheer met LocalStorage
 * 
 * Features:
 * - Taken toevoegen, voltooien en verwijderen
 * - Categorieën beheren
 * - Filteren en sorteren
 * - Progressie per categorie
 * - LocalStorage persistentie
 */

// ============================================
// Data Management & LocalStorage
// ============================================

// Standaard categorieën met iconen
const DEFAULT_CATEGORIES = [
  { id: 'werk', name: 'Werk', icon: '💼' },
  { id: 'persoonlijk', name: 'Persoonlijk', icon: '👤' },
  { id: 'school', name: 'School', icon: '📚' },
  { id: 'vrije-tijd', name: 'Vrije tijd', icon: '🎮' }
];

// Iconen voor nieuwe categorieën (cyclisch toegewezen)
const CATEGORY_ICONS = ['📌', '⭐', '🎯', '💡', '🔥', '✨', '🚀', '💎', '🌟', '🎨'];

// State management
let state = {
  tasks: [],
  categories: [],
  activeCategory: 'all',
  activeFilter: 'all',
  sortOrder: 'newest'
};

/**
 * Laad data uit LocalStorage
 */
function loadFromStorage() {
  try {
    const savedTasks = localStorage.getItem('vrcafe_tasks');
    const savedCategories = localStorage.getItem('vrcafe_categories');
    
    state.tasks = savedTasks ? JSON.parse(savedTasks) : [];
    state.categories = savedCategories ? JSON.parse(savedCategories) : [...DEFAULT_CATEGORIES];
    
    // Zorg dat standaard categorieën altijd bestaan
    DEFAULT_CATEGORIES.forEach(defaultCat => {
      if (!state.categories.find(cat => cat.id === defaultCat.id)) {
        state.categories.unshift(defaultCat);
      }
    });
  } catch (error) {
    console.error('Fout bij laden van data:', error);
    state.tasks = [];
    state.categories = [...DEFAULT_CATEGORIES];
  }
}

/**
 * Sla data op in LocalStorage
 */
function saveToStorage() {
  try {
    localStorage.setItem('vrcafe_tasks', JSON.stringify(state.tasks));
    localStorage.setItem('vrcafe_categories', JSON.stringify(state.categories));
  } catch (error) {
    console.error('Fout bij opslaan van data:', error);
  }
}

// ============================================
// DOM Element References
// ============================================

const elements = {
  // Formulieren
  taskForm: document.getElementById('taskForm'),
  taskInput: document.getElementById('taskInput'),
  taskCategory: document.getElementById('taskCategory'),
  taskDate: document.getElementById('taskDate'),
  addCategoryForm: document.getElementById('addCategoryForm'),
  newCategoryInput: document.getElementById('newCategoryInput'),
  
  // Containers
  categoryList: document.getElementById('categoryList'),
  mobileCategorySelect: document.getElementById('mobileCategorySelect'),
  tasksContainer: document.getElementById('tasksContainer'),
  
  // Controls
  filterBtns: document.querySelectorAll('.filter-btn'),
  sortSelect: document.getElementById('sortSelect'),
  clearCompletedBtn: document.getElementById('clearCompletedBtn')
};

// ============================================
// Utility Functions
// ============================================

/**
 * Genereer een unieke ID
 */
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

/**
 * Maak een URL-vriendelijke slug van een string
 */
function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/**
 * Formatteer een datum naar leesbare string
 */
function formatDate(dateString) {
  if (!dateString) return null;
  
  const date = new Date(dateString);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  const taskDate = new Date(dateString);
  taskDate.setHours(0, 0, 0, 0);
  
  if (taskDate.getTime() === today.getTime()) {
    return { text: 'Vandaag', status: 'today' };
  }
  if (taskDate.getTime() === tomorrow.getTime()) {
    return { text: 'Morgen', status: 'upcoming' };
  }
  if (taskDate < today) {
    return { text: date.toLocaleDateString('nl-NL'), status: 'overdue' };
  }
  
  return { text: date.toLocaleDateString('nl-NL'), status: 'upcoming' };
}

/**
 * Tel openstaande taken per categorie
 */
function getActiveTasks(categoryId) {
  return state.tasks.filter(task => 
    task.category === categoryId && !task.completed
  ).length;
}

/**
 * Bereken progressie voor een categorie
 */
function getCategoryProgress(categoryId) {
  const categoryTasks = state.tasks.filter(task => task.category === categoryId);
  const totalTasks = categoryTasks.length;
  const completedTasks = categoryTasks.filter(task => task.completed).length;
  
  return {
    total: totalTasks,
    completed: completedTasks,
    percentage: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
  };
}

// ============================================
// Render Functions
// ============================================

/**
 * Render de categorie lijst in sidebar
 */
function renderCategories() {
  // Desktop sidebar
  elements.categoryList.innerHTML = `
    <div class="category-item ${state.activeCategory === 'all' ? 'active' : ''}" 
         data-category="all" 
         role="button" 
         tabindex="0">
      <div class="category-info">
        <span class="category-icon">📋</span>
        <span class="category-name">Alle taken</span>
      </div>
      <span class="category-badge ${state.tasks.filter(t => !t.completed).length === 0 ? 'empty' : ''}">
        ${state.tasks.filter(t => !t.completed).length}
      </span>
    </div>
    ${state.categories.map(cat => {
      const activeTasks = getActiveTasks(cat.id);
      return `
        <div class="category-item ${state.activeCategory === cat.id ? 'active' : ''}" 
             data-category="${cat.id}"
             role="button"
             tabindex="0">
          <div class="category-info">
            <span class="category-icon">${cat.icon}</span>
            <span class="category-name">${cat.name}</span>
          </div>
          <span class="category-badge ${activeTasks === 0 ? 'empty' : ''}">${activeTasks}</span>
        </div>
      `;
    }).join('')}
  `;
  
  // Mobile dropdown
  elements.mobileCategorySelect.innerHTML = `
    <option value="all">📋 Alle taken (${state.tasks.filter(t => !t.completed).length})</option>
    ${state.categories.map(cat => `
      <option value="${cat.id}" ${state.activeCategory === cat.id ? 'selected' : ''}>
        ${cat.icon} ${cat.name} (${getActiveTasks(cat.id)})
      </option>
    `).join('')}
  `;
  
  // Task form dropdown
  elements.taskCategory.innerHTML = state.categories.map(cat => `
    <option value="${cat.id}">${cat.icon} ${cat.name}</option>
  `).join('');
  
  // Event listeners voor categorie selectie
  elements.categoryList.querySelectorAll('.category-item').forEach(item => {
    item.addEventListener('click', () => selectCategory(item.dataset.category));
    item.addEventListener('keypress', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectCategory(item.dataset.category);
      }
    });
  });
}

/**
 * Render alle taken gegroepeerd per categorie
 */
function renderTasks() {
  // Filter taken
  let filteredTasks = [...state.tasks];
  
  // Filter op categorie
  if (state.activeCategory !== 'all') {
    filteredTasks = filteredTasks.filter(task => task.category === state.activeCategory);
  }
  
  // Filter op status
  if (state.activeFilter === 'active') {
    filteredTasks = filteredTasks.filter(task => !task.completed);
  } else if (state.activeFilter === 'completed') {
    filteredTasks = filteredTasks.filter(task => task.completed);
  }
  
  // Sorteer taken
  filteredTasks = sortTasks(filteredTasks);
  
  // Groepeer per categorie
  const groupedTasks = {};
  state.categories.forEach(cat => {
    groupedTasks[cat.id] = filteredTasks.filter(task => task.category === cat.id);
  });
  
  // Render
  if (filteredTasks.length === 0) {
    elements.tasksContainer.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📝</div>
        <h3 class="empty-title">Geen taken gevonden</h3>
        <p class="empty-text">
          ${state.activeFilter === 'completed' 
            ? 'Je hebt nog geen taken voltooid.' 
            : state.activeFilter === 'active'
              ? 'Alle taken zijn voltooid. Goed gedaan! 🎉'
              : 'Voeg je eerste taak toe om te beginnen.'}
        </p>
      </div>
    `;
    return;
  }
  
  // Render categorieën met taken
  const html = state.categories
    .filter(cat => groupedTasks[cat.id].length > 0 || state.activeCategory === cat.id)
    .map(cat => {
      const tasks = groupedTasks[cat.id];
      const progress = getCategoryProgress(cat.id);
      
      // Verberg lege categorieën tenzij actief geselecteerd
      if (tasks.length === 0 && state.activeCategory !== 'all' && state.activeCategory !== cat.id) {
        return '';
      }
      
      return `
        <section class="category-section" data-category="${cat.id}">
          <div class="category-header" role="button" tabindex="0" aria-expanded="true">
            <div class="category-title-section">
              <span class="category-header-icon">${cat.icon}</span>
              <h3 class="category-header-title">${cat.name}</h3>
            </div>
            <div class="category-stats">
              <div class="progress-container">
                <div class="progress-bar">
                  <div class="progress-fill" style="width: ${progress.percentage}%"></div>
                </div>
                <span class="progress-text">${progress.completed}/${progress.total} voltooid</span>
              </div>
              <span class="toggle-icon">▼</span>
            </div>
          </div>
          
          <div class="task-list" id="taskList-${cat.id}">
            ${tasks.length > 0 
              ? tasks.map(task => renderTaskItem(task)).join('')
              : `<div class="empty-state" style="padding: 2rem;">
                   <p class="empty-text">Geen taken in deze categorie.</p>
                 </div>`
            }
          </div>
        </section>
      `;
    }).join('');
  
  elements.tasksContainer.innerHTML = html;
  
  // Event listeners voor category headers (collapse/expand)
  document.querySelectorAll('.category-header').forEach(header => {
    header.addEventListener('click', () => toggleCategory(header));
    header.addEventListener('keypress', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleCategory(header);
      }
    });
  });
}

/**
 * Render een enkele taak
 */
function renderTaskItem(task) {
  const dateInfo = formatDate(task.dueDate);
  
  return `
    <div class="task-item ${task.completed ? 'completed' : ''}" data-task-id="${task.id}">
      <label class="task-checkbox">
        <input type="checkbox" 
               ${task.completed ? 'checked' : ''} 
               onchange="toggleTask('${task.id}')"
               aria-label="${task.completed ? 'Markeer als onvoltooid' : 'Markeer als voltooid'}">
        <span class="checkmark"></span>
      </label>
      
      <div class="task-content">
        <span class="task-text">${escapeHtml(task.text)}</span>
        <div class="task-meta">
          ${dateInfo 
            ? `<span class="task-date ${dateInfo.status}">📅 ${dateInfo.text}</span>`
            : ''
          }
          <span class="task-created">Toegevoegd: ${new Date(task.createdAt).toLocaleDateString('nl-NL')}</span>
        </div>
      </div>
      
      <button class="delete-btn" 
              onclick="deleteTask('${task.id}')"
              aria-label="Verwijder taak">
        🗑️
      </button>
    </div>
  `;
}

/**
 * Escape HTML om XSS te voorkomen
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * Sorteer taken op basis van geselecteerde optie
 */
function sortTasks(tasks) {
  const sorted = [...tasks];
  
  switch (state.sortOrder) {
    case 'newest':
      sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      break;
    case 'oldest':
      sorted.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      break;
    case 'date':
      sorted.sort((a, b) => {
        // Taken zonder datum komen laatst
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate) - new Date(b.dueDate);
      });
      break;
  }
  
  // Voltooide taken altijd onderaan
  sorted.sort((a, b) => {
    if (a.completed === b.completed) return 0;
    return a.completed ? 1 : -1;
  });
  
  return sorted;
}

// ============================================
// Action Functions
// ============================================

/**
 * Voeg een nieuwe taak toe
 */
function addTask(text, category, dueDate) {
  const newTask = {
    id: generateId(),
    text: text.trim(),
    category: category,
    dueDate: dueDate || null,
    completed: false,
    createdAt: new Date().toISOString()
  };
  
  state.tasks.unshift(newTask);
  saveToStorage();
  renderCategories();
  renderTasks();
  
  // Focus terug naar input
  elements.taskInput.focus();
}

/**
 * Toggle taak voltooid status
 */
window.toggleTask = function(taskId) {
  const task = state.tasks.find(t => t.id === taskId);
  if (task) {
    task.completed = !task.completed;
    saveToStorage();
    renderCategories();
    renderTasks();
  }
};

/**
 * Verwijder een taak met animatie
 */
window.deleteTask = function(taskId) {
  const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
  
  if (taskElement) {
    taskElement.classList.add('removing');
    
    // Wacht op animatie voordat we verwijderen
    setTimeout(() => {
      state.tasks = state.tasks.filter(t => t.id !== taskId);
      saveToStorage();
      renderCategories();
      renderTasks();
    }, 300);
  }
};

/**
 * Selecteer een categorie
 */
function selectCategory(categoryId) {
  state.activeCategory = categoryId;
  renderCategories();
  renderTasks();
}

/**
 * Toggle categorie open/dicht
 */
function toggleCategory(header) {
  const taskList = header.nextElementSibling;
  const isExpanded = header.getAttribute('aria-expanded') === 'true';
  
  header.setAttribute('aria-expanded', !isExpanded);
  header.classList.toggle('collapsed');
  taskList.classList.toggle('hidden');
}

/**
 * Voeg een nieuwe categorie toe
 */
function addCategory(name) {
  const trimmedName = name.trim();
  if (!trimmedName) return;
  
  // Check of categorie al bestaat
  const slug = slugify(trimmedName);
  if (state.categories.find(cat => cat.id === slug)) {
    alert('Deze categorie bestaat al.');
    return;
  }
  
  // Kies een icoon
  const iconIndex = state.categories.length % CATEGORY_ICONS.length;
  
  const newCategory = {
    id: slug,
    name: trimmedName,
    icon: CATEGORY_ICONS[iconIndex]
  };
  
  state.categories.push(newCategory);
  saveToStorage();
  renderCategories();
  
  // Clear input
  elements.newCategoryInput.value = '';
}

/**
 * Verwijder alle voltooide taken
 */
function clearCompletedTasks() {
  const completedCount = state.tasks.filter(t => t.completed).length;
  
  if (completedCount === 0) {
    alert('Er zijn geen voltooide taken om te verwijderen.');
    return;
  }
  
  if (confirm(`Weet je zeker dat je ${completedCount} voltooide ${completedCount === 1 ? 'taak' : 'taken'} wilt verwijderen?`)) {
    state.tasks = state.tasks.filter(t => !t.completed);
    saveToStorage();
    renderCategories();
    renderTasks();
  }
}

// ============================================
// Event Listeners
// ============================================

function initEventListeners() {
  // Taak formulier
  elements.taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = elements.taskInput.value;
    const category = elements.taskCategory.value;
    const dueDate = elements.taskDate.value;
    
    if (text.trim()) {
      addTask(text, category, dueDate);
      elements.taskInput.value = '';
      elements.taskDate.value = '';
    }
  });
  
  // Categorie toevoegen formulier
  elements.addCategoryForm.addEventListener('submit', (e) => {
    e.preventDefault();
    addCategory(elements.newCategoryInput.value);
  });
  
  // Mobile categorie dropdown
  elements.mobileCategorySelect.addEventListener('change', (e) => {
    selectCategory(e.target.value);
  });
  
  // Filter knoppen
  elements.filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      elements.filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.activeFilter = btn.dataset.filter;
      renderTasks();
    });
  });
  
  // Sorteer dropdown
  elements.sortSelect.addEventListener('change', (e) => {
    state.sortOrder = e.target.value;
    renderTasks();
  });
  
  // Verwijder voltooide taken
  elements.clearCompletedBtn.addEventListener('click', clearCompletedTasks);
  
  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + Enter om snel taak toe te voegen
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      if (document.activeElement === elements.taskInput && elements.taskInput.value.trim()) {
        elements.taskForm.dispatchEvent(new Event('submit'));
      }
    }
  });
}

// ============================================
// Initialization
// ============================================

function init() {
  // Laad data
  loadFromStorage();
  
  // Render UI
  renderCategories();
  renderTasks();
  
  // Setup event listeners
  initEventListeners();
  
  // Log voor debugging
  console.log('🎮 VRCafe Haarlem Todo App geladen!');
  console.log(`📋 ${state.tasks.length} taken geladen`);
  console.log(`📁 ${state.categories.length} categorieën beschikbaar`);
}

// Start de app wanneer DOM geladen is
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
