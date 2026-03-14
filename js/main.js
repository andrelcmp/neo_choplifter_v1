// Game class is now global

window.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('game-canvas');
    const startBtn = document.getElementById('start-btn');
    const restartBtn = document.getElementById('restart-btn');
    const startScreen = document.getElementById('start-screen');
    const gameOverScreen = document.getElementById('game-over-screen');

    // Resize canvas to container
    canvas.width = 800;
    canvas.height = 600;

    const game = new Game(canvas);

    startBtn.addEventListener('click', () => {
        startScreen.classList.add('hidden');
        game.start();
    });

    restartBtn.addEventListener('click', () => {
        gameOverScreen.classList.add('hidden');
        game.reset();
        game.start();
    });
});

window.onerror = function (msg, url, line, col, error) {
    const errDiv = document.getElementById('error-console');
    if (errDiv) {
        errDiv.style.display = 'block';
        errDiv.innerHTML += `<div>ERROR: ${msg} <br> <small>${url}:${line}:${col}</small></div>`;
    }
    return false;
};
window.addEventListener('unhandledrejection', function (event) {
    const errDiv = document.getElementById('error-console');
    if (errDiv) {
        errDiv.style.display = 'block';
        errDiv.innerHTML += `<div>PROMISE ERROR: ${event.reason}</div>`;
    }
});
