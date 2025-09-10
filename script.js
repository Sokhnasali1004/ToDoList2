document.addEventListener('DOMContentLoaded', function() {
// Attends que la page soit complètement chargée avant d’exécuter le script
    // Références aux éléments DOM
    const taskInput = document.getElementById('taskInput');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const taskList = document.getElementById('taskList');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const emptyState = document.getElementById('emptyState');
    
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    // localStorage ne stocke que du texte (chaîne de caractères) donc si on veut sauvegarder un tableau d’objets ou de textes, il faut d’abord convertir en JSON avec JSON.stringify().
    
    let currentFilter = 'all';
    
    // Initialisation
    renderTasks();  // affiche la liste des tâches
    updateEmptyState();  // affiche/cache le message "aucune tâche".
    
    // Événements
    addTaskBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') addTask();
    });   // Ça permet d’ajouter une tâche juste en appuyant sur Entrée, sans avoir besoin de cliquer sur le bouton.

    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // Mettre à jour le filtre actif
            filterBtns.forEach(b => b.classList.remove('active'));  // On enlève la classe "active" de tous les boutons pour ne garder qu’un seul filtre actif à la fois.

            this.classList.add('active'); // On ajoute "active" uniquement au bouton cliqué (this).

            currentFilter = this.getAttribute('data-filter');
            renderTasks();
        });
    }); // Résultat → le bouton sélectionné est visuellement mis en avant (souvent souligné ou coloré).


    // Fonctions
    function addTask() {
        const taskText = taskInput.value.trim();
        if (taskText === '') return;
        
        const newTask = {
            id: Date.now(),
            text: taskText,
            completed: false
        };
        
        tasks.push(newTask);  // ajoute cette nouvelle tâche
        saveTasks(); // sauvegarde les tâches
        renderTasks();
        updateEmptyState();
        
        taskInput.value = '';   // vide le champ texte après ajout.
        // taskInput.focus();  // redonne automatiquement le curseur dans le champ ➝ l’utilisateur peut écrire directement une autre tâche.
    }
    // button supprimer
    function deleteTask(id) {
        tasks = tasks.filter(task => task.id !== id);
        saveTasks();
        renderTasks();
        updateEmptyState();
    }
    // tache faite ou non faite selection de l'Id de la tache
    function toggleTaskStatus(id) {
        tasks = tasks.map(task => {
            if (task.id === id) {
                return {...task, completed: !task.completed};
            }
            return task;
        });
        
        saveTasks();
        renderTasks();
    }
    // tache modifiée (barre du texte)
    function editTask(id, newText) {
        if (newText.trim() === '') return;
        
        tasks = tasks.map(task => {
            if (task.id === id) {
                return {...task, text: newText.trim()};
            }
            return task;
        });
        
        saveTasks();
        renderTasks();
    }
    // enregistrement des tâches dans le localStorage
    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }
    // fonction pour afficher les tâches en fonction du filtre sélectionné les commandes
    function renderTasks() {
        taskList.innerHTML = '';  // vide complètement la liste avant de la reconstruire.
        
        let filteredTasks = tasks;
        if (currentFilter === 'active') {
            filteredTasks = tasks.filter(task => !task.completed);
        } else if (currentFilter === 'completed') {
            filteredTasks = tasks.filter(task => task.completed);
        }


// manipulation des éléments du DOM pour chaque tâche
        filteredTasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'done' : ''}`;
            li.setAttribute('data-id', task.id);
            
            // Texte de la tâche
            const taskText = document.createElement('span');
            taskText.className = 'task-text';
            taskText.textContent = task.text;
            
            // Actions de la tâche
            const actionsDiv = document.createElement('div');
            actionsDiv.className = 'task-actions';
            
            // Bouton Fait/Non fait
            const doneBtn = document.createElement('button');
            doneBtn.className = 'btn btn-done';
            doneBtn.textContent = task.completed ? 'Non fait' : 'Fait';
            doneBtn.addEventListener('click', () => toggleTaskStatus(task.id));
            
            // Bouton Modifier
            const editBtn = document.createElement('button');
            editBtn.className = 'btn btn-edit';
            editBtn.textContent = 'Modifier';
            editBtn.addEventListener('click', () => enableEditMode(task.id, taskText));
            
            // Bouton Supprimer
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'btn btn-delete';
            deleteBtn.textContent = 'Supprimer';
            deleteBtn.addEventListener('click', () => deleteTask(task.id));
            
            actionsDiv.appendChild(doneBtn);
            actionsDiv.appendChild(editBtn);
            actionsDiv.appendChild(deleteBtn);
            
            li.appendChild(taskText);
            li.appendChild(actionsDiv);
            
            taskList.appendChild(li);
        });
    }
// Résultat : tous les boutons d’action sont regroupés au même endroit
//     En resume
//     Les boutons sont regroupés dans actionsDiv

// On assemble texte + actions dans li

// On ajoute li dans la liste principale taskList


    
    function enableEditMode(id, textElement) {
        const currentText = textElement.textContent;
        
        // Créer un champ de saisie buton modifier
        const editInput = document.createElement('input');
        editInput.type = 'text';
        editInput.className = 'edit-input';
        editInput.value = currentText;
        
        // Créer un bouton de validation
        // bouton valider pour confirmer la modification
        const validateBtn = document.createElement('button');
        validateBtn.className = 'btn btn-done';
        validateBtn.textContent = 'Valider';
        
        // Remplacer le texte modifier par le champ de saisie nouveau
        const parent = textElement.parentElement;
        parent.replaceChild(editInput, textElement);
        parent.insertBefore(editInput, parent.children[0]);
        
        // Ajouter le bouton de validation temporairement
        const actionsDiv = parent.querySelector('.task-actions');
        actionsDiv.insertBefore(validateBtn, actionsDiv.firstChild);
        
        // Masque les autres boutons (Modifier, Supprimer, Fait) pendant l’édition pour éviter les clics accidentels.
        actionsDiv.querySelectorAll('.btn:not(.btn-done)').forEach(btn => {
            btn.style.display = 'none';
        });
        
        // Focus sur le champ de saisie
        editInput.focus();
        editInput.select();
        
        // Événements pour l'édition
        function finishEdit() {
            editTask(id, editInput.value);
        }
        
        validateBtn.addEventListener('click', finishEdit);
        
        editInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') finishEdit();
        });
        
        editInput.addEventListener('blur', finishEdit);
    }
    
    function updateEmptyState() {
        if (tasks.length === 0) {
            emptyState.classList.remove('hidden');
        } else {
            emptyState.classList.add('hidden');
        }
    }
});