// Special effects system for the game
// Handles visual effects, particles, and special animations

class Effect {
    constructor(x, y, duration = 1000) {
        this.x = x;
        this.y = y;
        this.duration = duration;
        this.elapsed = 0;
        this.active = true;
        this.scale = 1;
        this.alpha = 1;
        this.rotation = 0;
    }
    
    update(deltaTime) {
        this.elapsed += deltaTime;
        this.progress = Math.min(this.elapsed / this.duration, 1);
        
        // Update effect properties based on progress
        this.updateEffect();
        
        // Check if effect is complete
        if (this.elapsed >= this.duration) {
            this.active = false;
        }
    }
    
    updateEffect() {
        // Override in subclasses
    }
    
    render(ctx) {
        // Override in subclasses
    }
    
    isComplete() {
        return !this.active;
    }
}

// Entry effect when alien enters building
class EntryEffect extends Effect {
    constructor(x, y) {
        super(x, y, 1500);
        this.particles = [];
        this.createParticles();
    }
    
    createParticles() {
        for (let i = 0; i < 15; i++) {
            this.particles.push({
                x: this.x + (Math.random() - 0.5) * 40,
                y: this.y + (Math.random() - 0.5) * 40,
                vx: (Math.random() - 0.5) * 8,
                vy: (Math.random() - 0.5) * 8,
                size: Math.random() * 6 + 2,
                color: `hsl(${Math.random() * 60 + 30}, 70%, 60%)`,
                life: 1
            });
        }
    }
    
    updateEffect() {
        this.scale = 1 + Math.sin(this.progress * Math.PI) * 0.5;
        this.alpha = 1 - this.progress;
        
        // Update particles
        this.particles.forEach(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.vy += 0.2; // Gravity
            particle.life -= 0.02;
            particle.size *= 0.98;
        });
        
        // Remove dead particles
        this.particles = this.particles.filter(p => p.life > 0);
    }
    
    render(ctx) {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.translate(this.x, this.y);
        ctx.scale(this.scale, this.scale);
        
        // Draw main effect
        this.drawMainEffect(ctx);
        
        // Draw particles
        this.particles.forEach(particle => {
            ctx.save();
            ctx.globalAlpha = particle.life;
            ctx.fillStyle = particle.color;
            ctx.beginPath();
            ctx.arc(particle.x - this.x, particle.y - this.y, particle.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });
        
        ctx.restore();
    }
    
    drawMainEffect(ctx) {
        // Draw star burst effect
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 3;
        
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const length = 30 * (1 - this.progress);
            
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(angle) * length, Math.sin(angle) * length);
            ctx.stroke();
        }
        
        // Draw center circle
        ctx.fillStyle = '#FF6B6B';
        ctx.beginPath();
        ctx.arc(0, 0, 15 * (1 - this.progress), 0, Math.PI * 2);
        ctx.fill();
        
        // Draw text
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('POOF!', 0, -40);
    }
}

// Bounce effect when player hits alien
class BounceEffect extends Effect {
    constructor(x, y) {
        super(x, y, 800);
        this.bounceHeight = 0;
        this.bounceDirection = 1;
    }
    
    updateEffect() {
        this.bounceHeight = Math.sin(this.progress * Math.PI * 2) * 30;
        this.scale = 1 + Math.sin(this.progress * Math.PI) * 0.3;
        this.alpha = 1 - this.progress;
        this.rotation = Math.sin(this.progress * Math.PI * 4) * 0.5;
    }
    
    render(ctx) {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.translate(this.x, this.y + this.bounceHeight);
        ctx.scale(this.scale, this.scale);
        ctx.rotate(this.rotation);
        
        // Draw bounce effect
        this.drawBounceEffect(ctx);
        
        ctx.restore();
    }
    
    drawBounceEffect(ctx) {
        // Draw star shape
        ctx.fillStyle = '#4ECDC4';
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
            const angle = (i / 5) * Math.PI * 2 - Math.PI / 2;
            const x = Math.cos(angle) * 20;
            const y = Math.sin(angle) * 20;
            
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
            
            const innerAngle = angle + Math.PI / 5;
            const innerX = Math.cos(innerAngle) * 10;
            const innerY = Math.sin(innerAngle) * 10;
            ctx.lineTo(innerX, innerY);
        }
        ctx.closePath();
        ctx.fill();
        
        // Draw outline
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // Draw text
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('BOING!', 0, -30);
    }
}

// Celebration effect for scoring
class CelebrationEffect extends Effect {
    constructor(x, y) {
        super(x, y, 2000);
        this.particles = [];
        this.createParticles();
    }
    
    createParticles() {
        for (let i = 0; i < 20; i++) {
            this.particles.push({
                x: this.x + (Math.random() - 0.5) * 60,
                y: this.y + (Math.random() - 0.5) * 60,
                vx: (Math.random() - 0.5) * 10,
                vy: (Math.random() - 0.5) * 10,
                size: Math.random() * 8 + 3,
                color: `hsl(${Math.random() * 360}, 70%, 60%)`,
                life: 1,
                type: Math.random() < 0.5 ? 'star' : 'circle'
            });
        }
    }
    
    updateEffect() {
        this.scale = 1 + Math.sin(this.progress * Math.PI * 2) * 0.2;
        this.alpha = 1 - this.progress * 0.5;
        
        // Update particles
        this.particles.forEach(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.vy -= 0.1; // Upward force
            particle.life -= 0.015;
            particle.size *= 0.99;
        });
        
        // Remove dead particles
        this.particles = this.particles.filter(p => p.life > 0);
    }
    
    render(ctx) {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.translate(this.x, this.y);
        ctx.scale(this.scale, this.scale);
        
        // Draw celebration text
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('AMAZING!', 0, -50);
        
        // Draw particles
        this.particles.forEach(particle => {
            ctx.save();
            ctx.globalAlpha = particle.life;
            ctx.fillStyle = particle.color;
            
            if (particle.type === 'star') {
                this.drawStar(ctx, particle.x - this.x, particle.y - this.y, 5, particle.size, particle.size * 0.5);
            } else {
                ctx.beginPath();
                ctx.arc(particle.x - this.x, particle.y - this.y, particle.size, 0, Math.PI * 2);
                ctx.fill();
            }
            
            ctx.restore();
        });
        
        ctx.restore();
    }
    
    drawStar(ctx, cx, cy, spikes, outerRadius, innerRadius) {
        let rot = Math.PI / 2 * 3;
        let x = cx;
        let y = cy;
        const step = Math.PI / spikes;
        
        ctx.beginPath();
        ctx.moveTo(cx, cy - outerRadius);
        
        for (let i = 0; i < spikes; i++) {
            x = cx + Math.cos(rot) * outerRadius;
            y = cy + Math.sin(rot) * outerRadius;
            ctx.lineTo(x, y);
            rot += step;
            
            x = cx + Math.cos(rot) * innerRadius;
            y = cy + Math.sin(rot) * innerRadius;
            ctx.lineTo(x, y);
            rot += step;
        }
        
        ctx.lineTo(cx, cy - outerRadius);
        ctx.closePath();
        ctx.fill();
    }
}

// Screen shake effect
class ScreenShakeEffect extends Effect {
    constructor(intensity = 10, duration = 500) {
        super(0, 0, duration);
        this.intensity = intensity;
        this.shakeX = 0;
        this.shakeY = 0;
    }
    
    updateEffect() {
        const shakeAmount = this.intensity * (1 - this.progress);
        this.shakeX = (Math.random() - 0.5) * shakeAmount;
        this.shakeY = (Math.random() - 0.5) * shakeAmount;
        this.alpha = 1 - this.progress;
    }
    
    render(ctx) {
        // Screen shake is applied to the entire canvas
        // This is handled in the main game loop
    }
    
    applyTransform(ctx) {
        ctx.save();
        ctx.translate(this.shakeX, this.shakeY);
        return ctx;
    }
    
    restoreTransform(ctx) {
        ctx.restore();
    }
}

// Particle system
class Particle {
    constructor(x, y, type = 'spark') {
        this.x = x;
        this.y = y;
        this.type = type;
        this.life = 1;
        this.maxLife = 1;
        this.velocity = {
            x: (Math.random() - 0.5) * 6,
            y: (Math.random() - 0.5) * 6
        };
        this.size = Math.random() * 4 + 2;
        this.color = this.getParticleColor();
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.3;
    }
    
    getParticleColor() {
        switch (this.type) {
            case 'spark':
                return '#FFD700';
            case 'star':
                return '#FF6B6B';
            case 'cloud':
                return '#87CEEB';
            case 'magic':
                return '#9B59B6';
            case 'alien':
                return '#4ECDC4';
            default:
                return '#FFFFFF';
        }
    }
    
    update(deltaTime) {
        this.x += this.velocity.x;
        this.y += this.velocity.y;
        this.velocity.y += 0.15; // Gravity
        this.life -= deltaTime / 2000; // Decrease life over time
        this.rotation += this.rotationSpeed;
        this.size *= 0.995; // Shrink over time
    }
    
    render(ctx) {
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        
        if (this.type === 'star') {
            this.drawStar(ctx, 0, 0, 5, this.size, this.size * 0.5);
        } else if (this.type === 'cloud') {
            this.drawCloud(ctx, 0, 0, this.size);
        } else {
            ctx.beginPath();
            ctx.arc(0, 0, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.restore();
    }
    
    drawStar(ctx, cx, cy, spikes, outerRadius, innerRadius) {
        let rot = Math.PI / 2 * 3;
        let x = cx;
        let y = cy;
        const step = Math.PI / spikes;
        
        ctx.beginPath();
        ctx.moveTo(cx, cy - outerRadius);
        
        for (let i = 0; i < spikes; i++) {
            x = cx + Math.cos(rot) * outerRadius;
            y = cy + Math.sin(rot) * outerRadius;
            ctx.lineTo(x, y);
            rot += step;
            
            x = cx + Math.cos(rot) * innerRadius;
            y = cy + Math.sin(rot) * innerRadius;
            ctx.lineTo(x, y);
            rot += step;
        }
        
        ctx.lineTo(cx, cy - outerRadius);
        ctx.closePath();
        ctx.fill();
    }
    
    drawCloud(ctx, x, y, size) {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.arc(x + size * 0.5, y, size * 0.8, 0, Math.PI * 2);
        ctx.arc(x - size * 0.5, y, size * 0.8, 0, Math.PI * 2);
        ctx.fill();
    }
    
    isDead() {
        return this.life <= 0;
    }
}

// Export for use in other files
window.EntryEffect = EntryEffect;
window.BounceEffect = BounceEffect;
window.CelebrationEffect = CelebrationEffect;
window.ScreenShakeEffect = ScreenShakeEffect;
window.Particle = Particle;