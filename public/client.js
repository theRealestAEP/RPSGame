const socket = io();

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

const entityEmojis = {
    rock: '🪨',
    paper: '📄',
    scissors: '✂️',
};

function draw(gameState) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (gameState.state === 'waiting' || gameState.state === 'finished') {
        ctx.fillStyle = 'black';
        ctx.font = '50px Arial';
        ctx.textAlign = 'center';
        const message = gameState.state === 'waiting' ? `Game starting in ${gameState.countdown}` : `${gameState.winner.toUpperCase()} wins! Resetting in ${gameState.countdown}`;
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

socket.on('connect', () => {
    console.log('Connected to server');
});

socket.on('disconnect', () => {
    console.log('Disconnected from server');
});

socket.on('gameState', (gameState) => {
    draw(gameState);
});
