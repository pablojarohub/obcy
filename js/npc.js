// NPC class for alien creatures
class NPC {
    constructor(x, y, building) {
        this.x = x;
        this.y = y;
        this.width = 25;
        this.height = 35;
        
        // Physics
        this.vx = 1 + Math.random() * 2; // Random speed
        this.vy = 0;
        this.gravity = 0.5;
        this.grounded = false;
        
        // Animation
        this.animationFrame = 0;
        this.animationSpeed = 0.15;
        this.facing = 1; // 1 for right, -1 for left
        this.walking = true;
        this.jumping = false;
        this.blinking = false;
        this.blinkTimer = 0;
        
        // AI behavior
        this.building = building;
        this.targetDoor = null;
        this.checkingDoor = false;
        this.doorCheckTimer = 0;
        this.enteringBuilding = false;
        this.buildingEntryTimer = 0;
        
        // Alien appearance
        this.bodyColor = `hsl(${Math.random() * 60 + 280}, 70%, 60%)`; // Purple to blue range
        this.headColor = '#FFE66D';
        this.eyeColor = '#FF6B6B';
        
        // Size variations
        this.headSize = 1 + Math.random() * 0.3;
        this.eyeSize = 1 + Math.random() * 0.2;
        
        // Movement patterns
        this.wobble = 0;
        this.wobbleSpeed = 0.1 + Math.random() * 0.1;
    }
    
    update(deltaTime, keys) {
        if (this.enteringBuilding) {
            this.updateBuildingEntry(deltaTime);
            return;
        }
        
        // AI behavior
        this.updateAI(deltaTime);
        
        // Apply physics
        this.applyPhysics(deltaTime);
        
        // Update animation
        this.updateAnimation(deltaTime);
        
        // Update wobble
        this.wobble += this.wobbleSpeed;
    }
    
    updateAI(deltaTime) {
        // Find nearest door
        if (!this.targetDoor && !this.checkingDoor) {
            this.findNearestDoor();
        }
        
        // Move towards door
        if (this.targetDoor && !this.checkingDoor) {
            const doorCenter = this.targetDoor.x + this.targetDoor.width / 2;
            if (Math.abs(this.x - doorCenter) > 5) {
                this.facing = this.x < doorCenter ? 1 : -1;
                this.vx = this.facing * (1 + Math.random() * 2);
            } else {
                this.vx = 0;
                this.checkingDoor = true;
                this.doorCheckTimer = 0;
            }
        }
        
        // Check door
        if (this.checkingDoor) {
            this.doorCheckTimer += deltaTime;
            if (this.doorCheckTimer > 1000) { // Check for 1 second
                this.checkingDoor = false;
                this.targetDoor = null;
            }
        }
    }
    
    findNearestDoor() {
        // Simple door finding - find any door
        if (game && game.doors.length > 0) {
            this.targetDoor = game.doors[Math.floor(Math.random() * game.doors.length)];
        }
    }
    
    checkDoor(door) {
        if (this.checkingDoor) return false;
        
        const distance = Math.abs(this.x - (door.x + door.width / 2));
        return distance < 30 && Math.abs(this.y - door.y) < 50;
    }
    
    enterBuilding(door) {
        this.enteringBuilding = true;
        this.buildingEntryTimer = 0;
        door.isOpen = true;
    }
    
    updateBuildingEntry(deltaTime) {
        this.buildingEntryTimer += deltaTime;
        
        // Shrink and fade effect
        const progress = this.buildingEntryTimer / 1000; // 1 second animation
        this.width = 25 * (1 - progress);
        this.height = 35 * (1 - progress);
        
        // Move towards door center
        if (this.targetDoor) {
            const targetX = this.targetDoor.x + this.targetDoor.width / 2;
            const targetY = this.targetDoor.y + this.targetDoor.height / 2;
            this.x += (targetX - this.x) * 0.1;
            this.y += (targetY - this.y) * 0.1;
        }
        
        // Complete entry animation
        if (this.buildingEntryTimer > 1000) {
            this.width = 0;
            this.height = 0;
        }
    }
    
    applyPhysics(deltaTime) {
        // Apply gravity
        this.vy += this.gravity;
        
        // Update position
        this.x += this.vx;
        this.y += this.vy;
        
        // Ground collision (walk on building top)
        const buildingTop = this.building.y - this.height;
        if (this.y + this.height >= buildingTop) {
            this.y = buildingTop;
            this.vy = 0;
            this.grounded = true;
            this.jumping = false;
        }
        
        // Screen boundaries
        if (this.x < -50) this.x = -50;
        if (this.x > 850) this.x = 850;
    }
    
    updateAnimation(deltaTime) {
        if (this.walking && !this.enteringBuilding) {
            this.animationFrame += this.animationSpeed;
        }
        
        // Blinking
        this.blinkTimer += deltaTime;
        if (this.blinkTimer > 2000 + Math.random() * 3000) { // Blink every 2-5 seconds
            this.blinking = true;
            this.blinkTimer = 0;
        }
        
        if (this.blinking && this.blinkTimer > 150) {
            this.blinking = false;
        }
    }
    
    render(ctx) {
        if (this.width <= 0 || this.height <= 0) return;
        
        ctx.save();
        
        // Flip sprite based on facing direction
        if (this.facing === -1) {
            ctx.translate(this.x + this.width, this.y);
            ctx.scale(-1, 1);
            ctx.translate(-this.width, 0);
        } else {
            ctx.translate(this.x, this.y);
        }
        
        // Apply wobble effect
        if (!this.enteringBuilding) {
            ctx.translate(0, Math.sin(this.wobble) * 2);
        }
        
        // Draw alien body
        this.drawBody(ctx);
        
        // Draw door checking animation
        if (this.checkingDoor) {
            this.drawDoorChecking(ctx);
        }
        
        ctx.restore();
    }
    
    drawBody(ctx) {
        // Body
        ctx.fillStyle = this.bodyColor;
        ctx.fillRect(5, 10, 15, 20);
        
        // Head (large and round)
        ctx.fillStyle = this.headColor;
        const headSize = 12 * this.headSize;
        ctx.beginPath();
        ctx.arc(12.5, 8, headSize, 0, Math.PI * 2);
        ctx.fill();
        
        // Eyes (very large and expressive)
        if (!this.blinking) {
            ctx.fillStyle = this.eyeColor;
            const eyeSize = 3 * this.eyeSize;
            ctx.beginPath();
            ctx.arc(8, 6, eyeSize, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(17, 6, eyeSize, 0, Math.PI * 2);
            ctx.fill();
            
            // Eye highlights
            ctx.fillStyle = 'white';
            ctx.beginPath();
            ctx.arc(9, 5, 1, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(18, 5, 1, 0, Math.PI * 2);
            ctx.fill();
        } else {
            // Closed eyes (blinking)
            ctx.strokeStyle = this.eyeColor;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(6, 6);
            ctx.lineTo(10, 6);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(15, 6);
            ctx.lineTo(19, 6);
            ctx.stroke();
        }
        
        // Arms (long and wobbly)
        ctx.fillStyle = this.bodyColor;
        const armSwing = Math.sin(this.animationFrame) * 10;
        ctx.fillRect(0, 12, 4, 12); // Left arm
        ctx.fillRect(21, 12, 4, 12); // Right arm
        
        // Legs (long and wobbly)
        const legSwing = Math.sin(this.animationFrame) * 5;
        ctx.fillRect(6, 25, 3, 8); // Left leg
        ctx.fillRect(16, 25, 3, 8); // Right leg
        
        // Antennae
        ctx.strokeStyle = this.bodyColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(8, 2);
        ctx.lineTo(8, -2);
        ctx.moveTo(17, 2);
        ctx.lineTo(17, -2);
        ctx.stroke();
        
        // Antennae tips
        ctx.fillStyle = '#FF6B6B';
        ctx.beginPath();
        ctx.arc(8, -2, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(17, -2, 2, 0, Math.PI * 2);
        ctx.fill();
    }
    
    drawDoorChecking(ctx) {
        // Draw door checking animation
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(12.5, -5, 8, 0, Math.PI * 2);
        ctx.stroke();
        
        // Draw question marks
        ctx.fillStyle = '#FFD700';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('?', 12.5, -2);
    }
}