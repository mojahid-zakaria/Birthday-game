class Entity {
    constructor(game, x, y) {
        this.game = game;
        this.x = x;
        this.y = y;
        this.width = 50;
        this.height = 50;
        this.speed = 0;
        this.markedForDeletion = false;
    }

    update(deltaTime) {
        // Base update
    }

    draw(ctx) {
        ctx.fillStyle = 'grey';
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }
}
