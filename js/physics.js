class Physics {
    constructor(game) {
        this.game = game;
        this.gravity = 500; // Pixels per second squared
        this.worldWidth = 4000; // Long level
        this.worldHeight = 800; // Tall ceiling
    }

    update(dt) {
        // Broad phase collision detection could go here

        // World bounds for player
        if (this.game.player.x < 0) {
            this.game.player.x = 0;
            this.game.player.vx = 0;
        }
        if (this.game.player.x > this.worldWidth) {
            this.game.player.x = this.worldWidth;
            this.game.player.vx = 0;
        }

        // Ground collision (simple floor for now)
        const groundY = 550;
        if (this.game.player.y > groundY - 20) { // 20 is approx half height
            this.game.player.y = groundY - 20;
            this.game.player.vy = 0;
            this.game.player.isGrounded = true;
        } else {
            this.game.player.isGrounded = false;
        }
    }

    checkCollision(rect1, rect2) {
        return (rect1.x < rect2.x + rect2.w &&
            rect1.x + rect1.w > rect2.x &&
            rect1.y < rect2.y + rect2.h &&
            rect1.y + rect1.h > rect2.y);
    }

    checkProjectileCollisions(projectiles, entities) {
        for (let i = 0; i < projectiles.length; i++) {
            const p = projectiles[i];

            for (let j = 0; j < entities.length; j++) {
                const ent = entities[j];

                // Simple AABB
                if (
                    p.x < ent.x + ent.w &&
                    p.x + p.w > ent.x &&
                    p.y < ent.y + ent.h &&
                    p.y + p.h > ent.y
                ) {
                    if (p.owner === 'player') { // Player hitting enemy
                        if (ent.hit) {
                            ent.hit(10); // Standard damage
                            p.markedForDeletion = true;
                            // Spawn hit particle
                            this.game.particles.push(new Particle(this.game, p.x, p.y, 'debris'));
                        }
                    }
                }
            }
        }
    }
}
