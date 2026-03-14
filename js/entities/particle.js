class Particle {
    constructor(game, x, y, type) {
        this.game = game;
        this.x = x;
        this.y = y;
        this.type = type; // 'explosion', 'smoke', 'debris'
        this.markedForDeletion = false;

        // Random velocity
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 100 + 50;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;

        this.life = 1.0;
        this.maxLife = 1.0;
        this.size = Math.random() * 10 + 5;
        this.color = '#fff';

        if (type === 'explosion') {
            this.life = 0.5 + Math.random() * 0.3;
            this.maxLife = this.life;
            this.size = Math.random() * 20 + 10;
        } else if (type === 'smoke') {
            this.life = 1.0 + Math.random() * 0.5;
            this.maxLife = this.life;
            this.vy = -30; // Float up
            this.vx *= 0.5;
        }
    }

    update(dt) {
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        this.life -= dt;

        if (this.life <= 0) this.markedForDeletion = true;

        // Simulation of retro pixel 'expanding'
        if (this.type === 'explosion') {
            this.size += dt * 30;
        } else if (this.type === 'smoke') {
            this.size += dt * 10;
            this.vy -= dt * 10; // Accelerate up
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);

        const lifeRatio = this.life / this.maxLife;

        if (this.type === 'explosion') {
            // Retro palette cycle
            if (lifeRatio > 0.8) ctx.fillStyle = '#fff';       // White
            else if (lifeRatio > 0.6) ctx.fillStyle = '#ffff00'; // Yellow
            else if (lifeRatio > 0.4) ctx.fillStyle = '#ff8800'; // Orange
            else if (lifeRatio > 0.2) ctx.fillStyle = '#ff0000'; // Red
            else ctx.fillStyle = '#555';                         // Smoke gray

            // Draw pixelated circle (square)
            ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);

            // Add a smaller inner core
            ctx.fillStyle = '#fff';
            if (lifeRatio > 0.5) {
                ctx.fillRect(-this.size / 4, -this.size / 4, this.size / 2, this.size / 2);
            }
        } else if (this.type === 'smoke') {
            const alpha = lifeRatio;
            ctx.fillStyle = `rgba(100, 100, 100, ${alpha})`;
            ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
        } else if (this.type === 'debris') {
            ctx.fillStyle = '#888';
            ctx.rotate(this.life * 10);
            ctx.fillRect(-3, -3, 6, 6);
        }

        ctx.restore();
    }
}
