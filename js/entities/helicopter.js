// Imports removed for vanilla script compatibility
class Helicopter {
    constructor(game, x, y) {
        this.game = game;
        this.x = x;
        this.y = y;
        this.w = 60;
        this.h = 30;

        this.vx = 0;
        this.vy = 0;
        this.ax = 0;
        this.ay = 0;

        this.friction = 0.92; // Slightly more drag for tighter control
        this.acceleration = 45; // Enhanced speed
        this.lift = 80;         // Snappy lift
        this.gravity = 40; // Counter-balance

        this.facing = 1; // 1 = Right, -1 = Left
        this.tilt = 0;   // Visual tilt angle (radians)

        this.isGrounded = false;

        // Rotor animation
        this.rotorAngle = 0;

        // Weapon Timers
        this.lastShotTime = 0;
        this.fireRate = 0.12;

        this.lastMissileTime = 0;
        this.missileRate = 1.0; // Slower fire for missiles
    }

    reset(x, y) {
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
    }

    update(dt, keys) {
        // --- Physics Input (High Performance) ---

        // Check ground proximity for Rotor Audio
        const groundY = 550;
        const alt = groundY - this.y;
        let rotorSpeed = 1.0;
        if (alt < 50) rotorSpeed = 0.3 + (alt / 50) * 0.7; // Slow down near ground
        this.game.audio.updateRotor(rotorSpeed);

        // Horizontal
        if (keys.ArrowLeft) {
            this.vx -= this.acceleration * dt * 25; // Much faster response
            this.facing = -1;
        }
        if (keys.ArrowRight) {
            this.vx += this.acceleration * dt * 25;
            this.facing = 1;
        }

        // Vertical 
        if (keys.ArrowUp) {
            this.vy -= this.acceleration * dt * 15;
        } else if (keys.ArrowDown) {
            this.vy += this.acceleration * dt * 15;
        } else {
            // Hover stability
            this.vy *= 0.92;
        }

        // Damping
        this.vx *= this.friction;

        // Cap Speed (Higher limits)
        const maxH = 500;
        const maxV = 400;
        if (this.vx > maxH) this.vx = maxH;
        if (this.vx < -maxH) this.vx = -maxH;
        if (this.vy > maxV) this.vy = maxV;
        if (this.vy < -maxV) this.vy = -maxV;

        // Position update
        this.x += this.vx * dt;
        this.y += this.vy * dt;

        // Ground collision/clamp
        if (this.y > 520) { // Near ground
            this.y = 520;
            this.vy = 0;
            // Maybe tilt flattens?
            this.tilt *= 0.9;
        }

        // --- Visuals Update ---
        const targetTilt = (this.vx / 800) * 0.5;
        this.tilt += (targetTilt - this.tilt) * 0.15; // Snappier tilt

        this.rotorAngle += dt * 40 * rotorSpeed; // Visual match audio

        // --- Weapons ---
        if (keys.z) {
            this.shoot();
        }
        if (keys.x) {
            this.shootMissile();
        }
    }

    shoot() {
        const now = performance.now() / 1000;
        if (now - this.lastShotTime >= this.fireRate) {
            this.lastShotTime = now;

            const offsetWidth = 25 * this.facing;
            const bulletSpeed = 900 * this.facing;

            this.game.projectiles.push(new Projectile(
                this.game,
                this.x + offsetWidth,
                this.y + 15,
                bulletSpeed + this.vx * 0.2,
                (Math.random() - 0.5) * 15,
                'player',
                'bullet'
            ));

            this.game.audio.playShoot();
        }
    }

    shootMissile() {
        const now = performance.now() / 1000;
        if (now - this.lastMissileTime >= this.missileRate) {
            this.lastMissileTime = now;

            const offsetWidth = 10 * this.facing;

            // Drop then accelerate
            this.game.projectiles.push(new Projectile(
                this.game,
                this.x + offsetWidth,
                this.y + 20,
                this.vx,
                100, // Drop down initially
                'player',
                'missile'
            ));

            this.game.audio.playMissile();
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.tilt);
        ctx.scale(this.facing, 1);

        // --- SPRITE RENDERING ---
        if (this.game.spriteImage && this.game.spriteImage.complete && this.game.spriteImage.width > 0) {
            // Drawn from assets/sprites.png
            const w = 150;
            const h = 80;

            try {
                // Draw whole sprite centered
                ctx.drawImage(this.game.spriteImage,
                    -w / 2, -h / 2, w, h
                );
            } catch (e) {
                // Fallback (Green Box)
                ctx.fillStyle = '#4b5320';
                ctx.fillRect(-40, -20, 80, 40);
            }

            // Procedural Rotors (Overlay on sprite)
            // Main Rotor
            ctx.save();
            ctx.translate(0, -20);
            ctx.rotate(this.rotorAngle);
            ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            ctx.fillRect(-70, -4, 140, 8); // Blur blade 1
            ctx.fillRect(-4, -70, 8, 140); // Blur blade 2
            ctx.restore();

            // Tail Rotor
            ctx.save();
            ctx.translate(-60, -5);
            ctx.rotate(this.rotorAngle * 2);
            ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            ctx.fillRect(-2, -15, 4, 30);
            ctx.fillRect(-15, -2, 30, 4);
            ctx.restore();

        } else {
            // Fallback: Procedural Drawing (Green Apache)
            // 1. Tail
            ctx.fillStyle = '#4b5320';
            ctx.beginPath();
            ctx.moveTo(-10, 0);
            ctx.lineTo(-65, -5);
            ctx.lineTo(-65, 5);
            ctx.lineTo(-10, 10);
            ctx.fill();

            // Tail Fin
            ctx.beginPath();
            ctx.moveTo(-60, -5);
            ctx.lineTo(-70, -20);
            ctx.lineTo(-50, -5);
            ctx.fill();

            // 2. Body
            ctx.fillStyle = '#556B2F';
            ctx.fillRect(-20, -10, 50, 20);

            // Engines
            ctx.fillStyle = '#3d4c3d';
            ctx.fillRect(-15, -12, 30, 8);

            // 3. Cockpit
            ctx.fillStyle = '#87ceeb';
            ctx.beginPath();
            ctx.moveTo(30, -10);
            ctx.lineTo(45, 0);
            ctx.lineTo(30, 10);
            ctx.lineTo(20, -10);
            ctx.fill();

            // 4. Weapons
            ctx.fillStyle = '#222';
            ctx.fillRect(-5, 12, 10, 5);

            // 5. Main Rotor
            ctx.save();
            ctx.translate(0, -15);
            ctx.rotate(this.rotorAngle);
            ctx.fillStyle = 'rgba(20,20,20,0.8)';
            ctx.fillRect(-60, -2, 120, 4);
            ctx.fillRect(-2, -60, 4, 120);
            ctx.restore();
        }

        ctx.restore();
    }
}
