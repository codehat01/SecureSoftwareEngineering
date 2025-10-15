const API_URL = '/api';
// Using relative path to work with Kubernetes service
// The backend service name is 'secure-todo-service' as defined in service.yaml
let currentFilter = 'all';
let allTodos = [];

function checkAuth() {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

function getToken() {
    return localStorage.getItem('token');
}

function displayUsername() {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user) {
        document.getElementById('username').textContent = user.username;
    }
}

async function fetchTodos() {
    try {
        const response = await fetch(`${API_URL}/todos`, {
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        });

        if (response.status === 401) {
            localStorage.clear();
            window.location.href = 'login.html';
            return;
        }

        const data = await response.json();

        if (data.success) {
            allTodos = data.todos;
            displayTodos();
        }
    } catch (error) {
        console.error('Fetch todos error:', error);
        showMessage('Failed to load tasks. Check server connection.', 'error');
    }
}

function displayTodos() {
    const todosList = document.getElementById('todosList');

    let filteredTodos = allTodos;
    if (currentFilter === 'active') {
        filteredTodos = allTodos.filter(todo => !todo.completed);
    } else if (currentFilter === 'completed') {
        filteredTodos = allTodos.filter(todo => todo.completed);
    }

    if (filteredTodos.length === 0) {
        todosList.innerHTML = `
            <div class="empty-state">
                <h3>No tasks found</h3>
                <p>Start by adding a new task above</p>
            </div>
        `;
        return;
    }

    todosList.innerHTML = filteredTodos.map(todo => `
        <div class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo._id}">
            <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}
                onchange="toggleTodo('${todo._id}', ${!todo.completed})">
            <div class="todo-content">
                <div class="todo-title">${escapeHtml(todo.title)}</div>
                ${todo.description ? `<div class="todo-description">${escapeHtml(todo.description)}</div>` : ''}
            </div>
            <div class="todo-actions">
                <button class="btn-icon btn-edit" onclick="editTodo('${todo._id}')">Edit</button>
                <button class="btn-icon btn-delete" onclick="deleteTodo('${todo._id}')">Delete</button>
            </div>
        </div>
    `).join('');
}

document.getElementById('addTodoForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const title = document.getElementById('todoTitle').value.trim();
    const description = document.getElementById('todoDescription').value.trim();

    if (!title) return;

    try {
        const response = await fetch(`${API_URL}/todos`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getToken()}`
            },
            body: JSON.stringify({ title, description })
        });

        const data = await response.json();

        if (data.success) {
            document.getElementById('todoTitle').value = '';
            document.getElementById('todoDescription').value = '';
            showMessage('Task added successfully!', 'success');
            await fetchTodos();
        } else {
            showMessage(data.message || 'Failed to add task', 'error');
        }
    } catch (error) {
        console.error('Add todo error:', error);
        showMessage('Failed to add task', 'error');
    }
});

async function toggleTodo(id, completed) {
    try {
        const response = await fetch(`${API_URL}/todos/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getToken()}`
            },
            body: JSON.stringify({ completed })
        });

        const data = await response.json();

        if (data.success) {
            await fetchTodos();
        } else {
            showMessage(data.message || 'Failed to update task', 'error');
        }
    } catch (error) {
        console.error('Toggle todo error:', error);
        showMessage('Failed to update task', 'error');
    }
}

async function editTodo(id) {
    const todo = allTodos.find(t => t._id === id);
    if (!todo) return;

    const newTitle = prompt('Edit task title:', todo.title);
    if (newTitle === null) return;

    const newDescription = prompt('Edit task description:', todo.description);
    if (newDescription === null) return;

    try {
        const response = await fetch(`${API_URL}/todos/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getToken()}`
            },
            body: JSON.stringify({
                title: newTitle.trim(),
                description: newDescription.trim()
            })
        });

        const data = await response.json();

        if (data.success) {
            showMessage('Task updated successfully!', 'success');
            await fetchTodos();
        } else {
            showMessage(data.message || 'Failed to update task', 'error');
        }
    } catch (error) {
        console.error('Edit todo error:', error);
        showMessage('Failed to update task', 'error');
    }
}

async function deleteTodo(id) {
    if (!confirm('Are you sure you want to delete this task?')) return;

    try {
        const response = await fetch(`${API_URL}/todos/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        });

        const data = await response.json();

        if (data.success) {
            showMessage('Task deleted successfully!', 'success');
            await fetchTodos();
        } else {
            showMessage(data.message || 'Failed to delete task', 'error');
        }
    } catch (error) {
        console.error('Delete todo error:', error);
        showMessage('Failed to delete task', 'error');
    }
}

document.getElementById('logoutBtn').addEventListener('click', () => {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.clear();
        window.location.href = 'login.html';
    }
});

document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        displayTodos();
    });
});

function showMessage(message, type) {
    const messageDiv = document.getElementById('message');
    messageDiv.textContent = message;
    messageDiv.className = `message ${type} show`;

    setTimeout(() => {
        messageDiv.classList.remove('show');
    }, 3000);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

if (checkAuth()) {
    displayUsername();
    fetchTodos();
}
