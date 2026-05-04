// Player class for the main character
class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 30;
        this.height = 40;
        
        // Physics
        this.vx = 0;
        this.vy = 0;
        this.speed = 5;
        this.jumpPower = 12;
        this.gravity = 0.5;
        this.grounded = false;
        
        // Animation
        this.animationFrame = 0;
        this.animationSpeed = 0.2;
        this.facing = 1; // 1 for right, -1 for left
        this.jumping = false;
        this.walking = false;
        
        // Color
        this.color = '#4ECDC4';
        
        // Interaction
        this.interacting = false;
        this.interactionCooldown = 0;
    }
    
    update(deltaTime, keys) {
        // Handle input
        this.handleInput(keys);
        
        // Apply physics
        this.applyPhysics(deltaTime);
        
        // Update animation
        this.updateAnimation(deltaTime);
        
        // Update interaction cooldown
        if (this.interactionCooldown > 0) {
            this.interactionCooldown -= deltaTime;
        }
    }
    
    handleInput(keys) {
        // Horizontal movement
        this.walking = false;
        if (keys['ArrowLeft'] || keys['KeyA']) {
            this.vx = -this.speed;
            this.facing = -1;
            this.walking = true;
        } else if (keys['ArrowRight'] || keys['KeyD']) {
            this.vx = this.speed;
            this.facing = 1;
            this.walking = true;
        } else {
            this.vx *= 0.8; // Friction
        }
        
        // Jumping
        if ((keys['ArrowUp'] || keys['KeyW'] || keys['Space']) && this.grounded) {
            this.vy = -this.jumpPower;
            this.grounded = false;
            this.jumping = true;
        }
        
        // Action/Interaction
        if (keys['ArrowDown'] || keys['KeyS']) {
            this.interacting = true;
        } else {
            this.interacting = false;
        }
    }
    
    applyPhysics(deltaTime) {
        // Apply gravity
        this.vy += this.gravity;
        
        // Update position
        this.x += this.vx;
        this.y += this.vy;
        
        // Ground collision (simple ground level)
        const groundLevel = 550;
        if (this.y + this.height >= groundLevel) {
            this.y = groundLevel - this.height;
            this.vy = 0;
            this.grounded = true;
            this.jumping = false;
        }
        
        // Screen boundaries
        if (this.x < 0) this.x = 0;
        if (this.x + this.width > 800) this.x = 800 - this.width;
    }
    
    updateAnimation(deltaTime) {
        if (this.walking) {
            this.animationFrame += this.animationSpeed;
        } else {
            this.animationFrame = 0;
        }
        
        if (this.jumping) {
            this.animationFrame = 2; // Jump frame
        }
    }
    
    render(ctx) {
        ctx.save();
        
        // Flip sprite based on facing direction
        if (this.facing === -1) {
            ctx.translate(this.x + this.width, this.y);
            ctx.scale(-1, 1);
            ctx.translate(-this.width, 0);
        } else {
            ctx.translate(this.x, this.y);
        }
        
        // Draw player body
        this.drawBody(ctx);
        
        // Draw interaction effect
        if (this.interacting) {
            this.drawInteractionEffect(ctx);
        }
        
        ctx.restore();
    }
    
    drawBody(ctx) {
        // Body (simple rectangle for now, can be enhanced)
        ctx.fillStyle = this.color;
        ctx.fillRect(5, 10, 20, 25);
        
        // Head
        ctx.fillStyle = '#FFE66D';
        ctx.fillRect(8, 0, 14, 15);
        
        // Eyes
        ctx.fillStyle = '#333';
        const eyeOffset = this.facing === 1 ? 2 : 8;
        ctx.fillRect(eyeOffset, 3, 2, 2);
        ctx.fillRect(eyeOffset + 6, 3, 2, 2);
        
        // Blinking animation
        if (Math.random() < 0.05) {
            ctx.fillStyle = '#FFE66D';
            ctx.fillRect(eyeOffset, 3, 2, 2);
            ctx.fillRect(eyeOffset + 6, 3, 2, 2);
        }
        
        // Arms
        ctx.fillStyle = this.color;
        const armSwing = Math.sin(this.animationFrame) * 5;
        ctx.fillRect(0, 15, 5, 15); // Left arm
        ctx.fillRect(25, 15, 5, 15); // Right arm
        
        // Legs
        const legSwing = Math.sin(this.animationFrame) * 3;
        ctx.fillRect(8, 30, 6, 10); // Left leg
        ctx.fillRect(16, 30, 6, 10); // Right leg
        
        // Walking animation
        if (this.walking) {
            ctx.save();
            ctx.translate(0, 0);
            ctx.rotate(legSwing * 0.1);
            ctx.restore();
        }
        
        // Jump animation
        if (this.jumping) {
            ctx.save();
            ctx.translate(0, -5);
            ctx.scale(1.1, 0.9);
            ctx.restore();
        }
    }
    
    drawInteractionEffect(ctx) {
        // Draw interaction indicator
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(15, -10, 8, 0, Math.PI * 2);
        ctx.stroke();
        
        // Draw sparkles
        for (let i = 0; i < 3; i++) {
            const sparkleX = 15 + Math.cos(this.animationFrame + i * 2) * 12;
            const sparkleY = -10 + Math.sin(this.animationFrame + i * 2) * 12;
            ctx.fillStyle = '#FFD700';
            ctx.beginPath();
            ctx.arc(sparkleX, sparkleY, 2, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    collidesWith(other) {
        return this.x < other.x + other.width &&
               this.x + this.width > other.x &&
               this.y < other.y + other.height &&
               this.y + this.height > other.y;
    }
}