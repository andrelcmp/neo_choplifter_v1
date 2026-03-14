// Imports removed for vanilla script compatibility

class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d', { alpha: false }); // Optimize for speed
        this.width = canvas.width;
        this.height = canvas.height;

        this.lastTime = 0;
        this.isRunning = false;

        this.keys = {
            ArrowUp: false,
            ArrowDown: false,
            ArrowLeft: false,
            ArrowRight: false,
            z: false, // Shoot
            x: false  // Turn (if manual) or Special
        };

        this.inputHandler();

        this.physics = new Physics(this);
        this.renderer = new Renderer(this);
        this.audio = new AudioSystem();

        this.score = 0;
        this.lives = 3;

        // Entities
        this.player = new Helicopter(this, 100, 400);
        this.entities = [];
        this.projectiles = [];
        this.particles = [];

        // Spawn some test enemies
        this.spawnEnemies();
    }

    spawnEnemies() {
        // Heavy Armor (Tanks)
        this.entities.push(new Tank(this, 1200));
        this.entities.push(new Tank(this, 2500));
        this.entities.push(new Tank(this, 3500));

        // Fast Units (Jeeps)
        this.entities.push(new Jeep(this, 600));
        this.entities.push(new Jeep(this, 1800));
        this.entities.push(new Jeep(this, 3200));

        // Infrastructure
        this.entities.push(new Building(this, 1500, 'base'));
        this.entities.push(new Building(this, 3000, 'hq'));
        this.entities.push(new Building(this, 500, 'tent'));
        this.entities.push(new Building(this, 2200, 'tent'));
        this.entities.push(new Building(this, 2300, 'tent')); // Camp
    }

    inputHandler() {
        window.addEventListener('keydown', e => {
            if (this.keys.hasOwnProperty(e.key)) this.keys[e.key] = true;
        });
        window.addEventListener('keyup', e => {
            if (this.keys.hasOwnProperty(e.key)) this.keys[e.key] = false;
        });
    }

    start() {
        if (this.isRunning) return;
        this.audio.startMusic();
        this.isRunning = true;
        this.lastTime = performance.now();
        requestAnimationFrame(this.loop.bind(this));
    }

    stop() {
        this.isRunning = false;
    }

    reset() {
        this.score = 0;
        this.lives = 3;
        this.player.reset(100, 400);
        this.entities = [];
        this.projectiles = [];
        this.particles = [];
        this.spawnEnemies();
        this.updateUI();
    }

    updateUI() {
        document.getElementById('score-val').textContent = this.score;
        document.getElementById('lives-val').textContent = this.lives;
    }

    loop(timestamp) {
        if (!this.isRunning) return;

        const dt = (timestamp - this.lastTime) / 1000; // Delta time in seconds
        this.lastTime = timestamp;

        this.update(dt);
        this.draw();

        requestAnimationFrame(this.loop.bind(this));
    }

    update(dt) {
        this.physics.update(dt);
        this.player.update(dt, this.keys);

        // Update projectiles
        this.projectiles.forEach(p => p.update(dt));
        this.projectiles = this.projectiles.filter(p => !p.markedForDeletion);

        // Check collisions for projectiles
        this.physics.checkProjectileCollisions(this.projectiles, this.entities);

        // Update other entities
        this.entities.forEach(ent => ent.update(dt));
        this.entities = this.entities.filter(ent => !ent.markedForDeletion);

        // Update particles
        this.particles.forEach(p => p.update(dt));
        this.particles = this.particles.filter(p => !p.markedForDeletion);
    }

    draw() {
        this.renderer.draw(this.ctx, this.player, this.entities, this.particles, this.projectiles);
    }
}
