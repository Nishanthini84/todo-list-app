class TodoApp {
    constructor() {
        this.tasks = this.loadTasks();
        this.taskIdCounter = this.getNextTaskId();
        
        this.taskInput = document.getElementById('task-input');
        this.addTaskBtn = document.getElementById('add-task-btn');
        this.taskList = document.getElementById('task-list');
        this.todosContainer = document.querySelector('.todos-container');
        this.inputForm = document.querySelector('.input-area');
        
        this.initEventListeners();
        this.renderTasks();
        this.updateEmptyState();
    }
    
    initEventListeners() {
        // Form submission for adding tasks
        this.inputForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTask();
        });
        
        // Button click for adding tasks
        this.addTaskBtn.addEventListener('click', (e) => {
            e.preventDefault();
            this.addTask();
        });
        
        // Enter key support for task input
        this.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                this.addTask();
            }
        });
    }
    
    addTask() {
        const taskText = this.taskInput.value.trim();
        
        if (taskText === '') {
            this.showInputError();
            return;
        }
        
        const newTask = {
            id: this.taskIdCounter++,
            text: taskText,
            completed: false,
            createdAt: new Date().toISOString()
        };
        
        this.tasks.push(newTask);
        this.saveTasks();
        this.renderTask(newTask);
        this.updateEmptyState();
        
        // Clear input and show success feedback
        this.taskInput.value = '';
        this.showSuccessAnimation();
    }
    
    toggleTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.renderTasks();
        }
    }
    
    deleteTask(taskId) {
        this.tasks = this.tasks.filter(t => t.id !== taskId);
        this.saveTasks();
        
        // Remove task element with animation
        const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
        if (taskElement) {
            taskElement.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                taskElement.remove();
                this.updateEmptyState();
            }, 300);
        }
    }
    
    renderTasks() {
        this.taskList.innerHTML = '';
        
        // Sort tasks: incomplete tasks first, then completed tasks
        const sortedTasks = [...this.tasks].sort((a, b) => {
            if (a.completed === b.completed) {
                return new Date(b.createdAt) - new Date(a.createdAt);
            }
            return a.completed - b.completed;
        });
        
        sortedTasks.forEach(task => this.renderTask(task));
    }
    
    renderTask(task) {
        const taskElement = document.createElement('li');
        taskElement.className = 'task-item';
        taskElement.setAttribute('data-task-id', task.id);
        
        taskElement.innerHTML = `
            <div class="task-content">
                <div class="task-checkbox ${task.completed ? 'completed' : ''}" onclick="todoApp.toggleTask(${task.id})"></div>
                <span class="task-text ${task.completed ? 'completed' : ''}">${this.escapeHtml(task.text)}</span>
            </div>
            <button class="delete-btn" onclick="todoApp.deleteTask(${task.id})" title="Delete task">
                <i class="fa-solid fa-trash"></i>
            </button>
        `;
        
        // If we're rendering all tasks, append to list
        if (this.taskList.children.length === 0) {
            this.taskList.appendChild(taskElement);
        } else {
            // For new tasks, insert at the top
            this.taskList.insertBefore(taskElement, this.taskList.firstChild);
        }
    }
    
    updateEmptyState() {
        if (this.tasks.length === 0) {
            this.todosContainer.classList.add('empty');
        } else {
            this.todosContainer.classList.remove('empty');
        }
    }
    
    showInputError() {
        this.taskInput.style.borderColor = '#ff6b6b';
        this.taskInput.style.boxShadow = '0 0 10px rgba(255, 107, 107, 0.3)';
        this.taskInput.placeholder = 'Please enter a task...';
        
        setTimeout(() => {
            this.taskInput.style.borderColor = '#e0e0e0';
            this.taskInput.style.boxShadow = 'none';
            this.taskInput.placeholder = 'Add a new task....';
        }, 2000);
    }
    
    showSuccessAnimation() {
        this.addTaskBtn.style.transform = 'scale(1.2)';
        setTimeout(() => {
            this.addTaskBtn.style.transform = 'scale(1)';
        }, 200);
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    // LocalStorage methods
    saveTasks() {
        try {
            localStorage.setItem('todoTasks', JSON.stringify(this.tasks));
            localStorage.setItem('todoTaskIdCounter', this.taskIdCounter.toString());
        } catch (error) {
            console.error('Error saving tasks to localStorage:', error);
        }
    }
    
    loadTasks() {
        try {
            const savedTasks = localStorage.getItem('todoTasks');
            return savedTasks ? JSON.parse(savedTasks) : [];
        } catch (error) {
            console.error('Error loading tasks from localStorage:', error);
            return [];
        }
    }
    
    getNextTaskId() {
        try {
            const savedCounter = localStorage.getItem('todoTaskIdCounter');
            return savedCounter ? parseInt(savedCounter, 10) : 1;
        } catch (error) {
            console.error('Error loading task ID counter from localStorage:', error);
            return 1;
        }
    }
    
    // Utility method to clear all tasks (for development/testing)
    clearAllTasks() {
        this.tasks = [];
        this.saveTasks();
        this.renderTasks();
        this.updateEmptyState();
    }
}

// Additional CSS animation for slide out effect
const additionalStyles = `
@keyframes slideOut {
    from {
        opacity: 1;
        transform: translateX(0);
    }
    to {
        opacity: 0;
        transform: translateX(100%);
    }
}
`;

// Add the additional styles to the page
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);

// Initialize the Todo App when the page loads
let todoApp;

document.addEventListener('DOMContentLoaded', () => {
    todoApp = new TodoApp();
});

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + Enter to add task
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        if (todoApp) {
            todoApp.addTask();
        }
    }
    
    // Escape to clear input
    if (e.key === 'Escape') {
        if (todoApp && todoApp.taskInput) {
            todoApp.taskInput.value = '';
            todoApp.taskInput.blur();
        }
    }
});

// Make todoApp globally accessible for onclick handlers
window.todoApp = todoApp;
