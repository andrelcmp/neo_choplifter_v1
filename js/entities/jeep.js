class Jeep {
    constructor(game, x) {
        this.game = game;
        this.x = x;
        this.y = 550; // Ground Level
        this.w = 40;
        this.h = 25;
        this.vx = 0;
        this.speed = 120; // Faster than tank

        this.hp = 3; // Weak
        this.markedForDeletion = false;

        // Visuals
        this.color = '#556B2F'; // Dark Olive Green
        this.wheelRotation = 0;
    }

    destroy() {
        this.markedForDeletion = true;
        // Explosion
        for (let i = 0; i < 10; i++) {
            this.game.particles.push(new Particle(
                this.game,
                this.x + (Math.random() - 0.5) * 20,
                this.y + (Math.random() - 0.5) * 15,
                'explosion'
            ));
        }
    }

    hit(damage) {
        this.hp -= damage;
        if (this.hp <= 0) this.destroy();
    }

    update(dt) {
        // AI: Drive towards player if close, but stop to shoot (shooting not impl yet)
        const dist = this.game.player.x - this.x;

        if (Math.abs(dist) < 600 && Math.abs(dist) > 100) {
            this.vx = (dist > 0 ? 1 : -1) * this.speed;
        } else {
            this.vx = 0;
        }

        this.x += this.vx * dt;

        if (this.vx !== 0) {
            this.wheelRotation += dt * 10;
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        if (this.vx < 0) ctx.scale(-1, 1); // Flip

        // Jeep Body (16-bit style)
        ctx.fillStyle = this.color;
        // Main Chassis
        ctx.fillRect(-20, -10, 40, 10);
        // Cabin
        ctx.fillStyle = '#6B8E23'; // Lighter Green
        ctx.fillRect(-10, -20, 20, 10);
        // Windshield
        ctx.fillStyle = '#87CEEB';
        ctx.fillRect(5, -18, 5, 6);

        // Wheels
        ctx.fillStyle = '#111';
        ctx.beginPath();
        ctx.arc(-12, 0, 6, 0, Math.PI * 2);
        ctx.arc(12, 0, 6, 0, Math.PI * 2);
        ctx.fill();

        // Rims
        ctx.strokeStyle = '#555';
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(-12, 0);
        ctx.lineTo(-12 + Math.cos(this.wheelRotation) * 6, Math.sin(this.wheelRotation) * 6);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(12, 0);
        ctx.lineTo(12 + Math.cos(this.wheelRotation) * 6, Math.sin(this.wheelRotation) * 6);
        ctx.stroke();

        ctx.restore();
    }
}
