// Animation system for the game
// Handles character animations and smooth transitions

class AnimationManager {
    constructor() {
        this.animations = new Map();
        this.currentTime = 0;
    }
    
    update(deltaTime) {
        this.currentTime += deltaTime;
    }
    
    // Create a simple animation sequence
    createAnimation(name, keyframes, duration = 1000) {
        this.animations.set(name, {
            keyframes: keyframes,
            duration: duration,
            lastTime: 0
        });
    }
    
    // Get current animation value
    getAnimationValue(name, time = this.currentTime) {
        const animation = this.animations.get(name);
        if (!animation) return 0;
        
        const progress = (time % animation.duration) / animation.duration;
        const keyframeIndex = Math.floor(progress * (animation.keyframes.length - 1));
        const nextKeyframeIndex = Math.min(keyframeIndex + 1, animation.keyframes.length - 1);
        
        const keyframe = animation.keyframes[keyframeIndex];
        const nextKeyframe = animation.keyframes[nextKeyframeIndex];
        
        const frameProgress = (progress * (animation.keyframes.length - 1)) % 1;
        
        return this.lerp(keyframe, nextKeyframe, frameProgress);
    }
    
    lerp(start, end, t) {
        return start + (end - start) * t;
    }
}

// Predefined animations
const Animations = {
    // Walk animation
    walk: {
        keyframes: [0, 5, 0, -5, 0],
        duration: 500,
        getValue: function(time) {
            const animation = new AnimationManager();
            return animation.getAnimationValue('walk', time);
        }
    },
    
    // Jump animation
    jump: {
        keyframes: [0, -10, -15, -10, 0],
        duration: 800,
        getValue: function(time) {
            const animation = new AnimationManager();
            return animation.getAnimationValue('jump', time);
        }
    },
    
    // Bounce animation
    bounce: {
        keyframes: [0, -8, -12, -8, 0],
        duration: 400,
        getValue: function(time) {
            const animation = new AnimationManager();
            return animation.getAnimationValue('bounce', time);
        }
    },
    
    // Wobble animation
    wobble: {
        keyframes: [0, 3, 0, -3, 0],
        duration: 300,
        getValue: function(time) {
            const animation = new AnimationManager();
            return animation.getAnimationValue('wobble', time);
        }
    },
    
    // Shake animation
    shake: {
        keyframes: [0, 5, -5, 3, -3, 0],
        duration: 200,
        getValue: function(time) {
            const animation = new AnimationManager();
            return animation.getAnimationValue('shake', time);
        }
    },
    
    // Blink animation
    blink: {
        keyframes: [1, 0, 1],
        duration: 200,
        getValue: function(time) {
            const animation = new AnimationManager();
            return animation.getAnimationValue('blink', time);
        }
    },
    
    // Pulse animation
    pulse: {
        keyframes: [1, 1.2, 1],
        duration: 600,
        getValue: function(time) {
            const animation = new AnimationManager();
            return animation.getAnimationValue('pulse', time);
        }
    },
    
    // Spin animation
    spin: {
        keyframes: [0, 90, 180, 270, 360],
        duration: 1000,
        getValue: function(time) {
            const animation = new AnimationManager();
            return animation.getAnimationValue('spin', time);
        }
    }
};

// Character animation states
class CharacterAnimation {
    constructor() {
        this.state = 'idle';
        this.previousState = 'idle';
        this.animationTime = 0;
        this.facing = 1;
        this.velocity = { x: 0, y: 0 };
        
        // Animation properties
        this.scale = 1;
        this.rotation = 0;
        this.alpha = 1;
        this.offset = { x: 0, y: 0 };
        
        // Custom animation parameters
        this.customParams = new Map();
    }
    
    setState(newState) {
        this.previousState = this.state;
        this.state = newState;
        this.animationTime = 0;
    }
    
    update(deltaTime, velocity = { x: 0, y: 0 }) {
        this.velocity = velocity;
        this.animationTime += deltaTime;
        
        // Update facing direction
        if (velocity.x !== 0) {
            this.facing = velocity.x > 0 ? 1 : -1;
        }
        
        // Update animation based on state
        this.updateStateAnimation();
    }
    
    updateStateAnimation() {
        switch (this.state) {
            case 'idle':
                this.updateIdleAnimation();
                break;
            case 'walking':
                this.updateWalkingAnimation();
                break;
            case 'running':
                this.updateRunningAnimation();
                break;
            case 'jumping':
                this.updateJumpingAnimation();
                break;
            case 'falling':
                this.updateFallingAnimation();
                break;
            case 'interacting':
                this.updateInteractingAnimation();
                break;
            case 'celebrating':
                this.updateCelebratingAnimation();
                break;
            case 'hurt':
                this.updateHurtAnimation();
                break;
        }
    }
    
    updateIdleAnimation() {
        // Gentle breathing animation
        this.offset.y = Math.sin(this.animationTime * 0.002) * 2;
        this.scale = 1 + Math.sin(this.animationTime * 0.003) * 0.02;
    }
    
    updateWalkingAnimation() {
        const walkOffset = Animations.walk.getValue(this.animationTime);
        this.offset.x = walkOffset * 0.3;
        this.offset.y = Math.abs(walkOffset) * 0.2;
        this.scale = 1 + Math.sin(this.animationTime * 0.01) * 0.05;
    }
    
    updateRunningAnimation() {
        const runOffset = Animations.walk.getValue(this.animationTime * 1.5);
        this.offset.x = runOffset * 0.5;
        this.offset.y = Math.abs(runOffset) * 0.3;
        this.scale = 1 + Math.sin(this.animationTime * 0.015) * 0.08;
    }
    
    updateJumpingAnimation() {
        const jumpOffset = Animations.jump.getValue(this.animationTime);
        this.offset.y = jumpOffset;
        this.scale = 1 + jumpOffset * 0.01;
    }
    
    updateFallingAnimation() {
        this.offset.y = Math.sin(this.animationTime * 0.01) * 1;
        this.rotation = Math.sin(this.animationTime * 0.005) * 0.1;
    }
    
    updateInteractingAnimation() {
        this.offset.y = Math.sin(this.animationTime * 0.01) * 3;
        this.scale = 1 + Math.sin(this.animationTime * 0.02) * 0.1;
    }
    
    updateCelebratingAnimation() {
        const bounceOffset = Animations.bounce.getValue(this.animationTime);
        this.offset.y = bounceOffset;
        this.rotation = Math.sin(this.animationTime * 0.01) * 0.2;
        this.scale = 1 + Math.sin(this.animationTime * 0.015) * 0.15;
    }
    
    updateHurtAnimation() {
        const shakeOffset = Animations.shake.getValue(this.animationTime);
        this.offset.x = shakeOffset;
        this.offset.y = shakeOffset * 0.5;
        this.alpha = 0.8 + Math.sin(this.animationTime * 0.02) * 0.2;
    }
    
    // Set custom animation parameter
    setParam(name, value) {
        this.customParams.set(name, value);
    }
    
    // Get custom animation parameter
    getParam(name, defaultValue = 0) {
        return this.customParams.get(name) || defaultValue;
    }
    
    // Reset animation
    reset() {
        this.state = 'idle';
        this.previousState = 'idle';
        this.animationTime = 0;
        this.scale = 1;
        this.rotation = 0;
        this.alpha = 1;
        this.offset = { x: 0, y: 0 };
        this.customParams.clear();
    }
    
    // Apply animation transformations to canvas context
    applyTransform(ctx) {
        ctx.save();
        
        // Apply translation
        ctx.translate(this.offset.x, this.offset.y);
        
        // Apply rotation
        if (this.rotation !== 0) {
            ctx.rotate(this.rotation);
        }
        
        // Apply scale
        if (this.scale !== 1) {
            const scaleX = this.facing * this.scale;
            const scaleY = this.scale;
            ctx.scale(scaleX, scaleY);
        }
        
        // Apply alpha
        if (this.alpha !== 1) {
            ctx.globalAlpha = this.alpha;
        }
        
        return ctx;
    }
    
    // Remove animation transformations
    restoreTransform(ctx) {
        ctx.restore();
    }
}

// Sprite sheet animation helper
class SpriteAnimation {
    constructor(spriteSheet, frameWidth, frameHeight, frameCount, frameDuration) {
        this.spriteSheet = spriteSheet;
        this.frameWidth = frameWidth;
        this.frameHeight = frameHeight;
        this.frameCount = frameCount;
        this.frameDuration = frameDuration;
        this.currentFrame = 0;
        this.frameTime = 0;
    }
    
    update(deltaTime) {
        this.frameTime += deltaTime;
        if (this.frameTime >= this.frameDuration) {
            this.frameTime = 0;
            this.currentFrame = (this.currentFrame + 1) % this.frameCount;
        }
    }
    
    getCurrentFrame() {
        return {
            x: this.currentFrame * this.frameWidth,
            y: 0,
            width: this.frameWidth,
            height: this.frameHeight
        };
    }
    
    render(ctx, x, y) {
        const frame = this.getCurrentFrame();
        ctx.drawImage(
            this.spriteSheet,
            frame.x, frame.y, frame.width, frame.height,
            x, y, this.frameWidth, this.frameHeight
        );
    }
}

// Particle animation helper
class ParticleAnimation {
    constructor(x, y, type = 'spark') {
        this.x = x;
        this.y = y;
        this.type = type;
        this.life = 1;
        this.maxLife = 1;
        this.velocity = {
            x: (Math.random() - 0.5) * 4,
            y: (Math.random() - 0.5) * 4
        };
        this.size = Math.random() * 4 + 2;
        this.color = this.getParticleColor();
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.2;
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
            default:
                return '#FFFFFF';
        }
    }
    
    update(deltaTime) {
        this.x += this.velocity.x;
        this.y += this.velocity.y;
        this.velocity.y += 0.1; // Gravity
        this.life -= deltaTime / 1000; // Decrease life over time
        this.rotation += this.rotationSpeed;
        this.size *= 0.99; // Shrink over time
    }
    
    render(ctx) {
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        
        if (this.type === 'star') {
            this.drawStar(ctx, 0, 0, 5, this.size, this.size * 0.5);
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
    
    isDead() {
        return this.life <= 0;
    }
}

// Export for use in other files
window.Animations = Animations;
window.CharacterAnimation = CharacterAnimation;
window.SpriteAnimation = SpriteAnimation;
window.ParticleAnimation = ParticleAnimation;