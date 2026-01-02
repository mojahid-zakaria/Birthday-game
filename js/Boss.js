class Boss extends Enemy {
    constructor(game) {
        super(game);
        this.width = 100;
        this.height = 100;
        this.x = this.game.width * 0.5 - this.width * 0.5;
        this.y = -this.height;
        this.speed = 0; // Vertical entry speed
        this.speedX = Math.random() < 0.5 ? -2 : 2;
        this.isEntering = true;

        this.lives = 20;
        this.score = 200;
        this.color = '#800080'; // Purple

        this.shootTimer = 0;
        this.shootInterval = 1000;
    }

    update() {
        // Entry Phase
        if (this.isEntering) {
            this.y += 2;
            if (this.y >= 50) {
                this.isEntering = false;
                this.y = 50;
            }
        } else {
            // Movement Phase
            this.x += this.speedX;

            // Bounce off walls
            if (this.x < 0 || this.x > this.game.width - this.width) {
                this.speedX *= -1;
            }

            // Shooting
            this.shootTimer += 16; // Approx 60fps
            if (this.shootTimer > this.shootInterval) {
                this.shoot();
                this.shootTimer = 0;
            }
        }

    }

    draw(ctx) {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // Boss Face
        ctx.fillStyle = 'black';
        ctx.fillRect(this.x + 20, this.y + 30, 20, 20); // Eye
        ctx.fillRect(this.x + 60, this.y + 30, 20, 20); // Eye
        ctx.fillRect(this.x + 30, this.y + 70, 40, 10);  // Mouth

        // Health bar
        ctx.fillStyle = 'red';
        ctx.fillRect(this.x, this.y - 10, this.width, 5);
        ctx.fillStyle = 'lime';
        ctx.fillRect(this.x, this.y - 10, this.width * (this.lives / 20), 5);
    }

    shoot() {
        const x = this.x + this.width / 2 - 2;
        const y = this.y + this.height;
        // Shoot downwards
        this.game.projectiles.push(new Projectile(this.game, x, y, 5));
    }
}
