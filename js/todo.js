// Todo List Application with Local Storage

class TodoApp {
    constructor() {
        this.todos = [];
        this.currentFilter = 'all';
        this.editingId = null;
        this.init();
    }

    init() {
        this.loadFromStorage();
        this.render();
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Enter key to add todo
        document.getElementById('todoInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addTodo();
            }
        });
    }

    addTodo(text = null, priority = 'medium', dueDate = null) {
        const input = document.getElementById('todoInput');
        const todoText = text || input.value.trim();

        if (!todoText) {
            this.showToast('Please enter a task!');
            return;
        }

        const todo = {
            id: Date.now(),
            text: todoText,
            completed: false,
            priority: priority,
            dueDate: dueDate,
            createdAt: new Date().toLocaleDateString()
        };

        this.todos.unshift(todo);
        this.saveToStorage();
        this.render();
        input.value = '';
        this.showToast('✓ Task added!');
    }

    deleteTodo(id) {
        this.todos = this.todos.filter(todo => todo.id !== id);
        this.saveToStorage();
        this.render();
        this.showToast('Task deleted');
    }

    toggleComplete(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveToStorage();
            this.render();
        }
    }

    editTodo(id) {
        this.editingId = id;
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            document.getElementById('editTaskName').value = todo.text;
            document.getElementById('editTaskPriority').value = todo.priority;
            document.getElementById('editTaskDue').value = todo.dueDate || '';
            document.getElementById('editModal').classList.add('active');
        }
    }

    saveEditedTodo() {
        if (!this.editingId) return;

        const todo = this.todos.find(t => t.id === this.editingId);
        if (todo) {
            todo.text = document.getElementById('editTaskName').value.trim();
            todo.priority = document.getElementById('editTaskPriority').value;
            todo.dueDate = document.getElementById('editTaskDue').value;

            if (!todo.text) {
                this.showToast('Task name cannot be empty!');
                return;
            }

            this.saveToStorage();
            this.render();
            this.closeEditModal();
            this.showToast('✓ Task updated!');
        }
    }

    closeEditModal() {
        document.getElementById('editModal').classList.remove('active');
        this.editingId = null;
    }

    filterTodos(filter) {
        this.currentFilter = filter;
        this.updateFilterButtons(filter);
        this.render();
    }

    updateFilterButtons(activeFilter) {
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[onclick="filterTodos('${activeFilter}')"]`).classList.add('active');
    }

    getFilteredTodos() {
        let filtered = this.todos;

        if (this.currentFilter === 'active') {
            filtered = filtered.filter(t => !t.completed);
        } else if (this.currentFilter === 'completed') {
            filtered = filtered.filter(t => t.completed);
        } else if (['high', 'medium', 'low'].includes(this.currentFilter)) {
            filtered = filtered.filter(t => t.priority === this.currentFilter);
        }

        return filtered;
    }

    updateStats() {
        const total = this.todos.length;
        const completed = this.todos.filter(t => t.completed).length;
        const active = total - completed;

        document.getElementById('totalCount').textContent = total;
        document.getElementById('activeCount').textContent = active;
        document.getElementById('completedCount').textContent = completed;
    }

    render() {
        const filteredTodos = this.getFilteredTodos();
        const todoList = document.getElementById('todoList');
        const emptyState = document.getElementById('emptyState');

        this.updateStats();

        if (this.todos.length === 0) {
            todoList.innerHTML = '';
            emptyState.style.display = 'block';
            return;
        }

        emptyState.style.display = 'none';

        if (filteredTodos.length === 0) {
            todoList.innerHTML = `
                <div class="empty-state">
                    <div class="emoji">🔍</div>
                    <p>No tasks match this filter</p>
                </div>
            `;
            return;
        }

        todoList.innerHTML = filteredTodos.map(todo => `
            <li class="todo-item ${todo.completed ? 'completed' : ''}">
                <input type="checkbox" class="checkbox" 
                    ${todo.completed ? 'checked' : ''}
                    onchange="app.toggleComplete(${todo.id})">
                <div class="todo-text">
                    <strong>${this.escapeHtml(todo.text)}</strong>
                    ${todo.dueDate ? `<br><small style="color: var(--muted);">📅 ${todo.dueDate}</small>` : ''}
                </div>
                <span class="priority ${todo.priority}">${todo.priority}</span>
                <div class="todo-actions">
                    <button class="btn-icon btn-edit" title="Edit" onclick="app.editTodo(${todo.id})">✎</button>
                    <button class="btn-icon btn-delete" title="Delete" onclick="app.deleteTodo(${todo.id})">✕</button>
                </div>
            </li>
        `).join('');
    }

    clearCompleted() {
        const completedCount = this.todos.filter(t => t.completed).length;
        if (completedCount === 0) {
            this.showToast('No completed tasks to clear');
            return;
        }

        if (confirm(`Delete ${completedCount} completed task(s)?`)) {
            this.todos = this.todos.filter(t => !t.completed);
            this.saveToStorage();
            this.render();
            this.showToast(`✓ Cleared ${completedCount} task(s)`);
        }
    }

    clearAll() {
        if (this.todos.length === 0) {
            this.showToast('No tasks to delete');
            return;
        }

        if (confirm(`Delete all ${this.todos.length} task(s)? This cannot be undone.`)) {
            this.todos = [];
            this.saveToStorage();
            this.render();
            this.showToast('✓ All tasks deleted');
        }
    }

    saveToStorage() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }

    loadFromStorage() {
        const stored = localStorage.getItem('todos');
        this.todos = stored ? JSON.parse(stored) : [];
    }

    showToast(message) {
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'slideUp 0.3s ease-out reverse';
            setTimeout(() => toast.remove(), 300);
        }, 2000);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize app
let app = new TodoApp();

// Global functions for HTML onclick handlers
function addTodo() {
    app.addTodo();
}

function filterTodos(filter) {
    app.filterTodos(filter);
}

function openEditModal() {
    if (app.editingId === null) {
        app.showToast('Select a task first');
        return;
    }
    const modal = document.getElementById('editModal');
    if (!modal.classList.contains('active')) {
        app.showToast('Click edit (✎) on a task to modify it');
    }
}

function closeEditModal() {
    app.closeEditModal();
}

function saveEditedTodo() {
    app.saveEditedTodo();
}

function clearCompleted() {
    app.clearCompleted();
}

function clearAll() {
    app.clearAll();
}

// Close modal when clicking outside
document.addEventListener('click', (e) => {
    const modal = document.getElementById('editModal');
    if (e.target === modal) {
        app.closeEditModal();
    }
});