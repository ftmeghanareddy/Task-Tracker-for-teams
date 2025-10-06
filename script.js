// Task Manager Class
class TaskManager {
    constructor() {
        this.tasks = this.loadTasks();
        this.currentFilter = 'all';
        this.searchQuery = '';
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.renderTasks();
        this.updateStats();
        this.setMinDate();
        this.loadSampleTasks();
    }

    // Load sample tasks if none exist
    loadSampleTasks() {
        if (this.tasks.length === 0) {
            const sampleTasks = [
                {
                    id: Date.now() + 1,
                    title: 'Design Homepage Mockup',
                    description: 'Create a modern and responsive homepage design for the new website',
                    assignee: 'Sarah Johnson',
                    priority: 'high',
                    dueDate: this.getFutureDate(5),
                    category: 'design',
                    status: 'todo',
                    createdAt: new Date().toISOString()
                },
                {
                    id: Date.now() + 2,
                    title: 'Implement User Authentication',
                    description: 'Set up JWT-based authentication system with login and signup',
                    assignee: 'Mike Chen',
                    priority: 'high',
                    dueDate: this.getFutureDate(7),
                    category: 'development',
                    status: 'progress',
                    createdAt: new Date().toISOString()
                },
                {
                    id: Date.now() + 3,
                    title: 'Write API Documentation',
                    description: 'Document all API endpoints with examples and use cases',
                    assignee: 'Emily Davis',
                    priority: 'medium',
                    dueDate: this.getFutureDate(10),
                    category: 'documentation',
                    status: 'progress',
                    createdAt: new Date().toISOString()
                },
                {
                    id: Date.now() + 4,
                    title: 'Fix Mobile Responsiveness',
                    description: 'Resolve layout issues on mobile devices',
                    assignee: 'John Smith',
                    priority: 'medium',
                    dueDate: this.getFutureDate(3),
                    category: 'development',
                    status: 'done',
                    createdAt: new Date().toISOString()
                },
                {
                    id: Date.now() + 5,
                    title: 'Social Media Campaign',
                    description: 'Launch Q1 social media marketing campaign',
                    assignee: 'Lisa Brown',
                    priority: 'low',
                    dueDate: this.getFutureDate(14),
                    category: 'marketing',
                    status: 'todo',
                    createdAt: new Date().toISOString()
                }
            ];

            this.tasks = sampleTasks;
            this.saveTasks();
        }
    }

    getFutureDate(days) {
        const date = new Date();
        date.setDate(date.getDate() + days);
        return date.toISOString().split('T')[0];
    }

    setupEventListeners() {
        // Form submission
        const form = document.getElementById('taskForm');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTask();
        });

        // Filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.currentFilter = e.target.dataset.filter;
                this.renderTasks();
            });
        });

        // Search input
        const searchInput = document.getElementById('searchInput');
        searchInput.addEventListener('input', (e) => {
            this.searchQuery = e.target.value.toLowerCase();
            this.renderTasks();
        });

        // Modal close
        const modal = document.getElementById('taskModal');
        const closeBtn = document.getElementById('closeModal');
        
        closeBtn.addEventListener('click', () => {
            modal.classList.remove('active');
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });

        // Drag and drop
        this.setupDragAndDrop();
    }

    setMinDate() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('dueDate').min = today;
    }

    addTask() {
        const task = {
            id: Date.now(),
            title: document.getElementById('taskTitle').value,
            description: document.getElementById('taskDescription').value,
            assignee: document.getElementById('assignee').value,
            priority: document.getElementById('priority').value,
            dueDate: document.getElementById('dueDate').value,
            category: document.getElementById('category').value,
            status: 'todo',
            createdAt: new Date().toISOString()
        };

        this.tasks.unshift(task);
        this.saveTasks();
        this.renderTasks();
        this.updateStats();
        
        // Reset form
        document.getElementById('taskForm').reset();
        
        // Show success animation
        this.showNotification('Task added successfully! ✓');
    }

    deleteTask(id) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.tasks = this.tasks.filter(t => t.id !== id);
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
            this.showNotification('Task deleted successfully! 🗑️');
        }
    }

    moveTask(id, newStatus) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.status = newStatus;
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
            this.showNotification(`Task moved to ${newStatus}! 📌`);
        }
    }

    viewTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            const modal = document.getElementById('taskModal');
            const modalBody = document.getElementById('modalBody');
            
            const categoryIcons = {
                development: '💻',
                design: '🎨',
                marketing: '📢',
                testing: '🧪',
                documentation: '📝',
                meeting: '👥'
            };

            const priorityColors = {
                high: 'var(--danger)',
                medium: 'var(--warning)',
                low: 'var(--success)'
            };

            const statusText = {
                todo: 'To Do',
                progress: 'In Progress',
                done: 'Done'
            };

            modalBody.innerHTML = `
                <div style="margin-bottom: 20px;">
                    <h2 style="font-size: 24px; color: var(--dark); margin-bottom: 15px;">${task.title}</h2>
                    <p style="color: var(--gray); line-height: 1.6; font-size: 15px;">${task.description || 'No description provided'}</p>
                </div>
                
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 25px;">
                    <div style="background: var(--light); padding: 15px; border-radius: 12px;">
                        <div style="font-size: 12px; color: var(--gray); text-transform: uppercase; margin-bottom: 8px; font-weight: 600;">Status</div>
                        <div style="font-size: 16px; font-weight: 600; color: var(--dark);">${statusText[task.status]}</div>
                    </div>
                    
                    <div style="background: var(--light); padding: 15px; border-radius: 12px;">
                        <div style="font-size: 12px; color: var(--gray); text-transform: uppercase; margin-bottom: 8px; font-weight: 600;">Priority</div>
                        <div style="font-size: 16px; font-weight: 600; color: ${priorityColors[task.priority]};">${task.priority.toUpperCase()}</div>
                    </div>
                    
                    <div style="background: var(--light); padding: 15px; border-radius: 12px;">
                        <div style="font-size: 12px; color: var(--gray); text-transform: uppercase; margin-bottom: 8px; font-weight: 600;">Category</div>
                        <div style="font-size: 16px; font-weight: 600; color: var(--dark);">${categoryIcons[task.category]} ${task.category}</div>
                    </div>
                </div>
                
                <div style="display: flex; flex-direction: column; gap: 15px; margin-bottom: 25px;">
                    <div style="display: flex; align-items: center; gap: 12px;">
                        <span style="font-size: 24px;">👤</span>
                        <div>
                            <div style="font-size: 12px; color: var(--gray); text-transform: uppercase; font-weight: 600;">Assigned To</div>
                            <div style="font-size: 15px; font-weight: 600; color: var(--dark);">${task.assignee}</div>
                        </div>
                    </div>
                    
                    <div style="display: flex; align-items: center; gap: 12px;">
                        <span style="font-size: 24px;">📅</span>
                        <div>
                            <div style="font-size: 12px; color: var(--gray); text-transform: uppercase; font-weight: 600;">Due Date</div>
                            <div style="font-size: 15px; font-weight: 600; color: var(--dark);">${new Date(task.dueDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
                        </div>
                    </div>
                    
                    <div style="display: flex; align-items: center; gap: 12px;">
                        <span style="font-size: 24px;">🕐</span>
                        <div>
                            <div style="font-size: 12px; color: var(--gray); text-transform: uppercase; font-weight: 600;">Created</div>
                            <div style="font-size: 15px; font-weight: 600; color: var(--dark);">${new Date(task.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</div>
                        </div>
                    </div>
                </div>
                
                <div style="display: flex; gap: 10px; flex-wrap: wrap;">
                    <button onclick="taskManager.moveTask(${task.id}, 'todo')" style="flex: 1; min-width: 150px; padding: 12px 20px; background: var(--gray); color: white; border: none; border-radius: 10px; font-weight: 600; cursor: pointer; transition: all 0.3s;">
                        📋 Move to To Do
                    </button>
                    <button onclick="taskManager.moveTask(${task.id}, 'progress')" style="flex: 1; min-width: 150px; padding: 12px 20px; background: var(--warning); color: white; border: none; border-radius: 10px; font-weight: 600; cursor: pointer; transition: all 0.3s;">
                        ⚡ Move to In Progress
                    </button>
                    <button onclick="taskManager.moveTask(${task.id}, 'done')" style="flex: 1; min-width: 150px; padding: 12px 20px; background: var(--success); color: white; border: none; border-radius: 10px; font-weight: 600; cursor: pointer; transition: all 0.3s;">
                        ✅ Move to Done
                    </button>
                    <button onclick="taskManager.deleteTask(${task.id}); document.getElementById('taskModal').classList.remove('active');" style="flex: 1; min-width: 150px; padding: 12px 20px; background: var(--danger); color: white; border: none; border-radius: 10px; font-weight: 600; cursor: pointer; transition: all 0.3s;">
                        🗑️ Delete Task
                    </button>
                </div>
            `;
            
            modal.classList.add('active');
        }
    }

    getFilteredTasks() {
        let filtered = this.tasks;

        // Apply priority filter
        if (this.currentFilter !== 'all') {
            filtered = filtered.filter(t => t.priority === this.currentFilter);
        }

        // Apply search filter
        if (this.searchQuery) {
            filtered = filtered.filter(t => 
                t.title.toLowerCase().includes(this.searchQuery) ||
                t.description.toLowerCase().includes(this.searchQuery) ||
                t.assignee.toLowerCase().includes(this.searchQuery)
            );
        }

        return filtered;
    }

    renderTasks() {
        const filteredTasks = this.getFilteredTasks();
        
        ['todo', 'progress', 'done'].forEach(status => {
            const listId = status === 'progress' ? 'progressList' : `${status}List`;
            const list = document.getElementById(listId);
            const statusTasks = filteredTasks.filter(t => t.status === status);

            if (statusTasks.length === 0) {
                const emptyStates = {
                    todo: { icon: '📝', text: 'No tasks yet', subtext: 'Add a new task to get started' },
                    progress: { icon: '🚀', text: 'No tasks in progress', subtext: 'Drag tasks here to start working' },
                    done: { icon: '🎉', text: 'No completed tasks', subtext: 'Complete tasks to see them here' }
                };
                
                const state = emptyStates[status];
                list.innerHTML = `
                    <div class="empty-state">
                        <div class="empty-state-icon">${state.icon}</div>
                        <p>${state.text}</p>
                        <small>${state.subtext}</small>
                    </div>
                `;
            } else {
                list.innerHTML = statusTasks.map(task => this.createTaskCard(task)).join('');
            }

            // Update count
            const countId = status === 'progress' ? 'progressCount' : `${status}Count`;
            document.getElementById(countId).textContent = statusTasks.length;
        });

        this.attachTaskEvents();
    }

    createTaskCard(task) {
        const date = new Date(task.dueDate).toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric',
            year: 'numeric'
        });

        const categoryIcons = {
            development: '💻',
            design: '🎨',
            marketing: '📢',
            testing: '🧪',
            documentation: '📝',
            meeting: '👥'
        };

        const priorityText = {
            high: '🔴 HIGH',
            medium: '🟡 MEDIUM',
            low: '🟢 LOW'
        };

        return `
            <div class="task-card priority-${task.priority}" draggable="true" data-id="${task.id}">
                <div class="task-header">
                    <div class="task-title">${task.title}</div>
                    <div class="task-actions">
                        <button class="task-btn view-btn" data-id="${task.id}" title="View Details">👁️</button>
                        <button class="task-btn delete-btn" data-id="${task.id}" title="Delete">×</button>
                    </div>
                </div>
                ${task.description ? `<div class="task-description">${task.description}</div>` : ''}
                <div class="task-meta">
                    <span class="task-tag priority-tag ${task.priority}">${priorityText[task.priority]}</span>
                    <span class="task-tag assignee-tag">👤 ${task.assignee}</span>
                    <span class="task-tag date-tag">📅 ${date}</span>
                    <span class="task-tag category-tag">${categoryIcons[task.category]} ${task.category}</span>
                </div>
            </div>
        `;
    }

    attachTaskEvents() {
        // Delete buttons
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = parseInt(e.target.dataset.id);
                this.deleteTask(id);
            });
        });

        // View buttons
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = parseInt(e.target.dataset.id);
                this.viewTask(id);
            });
        });

        // Card click
        document.querySelectorAll('.task-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (!e.target.classList.contains('task-btn')) {
                    const id = parseInt(card.dataset.id);
                    this.viewTask(id);
                }
            });
        });
    }

    setupDragAndDrop() {
        let draggedElement = null;

        document.addEventListener('dragstart', (e) => {
            if (e.target.classList.contains('task-card')) {
                draggedElement = e.target;
                e.target.classList.add('dragging');
                e.dataTransfer.effectAllowed = 'move';
            }
        });

        document.addEventListener('dragend', (e) => {
            if (e.target.classList.contains('task-card')) {
                e.target.classList.remove('dragging');
            }
        });

        document.querySelectorAll('.task-column').forEach(column => {
            column.addEventListener('dragover', (e) => {
                e.preventDefault();
                column.classList.add('drag-over');
            });

            column.addEventListener('dragleave', (e) => {
                if (e.target === column) {
                    column.classList.remove('drag-over');
                }
            });

            column.addEventListener('drop', (e) => {
                e.preventDefault();
                column.classList.remove('drag-over');
                
                if (draggedElement) {
                    const taskId = parseInt(draggedElement.dataset.id);
                    const newStatus = column.dataset.status;
                    this.moveTask(taskId, newStatus);
                }
            });
        });
    }

    updateStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(t => t.status === 'done').length;
        const inProgress = this.tasks.filter(t => t.status === 'progress').length;

        document.getElementById('totalTasks').textContent = total;
        document.getElementById('completedTasks').textContent = completed;
        document.getElementById('inProgressTasks').textContent = inProgress;
    }

    showNotification(message) {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, var(--primary), var(--secondary));
            color: white;
            padding: 16px 24px;
            border-radius: 12px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
            z-index: 10000;
            font-weight: 600;
            animation: slideIn 0.3s ease;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'fadeOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 2000);
    }

    saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }

    loadTasks() {
        const saved = localStorage.getItem('tasks');
        return saved ? JSON.parse(saved) : [];
    }
}

// Initialize the task manager
const taskManager = new TaskManager();