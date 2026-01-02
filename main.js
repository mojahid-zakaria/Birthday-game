window.addEventListener('load', function () {
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');

    // Set canvas size (e.g., 800x600 or window size)
    canvas.width = 800;
    canvas.height = 600;

    const game = new Game(canvas.width, canvas.height);
    let lastTime = 0;
    let isGameRunning = false;

    // UI Elements
    const uiLayer = document.getElementById('uiLayer');
    const startButton = document.getElementById('startButton');
    const restartButton = document.getElementById('restartButton');
    const difficultySelect = document.getElementById('difficultySelect');
    const modeSelect = document.getElementById('modeSelect');
    const controlsDiv = document.getElementById('controls');
    const gameOverScreen = document.getElementById('gameOverScreen');
    const gameOverTitle = document.getElementById('gameOverTitle');
    const gameOverScore = document.getElementById('gameOverScore');

    function startGame() {
        const difficulty = difficultySelect.value;
        const mode = modeSelect.value;
        game.start(difficulty, mode);

        uiLayer.classList.add('hidden');
        gameOverScreen.classList.add('hidden');
        controlsDiv.classList.remove('hidden'); // Ensure controls are shown next time main menu is shown (logic needs refinement below)

        isGameRunning = true;
        animate(0);
    }

    function showMainMenu() {
        uiLayer.classList.remove('hidden');
        controlsDiv.style.display = 'block';
        gameOverScreen.classList.add('hidden');
        isGameRunning = false;
    }

    function showGameOver(won, score) {
        uiLayer.classList.remove('hidden');
        controlsDiv.style.display = 'none';
        gameOverScreen.classList.remove('hidden');

        gameOverTitle.innerText = won ? "VICTORY!" : "GAME OVER";
        gameOverScore.innerText = "Score: " + score;
        isGameRunning = false;

        if (game.sound) {
            game.sound.stopBackground();
            if (won) game.sound.playWin();
            else game.sound.playLose();
        }
    }

    startButton.addEventListener('click', startGame);
    restartButton.addEventListener('click', showMainMenu);

    // SETTINGS LOGIC
    const settingsButton = document.getElementById('settingsButton');
    const closeSettingsButton = document.getElementById('closeSettingsButton');
    const settingsLayer = document.getElementById('settingsLayer');
    const volumeSlider = document.getElementById('volumeSlider');
    const volumeValue = document.getElementById('volumeValue');
    const keybindBtns = document.querySelectorAll('.keybind-btn');

    settingsButton.addEventListener('click', () => {
        settingsLayer.classList.remove('hidden');
        controlsDiv.style.display = 'none';

        // Update key texts
        keybindBtns.forEach(btn => {
            const action = btn.dataset.action;
            btn.innerText = game.input.getBinding(action);
        });
    });

    closeSettingsButton.addEventListener('click', () => {
        settingsLayer.classList.add('hidden');
        controlsDiv.style.display = 'block';
    });

    volumeSlider.addEventListener('input', (e) => {
        const val = e.target.value;
        volumeValue.innerText = val + '%';
        // If sound manager exists (it's created in init but accessible via game)
        // Note: game.sound might be created in Game config. 
        // We need to ensure game.sound exists or create a temp one? 
        // Game creates sound in constructor now.
        if (game.sound) {
            game.sound.setVolume(val / 100);
        }
    });

    // Rebinding
    let waitingForKey = null; // button element

    keybindBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            if (waitingForKey) {
                waitingForKey.classList.remove('listening');
                waitingForKey.innerText = game.input.getBinding(waitingForKey.dataset.action);
            }

            waitingForKey = btn;
            btn.classList.add('listening');
            btn.innerText = "Press key...";
        });
    });

    window.addEventListener('keydown', (e) => {
        if (waitingForKey) {
            e.preventDefault();
            const action = waitingForKey.dataset.action;
            const key = e.code;

            // Rebind
            game.input.rebind(action, key);

            // Update UI
            waitingForKey.innerText = key;
            waitingForKey.classList.remove('listening');
            waitingForKey = null;
        }
    });

    function animate(timeStamp) {
        if (!isGameRunning) return;

        const deltaTime = timeStamp - lastTime;
        lastTime = timeStamp;

        game.update(deltaTime);
        game.draw(ctx);

        if (game.gameOver) {
            showGameOver(game.won, game.score);
        } else {
            requestAnimationFrame(animate);
        }
    }

    // Initial State
    // showMainMenu(); // Already visible by default structure
});
