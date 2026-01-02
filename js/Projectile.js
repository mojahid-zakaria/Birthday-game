class Projectile extends Entity {
    constructor(game, x, y, vy = -10) {
        super(game, x, y);
        this.width = 4;
        this.height = 15;
        this.vy = vy;
    }

    update() {
        this.y += this.vy;
        if (this.y + this.height < 0 || this.y > this.game.height) {
            this.markedForDeletion = true;
        }
    }

    draw(ctx) {
        ctx.fillStyle = '#ff0';
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }
}
