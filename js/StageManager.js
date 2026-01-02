class StageManager {
    constructor(game) {
        this.game = game;
        this.stage = 'wave1'; // wave1, miniboss, wave2, boss, victory
        this.timer = 0;
        this.spawnInterval = 1000;

        // Configuration
        this.wave1Duration = 10000; // 10 seconds of enemies
        this.wave2Duration = 15000;
    }

    update(deltaTime) {
        if (this.game.gameOver) return;

        this.timer += deltaTime;

        // SURVIVAL MODE
        if (this.game.mode === 'survival') {
            // Gradually decrease spawn interval
            if (this.spawnInterval > 200) this.spawnInterval -= 0.1;

            if (this.timer > this.spawnInterval) {
                this.game.enemies.push(new Enemy(this.game));
                this.timer = 0;
            }

            // Random Boss Spawns in Survival
            if (Math.random() < 0.001) { // Low chance every frame
                this.game.enemies.push(new Boss(this.game));
            }
            return;
        }

        // STORY MODE
        if (this.stage === 'wave1') {
            if (this.timer > this.spawnInterval) {
                this.game.enemies.push(new Enemy(this.game));
                this.timer = 0;
            }
            if (this.game.score >= 50) {
                this.stage = 'miniboss';
                this.game.enemies.push(new Boss(this.game)); // We'll need to pass 'miniboss' type later
                console.log("Mini Boss Spawning!");
                if (this.game.sound) this.game.sound.playBossMusic();
            }
        }
        else if (this.stage === 'miniboss') {
            // Wait for boss to die
            if (this.game.enemies.length === 0) {
                this.stage = 'wave2';
                this.timer = 0;
                console.log("Wave 2 Started!");
                if (this.game.sound) this.game.sound.playBackground();
            }
        }
        else if (this.stage === 'wave2') {
            if (this.timer > this.spawnInterval - 200) { // Faster spawning
                this.game.enemies.push(new Enemy(this.game));
                this.timer = 0;
            }
            if (this.game.score >= 150) {
                this.stage = 'boss';
                this.game.enemies.push(new Boss(this.game)); // Main boss
                console.log("Main Boss Spawning!");
                if (this.game.sound) this.game.sound.playBossMusic();
            }
        }
        else if (this.stage === 'boss') {
            if (this.game.enemies.length === 0) {
                this.game.gameOver = true;
                this.game.won = true;
            }
        }
    }
}
