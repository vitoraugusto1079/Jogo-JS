document.addEventListener('DOMContentLoaded', () => {

    const allTechs = [
        { name: 'JavaScript', category: 'linguagem' },
        { name: 'Python', category: 'linguagem' },
        { name: 'Java', category: 'linguagem' },
        { name: 'C#', category: 'linguagem' },
        { name: 'PHP', category: 'linguagem' },
        { name: 'Ruby', category: 'linguagem' },
        { name: 'Go', category: 'linguagem' },
        { name: 'Swift', category: 'linguagem' },
        { name: 'Kotlin', category: 'linguagem' },
        { name: 'TypeScript', category: 'linguagem' },

        { name: 'React', category: 'framework' },
        { name: 'Angular', category: 'framework' },
        { name: 'Vue.js', category: 'framework' },
        { name: 'Node.js', category: 'framework' },
        { name: 'Django', category: 'framework' },
        { name: 'Spring Boot', category: 'framework' },
        { name: '.NET Core', category: 'framework' },
        { name: 'Laravel', category: 'framework' },
        { name: 'jQuery', category: 'framework' },
        { name: 'Svelte', category: 'framework' },

        { name: 'PostgreSQL', category: 'relacional' },
        { name: 'MySQL', category: 'relacional' },
        { name: 'SQL Server', category: 'relacional' },
        { name: 'Oracle', category: 'relacional' },
        { name: 'MariaDB', category: 'relacional' },

        { name: 'MongoDB', category: 'nao-relacional' },
        { name: 'Redis', category: 'nao-relacional' },
        { name: 'Cassandra', category: 'nao-relacional' },
        { name: 'Firebase Firestore', category: 'nao-relacional' },
        { name: 'DynamoDB', category: 'nao-relacional' }
    ];

    let score = 100;
    let itemsToDrop = 0;
    let draggedItem = null;
    let isGameOver = false;

    const difficultySelector = document.getElementById('difficulty-selector');
    const gameArea = document.getElementById('game-area');
    const itemBank = document.getElementById('item-bank');
    const dropZones = document.querySelectorAll('.drop-zone');
    const scoreDisplay = document.getElementById('score');
    const difficultySelect = document.getElementById('difficulty-select');
    const startGameBtn = document.getElementById('start-game-btn');

    const soundCorrect = document.getElementById('sound-correct');
    const soundError = document.getElementById('sound-error');
    const soundVictory = document.getElementById('sound-victory');

    startGameBtn.addEventListener('click', () => {
        const selectedDifficulty = difficultySelect.value;
        if (!selectedDifficulty) {
            if (typeof Swal !== 'undefined') {
                Swal.fire({
                    icon: 'warning',
                    title: 'Opa!',
                    text: 'Por favor, selecione um nível de dificuldade para começar.'
                });
            } else {
                alert('Por favor, selecione um nível de dificuldade para começar.');
            }
            return;
        }
        startGame(selectedDifficulty);
    });

    function startGame(difficulty) {
        difficultySelector.style.display = 'none';
        gameArea.style.display = 'block';
        isGameOver = false;

        resetGame();
        const items = getItemsByDifficulty(difficulty);
        itemsToDrop = items.length;
        populateItemBank(items);
        addDropZoneListeners();
    }

    function resetGame() {
        score = 100;
        updateScoreDisplay();
        itemBank.innerHTML = '';
        dropZones.forEach(zone => {
            const droppedItemsContainer = zone.querySelector('.dropped-items');
            if (droppedItemsContainer) {
                droppedItemsContainer.innerHTML = '';
            }
        });
    }

    function getItemsByDifficulty(difficulty) {
        const shuffled = [...allTechs].sort(() => 0.5 - Math.random());
        switch (difficulty) {
            case 'facil':
                return shuffled.slice(0, 12);
            case 'medio':
                return shuffled.slice(0, 20);
            case 'dificil':
                return shuffled;
            default:
                return shuffled.slice(0, 12);
        }
    }

    function populateItemBank(items) {
        itemBank.innerHTML = '';
        items.forEach((item, index) => {
            const itemEl = document.createElement('div');
            itemEl.classList.add('draggable-item');
            itemEl.setAttribute('draggable', true);
            itemEl.id = `item-${index}`;
            itemEl.dataset.category = item.category;
            itemEl.textContent = item.name;

            itemEl.addEventListener('dragstart', handleDragStart);
            itemEl.addEventListener('dragend', handleDragEnd);

            itemBank.appendChild(itemEl);
        });
    }

    function handleDragStart(e) {
        if (isGameOver) {
            e.preventDefault();
            return;
        }
        draggedItem = e.target;
        e.dataTransfer.setData('text/plain', e.target.id);
        setTimeout(() => {
            if(e.target) e.target.classList.add('dragging');
        }, 0);
    }

    function handleDragEnd(e) {
        if(e.target) e.target.classList.remove('dragging');
        draggedItem = null;
    }

    function addDropZoneListeners() {
        dropZones.forEach(zone => {
            zone.addEventListener('dragover', handleDragOver);
            zone.addEventListener('dragleave', handleDragLeave);
            zone.addEventListener('drop', handleDrop);
        });
    }

    function handleDragOver(e) {
        e.preventDefault();
        if (isGameOver) return;
        e.currentTarget.classList.add('drag-over');
    }

    function handleDragLeave(e) {
        e.currentTarget.classList.remove('drag-over');
    }

    function handleDrop(e) {
        e.preventDefault();
        if (isGameOver || !draggedItem) {
            e.currentTarget.classList.remove('drag-over');
            return;
        }
        e.currentTarget.classList.remove('drag-over');

        const dropZone = e.currentTarget;
        const chosenCategory = dropZone.dataset.category;
        const correctCategory = draggedItem.dataset.category;

        if (chosenCategory === correctCategory) {
            handleCorrectDrop(dropZone);
        } else {
            handleIncorrectDrop(dropZone);
        }
    }

    function handleCorrectDrop(dropZone) {
        const droppedItemsContainer = dropZone.querySelector('.dropped-items');
        if (!droppedItemsContainer) return;

        droppedItemsContainer.appendChild(draggedItem);
        draggedItem.setAttribute('draggable', false);
        draggedItem.classList.remove('dragging');
        draggedItem.style.cursor = 'default';
        draggedItem.classList.add('item-correctly-dropped');

        playSound(soundCorrect);
        showFeedback(dropZone, 'correct');

        itemsToDrop--;
        if (itemsToDrop === 0 && !isGameOver) {
            endGame(true);
        }
    }

    function handleIncorrectDrop(dropZone) {
        score -= 5;
        if (score < 0) score = 0;
        updateScoreDisplay();
        playSound(soundError);
        showFeedback(dropZone, 'incorrect');
        if (score === 0) {
            isGameOver = true;
            endGame(false);
        }
    }

    function playSound(sound) {
        if (sound) {
            sound.currentTime = 0;
            sound.play().catch(e => console.log("Erro ao tocar som:", e));
        }
    }

    function showFeedback(element, type) {
        element.classList.add(type);
        setTimeout(() => {
            element.classList.remove(type);
        }, 500);
    }

    function updateScoreDisplay() {
        scoreDisplay.textContent = score;
    }

    function disableGame() {
        isGameOver = true;
        document.querySelectorAll('#item-bank .draggable-item').forEach(item => {
             item.setAttribute('draggable', false);
             item.style.cursor = 'not-allowed';
             item.style.opacity = '0.6';
        });
    }

    function endGame(didWin) {
        disableGame();
        let config;

        if (didWin) {
            playSound(soundVictory);
            config = {
                title: 'Parabéns!',
                text: 'Você venceu o jogo.',
                icon: 'success',
                confirmButtonText: 'Jogar Novamente',
                customClass: {
                    popup: 'swal-90s-popup',
                    title: 'swal-90s-title',
                    confirmButton: 'swal-90s-button-success',
                }
            };
        } else {
            config = {
                title: 'Fim de Jogo!',
                text: "Parabéns! Você errou de forma tão épica que poderia virar teoria científica.",
                icon: 'error',
                confirmButtonText: 'Tentar Novamente',
                customClass: {
                    popup: 'swal-90s-popup',
                    title: 'swal-90s-title',
                    confirmButton: 'swal-90s-button',
                }
            };
        }

        config.allowOutsideClick = false;

        if (typeof Swal !== 'undefined') {
            Swal.fire(config).then((result) => {
                if (result.isConfirmed) {
                    resetToMenu();
                }
            });
        } else {
            alert(didWin ? 'Parabéns! Você venceu o jogo.' : "Você perdeu! Tente novamente.");
            resetToMenu();
        }
    }

    function resetToMenu() {
        gameArea.style.display = 'none';
        difficultySelector.style.display = 'flex'; 
        difficultySelect.value = "";
        isGameOver = false;
    }
});
