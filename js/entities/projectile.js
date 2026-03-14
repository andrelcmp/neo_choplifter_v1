class Projectile {
    constructor(game, x, y, vx, vy, owner, type = 'bullet') {
        this.game = game;
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.owner = owner; // 'player' or 'enemy'
        this.type = type; // 'bullet' or 'missile'

        this.w = (type === 'missile') ? 12 : 6;
        this.h = (type === 'missile') ? 6 : 4;

        this.color = (owner === 'player') ? '#ffaa00' : '#ff5555';
        this.markedForDeletion = false;
        this.lifeTime = 2.0;

        // Missile specific
        if (this.type === 'missile') {
            this.lifeTime = 3.0; // Longer life
            this.target = null;
            this.findTarget();
        }
    }

    findTarget() {
        // Simple nearest enemy search
        let minDist = 1000;
        this.game.entities.forEach(ent => {
            // Assuming tanks/enemies have x,y
            const dx = ent.x - this.x;
            const dy = ent.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < minDist && dist > 0) { // dist > 0 to avoid self? well entities don't include player usually
                minDist = dist;
                this.target = ent;
            }
        });
    }

    update(dt) {
        this.lifeTime -= dt;
        if (this.lifeTime <= 0) this.markedForDeletion = true;

        if (this.type === 'missile' && this.target && !this.target.markedForDeletion) {
            // Strong Homing
            const dx = (this.target.x + this.target.w / 2) - this.x;
            const dy = (this.target.y + this.target.h / 2) - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist > 0) {
                const speed = 400; // Slightly slower than bullets
                const turnSpeed = 5.0;

                this.vx += (dx / dist * speed - this.vx) * turnSpeed * dt;
                this.vy += (dy / dist * speed - this.vy) * turnSpeed * dt;
            }

            // Smoke Trail
            if (Math.random() > 0.2) {
                this.game.particles.push(new Particle(this.game, this.x, this.y, 'smoke'));
            }
        } else if (this.type === 'missile') {
            this.vx *= 1.02; // Accelerate
            if (Math.random() > 0.5) this.game.particles.push(new Particle(this.game, this.x, this.y, 'smoke'));
        }

        this.x += this.vx * dt;
        this.y += this.vy * dt;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);

        if (this.type === 'missile') {
            const angle = Math.atan2(this.vy, this.vx);
            ctx.rotate(angle);

            // Pixelated Missile
            ctx.fillStyle = '#ddd';
            ctx.fillRect(-8, -2, 12, 4); // Body
            ctx.fillStyle = '#f00';
            ctx.fillRect(4, -2, 2, 4); // Warhead
            ctx.fillStyle = '#333';
            ctx.fillRect(-8, -4, 4, 8); // Fins

        } else {
            // Pixel Bullet
            ctx.fillStyle = this.color;
            ctx.fillRect(-2, -2, 4, 4);
        }

        ctx.restore();
    }
}
