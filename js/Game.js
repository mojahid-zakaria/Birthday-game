class Game {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.input = new InputHandler();
        this.lastTime = 0;
        this.particles = [];

        // Initial empty state
        this.player = null;
        this.enemies = [];
        this.projectiles = [];
        this.stageManager = null;
        this.score = 0;
        this.gameOver = true; // Wait for start
    }

    start(difficulty, mode) {
        this.difficulty = difficulty;
        this.mode = mode;
        this.gameOver = false;
        this.won = false;
        this.score = 0;

        this.enemies = [];
        this.projectiles = [];
        this.particles = [];

        this.player = new Player(this);
        this.stageManager = new StageManager(this);
        this.sound = new SoundManager();
        this.sound.init(); // Must come after user gesture (click start)
        this.sound.playBackground();

        // Difficulty Config
        if (this.difficulty === 'easy') {
            this.player.lives = 5;
        } else if (this.difficulty === 'medium') {
            this.player.lives = 3;
        } else if (this.difficulty === 'hard') {
            this.player.lives = 1;
        }
    }

    update(deltaTime) {
        if (this.gameOver) return;

        this.player.update(deltaTime);

        // Particles
        this.particles.forEach(particle => {
            particle.update();
        });
        this.particles = this.particles.filter(p => !p.markedForDeletion);

        // Projectiles
        this.projectiles.forEach(projectile => {
            projectile.update();
        });
        this.projectiles = this.projectiles.filter(p => !p.markedForDeletion);

        this.stageManager.update(deltaTime);

        // Check Player Collisions (vs Enemies)
        this.enemies.forEach(enemy => {
            enemy.update();
            if (this.checkCollision(this.player, enemy)) {
                enemy.markedForDeletion = true;
                this.createExplosion(enemy.x + enemy.width * 0.5, enemy.y + enemy.height * 0.5);
                this.sound.playExplosion();
                this.player.lives--;
                if (this.player.lives <= 0) this.gameOver = true;
            }
        });

        // Projectile Collisions
        this.projectiles.forEach(projectile => {
            // Player Projectile (moving up)
            if (projectile.vy < 0) {
                this.enemies.forEach(enemy => {
                    if (this.checkCollision(projectile, enemy)) {
                        enemy.lives--;
                        projectile.markedForDeletion = true;
                        this.createExplosion(projectile.x, projectile.y); // Spark
                        this.sound.playShoot(); // Reuse for hit, or create playHit()
                        if (enemy.lives <= 0) {
                            enemy.markedForDeletion = true;
                            this.createExplosion(enemy.x + enemy.width * 0.5, enemy.y + enemy.height * 0.5, 10); // Big Boom
                            this.sound.playExplosion();
                            if (!enemy.score) enemy.score = 10; // Default score
                            this.score += enemy.score;
                        }
                    }
                });
            }
            // Enemy Projectile (moving down)
            else {
                if (this.checkCollision(projectile, this.player)) {
                    projectile.markedForDeletion = true;
                    this.createExplosion(projectile.x, projectile.y);
                    this.sound.playExplosion();
                    this.player.lives--;
                    if (this.player.lives <= 0) this.gameOver = true;
                }
            }
        });

        this.enemies = this.enemies.filter(e => !e.markedForDeletion);
    }

    draw(ctx) {
        ctx.clearRect(0, 0, this.width, this.height);
        this.player.draw(ctx);
        this.particles.forEach(particle => {
            particle.draw(ctx);
        });
        this.projectiles.forEach(projectile => {
            projectile.draw(ctx);
        });
        this.enemies.forEach(enemy => {
            enemy.draw(ctx);
        });

        // UI
        ctx.fillStyle = 'white';
        ctx.font = '20px Arial';
        ctx.fillText('Score: ' + this.score, 10, 30);

        let stageText = this.stageManager.stage;
        if (this.mode === 'survival') stageText = 'Survival';
        ctx.fillText('Stage: ' + stageText, 10, 60);

        ctx.fillText('Lives: ' + this.player.lives, 10, 90);

        // Game Over / Victory handled in main.js UI overlay, but we draw paused state here if needed
        if (this.gameOver) {
            // Optional: draw "Game Over" on canvas itself as fallback
        }
    }

    createExplosion(x, y, count = 3) {
        for (let i = 0; i < count; i++) {
            this.particles.push(new Particle(this, x, y));
        }
    }

    checkCollision(rect1, rect2) {
        return (
            rect1.x < rect2.x + rect2.width &&
            rect1.x + rect1.width > rect2.x &&
            rect1.y < rect2.y + rect2.height &&
            rect1.height + rect1.y > rect2.y
        );
    }
}
