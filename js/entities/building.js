class Building {
    constructor(game, x, type) {
        this.game = game;
        this.x = x;
        this.y = 550; // Ground level
        this.type = type; // 'base', 'hq'

        this.w = (type === 'hq') ? 120 : 80;
        this.h = (type === 'hq') ? 80 : 50;

        // Adjust Y to sit on ground
        this.y -= this.h;

        this.hp = (type === 'hq') ? 20 : 10;
        this.markedForDeletion = false;
        this.flashTimer = 0;
    }

    update(dt) {
        if (this.flashTimer > 0) this.flashTimer -= dt;
    }

    hit(damage) {
        this.hp -= damage;
        this.flashTimer = 0.1;
        if (this.hp <= 0) {
            this.destroy();
        }
    }

    destroy() {
        this.markedForDeletion = true;

        // Big Explosion
        for (let i = 0; i < 20; i++) {
            this.game.particles.push(new Particle(
                this.game,
                this.x + Math.random() * this.w,
                this.y + Math.random() * this.h,
                'explosion'
            ));
        }
        for (let i = 0; i < 10; i++) {
            this.game.particles.push(new Particle(
                this.game,
                this.x + Math.random() * this.w,
                this.y + Math.random() * this.h,
                'debris'
            ));
        }

        // Rumble sound
        // this.game.audio.playExplosion();
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);

        if (this.flashTimer > 0) {
            ctx.fillStyle = '#fff';
            ctx.fillRect(0, 0, this.w, this.h);
            ctx.restore();
            return;
        }

        // 16-bit Style Building

        if (this.type === 'base') {
            // Simple Bunker
            ctx.fillStyle = '#556655'; // Mossy concrete
            ctx.fillRect(0, 0, this.w, this.h);

            // Stripes / Detail
            ctx.fillStyle = '#334433';
            ctx.fillRect(5, 5, this.w - 10, 5);
            ctx.fillRect(5, 20, this.w - 10, 5);

            // Door
            ctx.fillStyle = '#222';
            ctx.fillRect(this.w / 2 - 10, this.h - 20, 20, 20);
        } else if (this.type === 'hq') {
            // Complex HQ with Radar

            // Main Block
            ctx.fillStyle = '#708090'; // Slate Gray
            ctx.fillRect(0, 0, this.w, this.h);

            // Texture/Pattern
            ctx.fillStyle = '#2F4F4F';
            ctx.fillRect(0, this.h - 10, this.w, 10); // Foundation

            // Windows (Pixel grid)
            ctx.fillStyle = '#4682B4'; // Steel Blue
            for (let i = 10; i < this.w - 10; i += 20) {
                for (let j = 10; j < this.h - 20; j += 15) {
                    ctx.fillRect(i, j, 10, 8);
                }
            }

            // Roof Structure
            ctx.fillStyle = '#555';
            ctx.fillRect(10, -10, this.w - 20, 10);

            // Radar Dish (Rotating logic would be cool, static for now)
            ctx.fillStyle = '#D3D3D3';
            ctx.beginPath();
            ctx.moveTo(this.w / 2, -10);
            ctx.lineTo(this.w / 2 - 15, -30);
            ctx.lineTo(this.w / 2 + 15, -30);
            ctx.fill();

            // Entrance
            ctx.fillStyle = '#111';
            ctx.fillRect(this.w / 2 - 15, this.h - 25, 30, 25);

        } else if (this.type === 'tent') {
            // Military Tent
            ctx.fillStyle = '#D2B48C'; // Tan

            ctx.beginPath();
            ctx.moveTo(0, this.h);
            ctx.lineTo(this.w / 2, 0);
            ctx.lineTo(this.w, this.h);
            ctx.fill();

            // Stripes/Folds
            ctx.strokeStyle = '#8B4513';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(this.w / 4, this.h / 2);
            ctx.lineTo(this.w / 4 + 5, this.h);
            ctx.moveTo(this.w * 0.75, this.h / 2);
            ctx.lineTo(this.w * 0.75 - 5, this.h);
            ctx.stroke();

            // Door
            ctx.fillStyle = '#222';
            ctx.beginPath();
            ctx.moveTo(this.w / 2, this.h / 2);
            ctx.lineTo(this.w / 2 - 8, this.h);
            ctx.lineTo(this.w / 2 + 8, this.h);
            ctx.fill();
        }

        ctx.restore();
    }
}
