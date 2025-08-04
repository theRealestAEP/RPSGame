const express = require('express');
const http = require('http');
const socketIo = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// Game Constants
const WIDTH = 800;
const HEIGHT = 600;
const ENTITY_SIZE = 15;
const NUM_ENTITIES_PER_TYPE = 20;
const FINISH_STATE_SECONDS = 5;
const START_COUNTDOWN_SECONDS = 5;

app.use(express.static('public'));

let gameState = {
    state: 'waiting', // waiting, playing, finished
    countdown: START_COUNTDOWN_SECONDS,
    entities: [],
    winner: null,
};

const rules = {
    rock: 'scissors',
    paper: 'rock',
    scissors: 'paper',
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

io.on('connection', (socket) => {
    console.log('a user connected');
    socket.on('disconnect', () => {
        console.log('user disconnected');
    });
});

let countdownTick = 0;
setInterval(() => {
    if (gameState.state === 'playing') {
        updateEntities();
        checkWinCondition();
    }

    countdownTick++;
    if (countdownTick >= 60) {
        countdownTick = 0;
        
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

    io.emit('gameState', gameState);
}, 1000 / 60);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
