class Renderer {
    constructor(game) {
        this.game = game;
        this.cameraX = 0;
    }

    draw(ctx, player, entities, particles, projectiles) {
        // Clear screen (Solid Sky Blue)
        ctx.fillStyle = '#6495ED'; // Cornflower Blue (SEGA Sky)
        ctx.fillRect(0, 0, this.game.width, this.game.height);

        // Update Camera (Smooth Follow)
        const targetCamX = player.x - this.game.width * 0.4; // Keep player roughly in center-left
        // Clamp camera
        const maxCamX = this.game.physics.worldWidth - this.game.width;

        this.cameraX += (targetCamX - this.cameraX) * 0.1;

        if (this.cameraX < 0) this.cameraX = 0;
        if (this.cameraX > maxCamX) this.cameraX = maxCamX;

        ctx.save();

        // --- Layer 2: Distant Mountains (Solid Color, No Anti-alias) ---
        this.drawMountains(ctx, this.cameraX * 0.1, '#4B0082', 150);

        // --- Layer 3: Midground Dunes (Solid Bands) ---
        this.drawHills(ctx, this.cameraX * 0.3, '#CD853F', 60);

        // --- Layer 4: Foreground ---
        ctx.translate(-Math.floor(this.cameraX), 0);

        // Ground (Detailed Desert Texture)
        const groundY = 550;

        // Base Sand
        ctx.fillStyle = '#E3C188'; // "Desert Strike" Light Sand
        ctx.fillRect(0, groundY, this.game.physics.worldWidth, 250);

        // Texturing (Camo/Dither Pattern)
        // We use a pattern of dark patches to simulate the isometric map texture look
        ctx.fillStyle = '#C19A6B'; // Darker Sand

        for (let x = 0; x < this.game.physics.worldWidth; x += 20) {
            for (let y = groundY; y < 800; y += 20) {
                // Procedural noise pattern
                if (Math.sin(x * 0.05 + y * 0.1) > 0.5) {
                    ctx.fillRect(x, y, 20, 20); // Big pixels
                }
            }
        }

        // Scattered darker rocks/details
        ctx.fillStyle = '#8B4513';
        for (let i = 0; i < this.game.physics.worldWidth; i += 100) {
            if (Math.random() > 0.5) {
                ctx.fillRect(i + Math.random() * 50, groundY + Math.random() * 200, 8, 8);
            }
        }

        // Horizon line (thick)
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(0, groundY, this.game.physics.worldWidth, 4);

        // Draw Player
        player.draw(ctx);

        // Draw Entities
        entities.forEach(ent => ent.draw(ctx));

        // Draw Projectiles
        if (projectiles) {
            projectiles.forEach(p => p.draw(ctx));
        }

        // Draw Particles (Additive blending for glow)
        ctx.globalCompositeOperation = 'lighter';
        particles.forEach(p => p.draw(ctx));
        ctx.globalCompositeOperation = 'source-over';

        ctx.restore();
    }

    drawMountains(ctx, scrollX, color, heightMod) {
        ctx.fillStyle = color;
        // Blocky mountains
        const width = 80;
        const startX = Math.floor(scrollX / width) - 2;
        const endX = startX + (this.game.width / width) + 4;

        for (let i = startX; i < endX; i++) {
            const h = Math.abs(Math.sin(i * 1.5)) * heightMod + 100;
            // Draw as a series of rectangles to look jagged/pixelated
            const x = i * width - scrollX;

            // Triangle approximation with rects
            for (let j = 0; j < width; j += 10) {
                const yOff = (j < width / 2) ? -j : -(width - j);
                const blockH = h + yOff * 2; // Simple peak
                ctx.fillRect(x + j, this.game.height - blockH, 12, blockH);
            }
        }
    }

    drawHills(ctx, scrollX, color, heightMod) {
        ctx.fillStyle = color;
        const width = 100;
        const startX = Math.floor(scrollX / width) - 2;
        const endX = startX + (this.game.width / width) + 4;

        for (let i = startX; i < endX; i++) {
            const x = i * width - scrollX;
            // Rounded hills using rects
            ctx.fillRect(x, this.game.height - 80, 102, 80);
            ctx.fillRect(x + 20, this.game.height - 100, 60, 20); // Top step
        }
    }
}
