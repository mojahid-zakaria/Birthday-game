class Player extends Entity {
    constructor(game) {
        super(game, 0, 0);
        this.width = 60;
        this.height = 60;
        this.x = this.game.width * 0.5 - this.width * 0.5;
        this.y = this.game.height - this.height - 20;
        this.speed = 5;
        this.color = '#00ff00';

        // Shooting
        this.shootTimer = 0;
        this.shootInterval = 200; // ms

        this.lives = 3;
    }

    update(deltaTime) {
        if (this.game.input.has('left')) {
            this.x -= this.speed;
        }
        if (this.game.input.has('right')) {
            this.x += this.speed;
        }
        if (this.game.input.has('up')) {
            this.y -= this.speed;
        }
        if (this.game.input.has('down')) {
            this.y += this.speed;
        }

        // Shooting
        if (this.shootTimer > 0) this.shootTimer -= deltaTime;
        if (this.game.input.has('shoot') && this.shootTimer <= 0) {
            this.shoot();
            this.shootTimer = this.shootInterval;
        }

        // Horizontal Boundaries
        if (this.x < 0) this.x = 0;
        if (this.x > this.game.width - this.width) this.x = this.game.width - this.width;

        // Vertical Boundaries (optional, but good for gameplay)
        if (this.y < 0) this.y = 0;
        if (this.y > this.game.height - this.height) this.y = this.game.height - this.height;
    }

    draw(ctx) {
        ctx.fillStyle = this.color;
        // Simple triangle shape for ship
        ctx.beginPath();
        ctx.moveTo(this.x + this.width / 2, this.y);
        ctx.lineTo(this.x + this.width, this.y + this.height);
        ctx.lineTo(this.x, this.y + this.height);
        ctx.closePath();
        ctx.fill();
    }

    shoot() {
        // Shoot from center
        const x = this.x + this.width / 2 - 2;
        const y = this.y;
        this.game.projectiles.push(new Projectile(this.game, x, y, -10));
        if (this.game.sound) this.game.sound.playShoot();
    }
}
