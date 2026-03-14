class Tank {
    constructor(game, x) {
        this.game = game;
        this.x = x;
        this.y = 530; // Ground level - height
        this.w = 40;
        this.h = 20;
        this.vx = 0;

        this.markedForDeletion = false;
        this.health = 3;

        this.turretAngle = 0;
        this.shootTimer = 0;
    }

    destroy() {
        this.markedForDeletion = true;
        // Explosion Particles
        for (let i = 0; i < 15; i++) {
            this.game.particles.push(new Particle(
                this.game,
                this.x + (Math.random() - 0.5) * 30,
                this.y + (Math.random() - 0.5) * 20,
                'explosion'
            ));
        }
        for (let i = 0; i < 8; i++) {
            this.game.particles.push(new Particle(
                this.game,
                this.x,
                this.y,
                'smoke'
            ));
        }
    }

    update(dt) {
        // Simple AI: Face player
        const distToPlayer = this.game.player.x - this.x;

        // Turret tracking
        // Calculate angle to player
        const dx = this.game.player.x - this.x;
        const dy = this.game.player.y - this.y;
        this.turretAngle = Math.atan2(dy, dx);

        // DEBUG: Simple patrol movement
        // Not implemented yet, just static turret for now
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);

        // 1. Treads / Tracks
        ctx.fillStyle = '#1a1a1a';
        ctx.beginPath();
        ctx.roundRect(-25, 10, 50, 10, 3);
        ctx.fill();

        // Wheels within tracks
        ctx.fillStyle = '#333';
        for (let i = -20; i <= 20; i += 10) {
            ctx.beginPath();
            ctx.arc(i, 15, 3, 0, Math.PI * 2);
            ctx.fill();
        }

        // 2. Hull (Camo Pattern)
        const hullGrad = ctx.createLinearGradient(-20, 0, 20, 0);
        hullGrad.addColorStop(0, '#556B2F'); // Olive
        hullGrad.addColorStop(0.5, '#4B5320'); // Darker Green
        hullGrad.addColorStop(1, '#8B4513'); // Dirt/Brown tinge
        ctx.fillStyle = hullGrad;

        ctx.beginPath();
        ctx.moveTo(-25, 0);
        ctx.lineTo(25, 0);
        ctx.lineTo(20, 12);
        ctx.lineTo(-20, 12);
        ctx.closePath();
        ctx.fill();

        // Armor Panels
        ctx.strokeStyle = 'rgba(0,0,0,0.4)';
        ctx.lineWidth = 1;
        ctx.strokeRect(-15, 2, 10, 6);
        ctx.strokeRect(5, 2, 10, 6);


        // 16-bit Desert Tank

        // Tracks
        ctx.fillStyle = '#222';
        ctx.fillRect(-30, -10, 60, 10);
        // Track details
        ctx.fillStyle = '#444';
        for (let i = -25; i < 25; i += 10) {
            ctx.fillRect(i, -8, 5, 6);
        }

        // Hull
        ctx.fillStyle = '#8B4513'; // Saddle Brown
        ctx.fillRect(-25, -20, 50, 12);
        // Camo splotch
        ctx.fillStyle = '#A0522D'; // Sienna
        ctx.fillRect(-15, -18, 20, 8);

        // Turret
        ctx.save();
        ctx.translate(0, -20);

        // Turret Body
        ctx.fillStyle = '#654321'; // Dark Brown
        ctx.fillRect(-15, -15, 30, 15);

        // Barrel
        ctx.fillStyle = '#111'; // Gun metal
        ctx.rotate(this.turretAngle); // Changed from this.angle to this.turretAngle
        ctx.fillRect(0, -4, 35, 8); // Cannon
        ctx.fillStyle = '#333';
        ctx.fillRect(30, -5, 6, 10); // Muzzle brake

        ctx.restore();

        ctx.restore();
    }
}
