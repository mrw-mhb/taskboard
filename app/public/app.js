const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskList = document.getElementById('task-list');
const errorMessage = document.getElementById('error-message');

// Envoyer une requête à notre API
async function apiRequest(url, options = {}) {
    const response = await fetch(url, options);

    if (!response.ok) {
        const data = await response.json().catch(() => ({}));

        throw new Error(
            data.error || 'Le service est temporairement indisponible'
        );
    }

    return response.json();
}

// Afficher les erreurs
function showError(error) {
    errorMessage.textContent = error.message;
}

// Récupérer les tâches
async function loadTasks() {
    try {
        errorMessage.textContent = '';

        const tasks = await apiRequest('/api/tasks');

        displayTasks(tasks);
        updateStats(tasks);

    } catch (error) {
        showError(error);
    }
}

// Afficher les tâches dans la page
function displayTasks(tasks) {
    taskList.replaceChildren();

    if (tasks.length === 0) {
        const message = document.createElement('li');
        message.className = 'empty-message';
        message.textContent = 'Aucune tâche pour le moment.';
        taskList.appendChild(message);
        return;
    }

    tasks.forEach(task => {
        const li = document.createElement('li');
        li.className = 'task-item';

        // Case à cocher
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = task.terminee;
        checkbox.setAttribute('aria-label', task.titre);

        checkbox.addEventListener('change', () => {
            updateTask(task.id, checkbox.checked, checkbox);
        });

        // Titre de la tâche
        const title = document.createElement('span');
        title.textContent = task.titre;
        title.className = 'task-title';

        if (task.terminee) {
            title.classList.add('done');
        }

        // Bouton de suppression
        const deleteButton = document.createElement('button');
        deleteButton.textContent = 'Supprimer';
        deleteButton.className = 'delete-button';

        deleteButton.addEventListener('click', () => {
            deleteTask(task.id);
        });

        li.appendChild(checkbox);
        li.appendChild(title);
        li.appendChild(deleteButton);

        taskList.appendChild(li);
    });
}

// Actualiser les compteurs
function updateStats(tasks) {
    const completed = tasks.filter(task => task.terminee).length;

    document.getElementById('total').textContent = tasks.length;

    document.getElementById('completed').textContent = completed;

    document.getElementById('pending').textContent =
        tasks.length - completed;
}

// Ajouter une tâche
taskForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const titre = taskInput.value.trim();

    if (!titre) {
        return;
    }

    try {
        await apiRequest('/api/tasks', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ titre })
        });

        taskInput.value = '';
        await loadTasks();

    } catch (error) {
        showError(error);
    }
});

// Modifier le statut d'une tâche
async function updateTask(id, terminee, checkbox) {
    checkbox.disabled = true;

    try {
        await apiRequest(`/api/tasks/${id}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ terminee })
        });

        await loadTasks();

    } catch (error) {
        checkbox.checked = !terminee;
        showError(error);
    } finally {
        checkbox.disabled = false;
    }
}

// Supprimer une tâche
async function deleteTask(id) {
    try {
        await apiRequest(`/api/tasks/${id}`, {
            method: 'DELETE'
        });

        await loadTasks();

    } catch (error) {
        showError(error);
    }
}

// Charger les tâches à l'ouverture de la page
loadTasks();