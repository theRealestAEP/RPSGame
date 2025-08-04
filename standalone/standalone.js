document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const statsContainer = document.getElementById('stats-container');
    const rockCount = document.getElementById('rock-count');
    const paperCount = document.getElementById('paper-count');
    const scissorsCount = document.getElementById('scissors-count');
    const rockBar = document.getElementById('rock-bar');
    const paperBar = document.getElementById('paper-bar');
    const scissorsBar = document.getElementById('scissors-bar');

    canvas.width = 800;
    canvas.height = 600;

    const WIDTH = canvas.width;
    const HEIGHT = canvas.height;
    const ENTITY_SIZE = 15;
    const NUM_ENTITIES_PER_TYPE = 20;
    const FINISH_STATE_SECONDS = 5;
    const START_COUNTDOWN_SECONDS = 5;

    const entityEmojis = {
        rock: '🪨',
        paper: '📄',
        scissors: '✂️',
    };

    const rules = {
        rock: 'scissors',
        paper: 'rock',
        scissors: 'paper',
    };

    let gameState = {
        state: 'waiting',
        countdown: START_COUNTDOWN_SECONDS,
        entities: [],
        winner: null,
    };

    function createEntity(type, id) {
        return {
            id: `${type}-${id}`,
            type,
            x: Math.random() * (WIDTH - ENTITY_SIZE),
            y: Math.random() * (HEIGHT - ENTITY_SIZE),
            vx: (Math.random() - 0.5) * 3,
            vy: (Math.random() - 0.5) * 3,
        };
    }

    function initializeEntities() {
        gameState.entities = [];
        for (let i = 0; i < NUM_ENTITIES_PER_TYPE; i++) {
            gameState.entities.push(createEntity('rock', i));
            gameState.entities.push(createEntity('paper', i));
            gameState.entities.push(createEntity('scissors', i));
        }
    }

    function handleCollision(a, b) {
        if (a.type === b.type) return;

        if (rules[a.type] === b.type) {
            b.type = a.type;
        } else if (rules[b.type] === a.type) {
            a.type = b.type;
        }
    }

    function updateEntities() {
        gameState.entities.forEach(entity => {
            entity.x += entity.vx;
            entity.y += entity.vy;

            if (entity.x <= 0 || entity.x >= WIDTH - ENTITY_SIZE) entity.vx *= -1;
            if (entity.y <= 0 || entity.y >= HEIGHT - ENTITY_SIZE) entity.vy *= -1;
        });

        for (let i = 0; i < gameState.entities.length; i++) {
            for (let j = i + 1; j < gameState.entities.length; j++) {
                const entityA = gameState.entities[i];
                const entityB = gameState.entities[j];
                const dx = entityA.x - entityB.x;
                const dy = entityA.y - entityB.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < ENTITY_SIZE) {
                    handleCollision(entityA, entityB);
                }
            }
        }
    }

    function checkWinCondition() {
        if (gameState.entities.length === 0) return;
        const firstType = gameState.entities[0].type;
        if (gameState.entities.every(e => e.type === firstType)) {
            gameState.state = 'finished';
            gameState.winner = firstType;
            gameState.countdown = FINISH_STATE_SECONDS;
        }
    }
    
    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (gameState.state === 'waiting' || gameState.state === 'finished') {
            ctx.fillStyle = 'black';
            ctx.font = '50px Arial';
            ctx.textAlign = 'center';
            const message = gameState.state === 'waiting' ? `Game starting in ${Math.ceil(gameState.countdown)}` : `${gameState.winner.toUpperCase()} wins! Resetting in ${Math.ceil(gameState.countdown)}`;
            ctx.fillText(message, canvas.width / 2, canvas.height / 2);
            statsContainer.style.display = 'none';
        } else if (gameState.state === 'playing') {
            statsContainer.style.display = 'flex';
            gameState.entities.forEach(entity => {
                ctx.font = '20px Arial';
                ctx.fillText(entityEmojis[entity.type], entity.x, entity.y);
            });

            const counts = gameState.entities.reduce((acc, e) => {
                acc[e.type] = (acc[e.type] || 0) + 1;
                return acc;
            }, { rock: 0, paper: 0, scissors: 0 });

            const total = gameState.entities.length;
            const rockPercent = total > 0 ? (counts.rock / total) * 100 : 0;
            const paperPercent = total > 0 ? (counts.paper / total) * 100 : 0;
            const scissorsPercent = total > 0 ? (counts.scissors / total) * 100 : 0;

            rockCount.textContent = `🪨 ${counts.rock}`;
            paperCount.textContent = `📄 ${counts.paper}`;
            scissorsCount.textContent = `✂️ ${counts.scissors}`;

            rockBar.style.width = `${rockPercent}%`;
            paperBar.style.width = `${paperPercent}%`;
            scissorsBar.style.width = `${scissorsPercent}%`;
        }
    }

    let lastTime = 0;
    let countdownTimer = 0;
    function gameLoop(timestamp) {
        const deltaTime = (timestamp - lastTime) / 1000;
        lastTime = timestamp;

        if (gameState.state === 'playing') {
            updateEntities();
            checkWinCondition();
        }

        countdownTimer += deltaTime;
        if (countdownTimer >= 1) {
            countdownTimer = 0;
            if (gameState.state === 'waiting' || gameState.state === 'finished') {
                gameState.countdown--;
            }

            if (gameState.countdown <= 0) {
                if (gameState.state === 'waiting') {
                    gameState.state = 'playing';
                    initializeEntities();
                } else if (gameState.state === 'finished') {
                    gameState.state = 'waiting';
                    gameState.countdown = START_COUNTDOWN_SECONDS;
                    gameState.entities = [];
                    gameState.winner = null;
                }
            }
        }
        
        draw();
        requestAnimationFrame(gameLoop);
    }
    
    requestAnimationFrame(gameLoop);
}); 