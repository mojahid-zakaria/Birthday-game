class Enemy extends Entity {
    constructor(game) {
        super(game, 0, 0);
        this.width = 50;
        this.height = 50;
        this.x = Math.random() * (this.game.width - this.width);
        this.y = -this.height; // Start above screen

        // Difficulty Multipliers
        let speedMult = 1;
        if (this.game.difficulty === 'easy') speedMult = 0.8;
        else if (this.game.difficulty === 'hard') speedMult = 1.5;

        this.speed = (Math.random() * 2 + 1) * speedMult;
        this.color = '#ff0000';
        this.lives = 1;
        if (this.game.difficulty === 'hard') this.lives = 2; // Harder enemies

        this.score = 10;
    }

    update() {
        this.y += this.speed;
        if (this.y > this.game.height) {
            this.markedForDeletion = true;
        }
    }

    draw(ctx) {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // Simple face drawing for character
        ctx.fillStyle = 'black';
        ctx.fillRect(this.x + 10, this.y + 10, 10, 10); // Eye
        ctx.fillRect(this.x + 30, this.y + 10, 10, 10); // Eye
        ctx.fillRect(this.x + 15, this.y + 35, 20, 5);  // Mouth
    }
}
