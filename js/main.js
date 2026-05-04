// Alien Apartment Invaders - Main Game File
// Main game initialization and game loop

class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.width = this.canvas.width;
        this.height = this.canvas.height;
        
        // Game state
        this.running = true;
        this.score = 0;
        this.aliensStopped = 0;
        
        // Game objects
        this.player = null;
        this.npcs = [];
        this.buildings = [];
        this.doors = [];
        this.effects = [];
        this.particles = [];
        
        // Timing
        this.lastTime = 0;
        this.spawnTimer = 0;
        this.spawnInterval = 3000; // Spawn alien every 3 seconds
        
        // Input handling
        this.keys = {};
        
        // Initialize game
        this.init();
    }
    
    init() {
        console.log('👽 Alien Apartment Invaders Initializing...');
        
        // Initialize player
        this.player = new Player(100, this.height - 150);
        
        // Create buildings
        this.createBuildings();
        
        // Create doors
        this.createDoors();
        
        // Spawn initial NPCs
        this.spawnNPC();
        
        // Setup input listeners
        this.setupInputListeners();
        
        // Start game loop
        this.gameLoop();
        
        console.log('🎮 Game initialized successfully!');
    }
    
    createBuildings() {
        const buildingWidth = 120;
        const buildingHeight = 200;
        const buildingY = this.height - buildingHeight - 50;
        
        // Create multiple buildings across the screen
        for (let i = 0; i < 7; i++) {
            const x = i * 120 + 20;
            this.buildings.push({
                x: x,
                y: buildingY,
                width: buildingWidth,
                height: buildingHeight,
                color: `hsl(${200 + i * 20}, 70%, 60%)`
            });
        }
    }
    
    createDoors() {
        // Create doors on buildings
        this.buildings.forEach((building, index) => {
            if (index % 2 === 0) { // Every other building has a door
                this.doors.push({
                    x: building.x + building.width / 2 - 15,
                    y: building.y + building.height - 40,
                    width: 30,
                    height: 40,
                    building: building,
                    isOpen: false
                });
            }
        });
    }
    
    spawnNPC() {
        const buildingIndex = Math.floor(Math.random() * this.buildings.length);
        const building = this.buildings[buildingIndex];
        
        const npc = new NPC(
            building.x + building.width / 2,
            building.y - 20,
            building
        );
        
        this.npcs.push(npc);
    }
    
    setupInputListeners() {
        // Keyboard input
        document.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
    }
    
    update(deltaTime) {
        if (!this.running) return;
        
        // Update player
        this.player.update(deltaTime, this.keys);
        
        // Update NPCs
        this.npcs.forEach((npc, index) => {
            npc.update(deltaTime, this.keys);
            
            // Check if NPC reached a door
            this.doors.forEach(door => {
                if (npc.checkDoor(door)) {
                    if (Math.random() < 0.3) { // 30% chance to enter
                        npc.enterBuilding(door);
                        this.createEntryEffect(npc.x, npc.y);
                        this.aliensStopped++;
                        this.updateScore();
                        this.npcs.splice(index, 1);
                    }
                }
            });
            
            // Remove NPCs that fall off screen
            if (npc.x > this.width + 100) {
                this.npcs.splice(index, 1);
            }
        });
        
        // Update effects
        this.effects.forEach((effect, index) => {
            effect.update(deltaTime);
            if (effect.isComplete()) {
                this.effects.splice(index, 1);
            }
        });
        
        // Update particles
        this.particles.forEach((particle, index) => {
            particle.update(deltaTime);
            if (particle.isDead()) {
                this.particles.splice(index, 1);
            }
        });
        
        // Spawn new NPCs
        this.spawnTimer += deltaTime;
        if (this.spawnTimer >= this.spawnInterval) {
            this.spawnNPC();
            this.spawnTimer = 0;
        }
        
        // Check collisions
        this.checkCollisions();
    }
    
    checkCollisions() {
        // Player-NPC collisions
        this.npcs.forEach(npc => {
            if (this.player.collidesWith(npc)) {
                // Simple collision response - bounce NPC away
                npc.vx = -2;
                this.createBounceEffect(npc.x, npc.y);
            }
        });
    }
    
    createEntryEffect(x, y) {
        const effect = new EntryEffect(x, y);
        this.effects.push(effect);
        
        // Create particles
        for (let i = 0; i < 10; i++) {
            this.particles.push(new Particle(x, y));
        }
    }
    
    createBounceEffect(x, y) {
        const effect = new BounceEffect(x, y);
        this.effects.push(effect);
    }
    
    updateScore() {
        this.score += 10;
        document.getElementById('score').textContent = this.score;
        document.getElementById('aliens-stopped').textContent = this.aliensStopped;
    }
    
    render() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        // Draw background
        this.drawBackground();
        
        // Draw buildings
        this.buildings.forEach(building => {
            this.drawBuilding(building);
        });
        
        // Draw doors
        this.doors.forEach(door => {
            this.drawDoor(door);
        });
        
        // Draw NPCs
        this.npcs.forEach(npc => {
            npc.render(this.ctx);
        });
        
        // Draw player
        this.player.render(this.ctx);
        
        // Draw effects
        this.effects.forEach(effect => {
            effect.render(this.ctx);
        });
        
        // Draw particles
        this.particles.forEach(particle => {
            particle.render(this.ctx);
        });
    }
    
    drawBackground() {
        // Sky gradient
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.height);
        gradient.addColorStop(0, '#87CEEB');
        gradient.addColorStop(1, '#98FB98');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        // Simple sun
        this.ctx.fillStyle = '#FFD700';
        this.ctx.beginPath();
        this.ctx.arc(this.width - 80, 80, 30, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Simple clouds
        this.drawCloud(100, 60);
        this.drawCloud(300, 40);
        this.drawCloud(500, 80);
    }
    
    drawCloud(x, y) {
        this.ctx.fillStyle = 'white';
        this.ctx.beginPath();
        this.ctx.arc(x, y, 20, 0, Math.PI * 2);
        this.ctx.arc(x + 25, y, 25, 0, Math.PI * 2);
        this.ctx.arc(x + 50, y, 20, 0, Math.PI * 2);
        this.ctx.fill();
    }
    
    drawBuilding(building) {
        // Building body
        this.ctx.fillStyle = building.color;
        this.ctx.fillRect(building.x, building.y, building.width, building.height);
        
        // Building outline
        this.ctx.strokeStyle = '#333';
        this.ctx.lineWidth = 3;
        this.ctx.strokeRect(building.x, building.y, building.width, building.height);
        
        // Windows
        this.ctx.fillStyle = '#FFD700';
        for (let row = 0; row < 4; row++) {
            for (let col = 0; col < 3; col++) {
                const windowX = building.x + 15 + col * 30;
                const windowY = building.y + 20 + row * 40;
                this.ctx.fillRect(windowX, windowY, 20, 25);
            }
        }
    }
    
    drawDoor(door) {
        // Door
        this.ctx.fillStyle = door.isOpen ? '#90EE90' : '#8B4513';
        this.ctx.fillRect(door.x, door.y, door.width, door.height);
        
        // Door outline
        this.ctx.strokeStyle = '#333';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(door.x, door.y, door.width, door.height);
        
        // Door handle
        this.ctx.fillStyle = '#FFD700';
        this.ctx.beginPath();
        this.ctx.arc(door.x + door.width - 8, door.y + door.height / 2, 3, 0, Math.PI * 2);
        this.ctx.fill();
    }
    
    gameLoop(currentTime = 0) {
        if (!this.running) return;
        
        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;
        
        this.update(deltaTime);
        this.render();
        
        requestAnimationFrame((time) => this.gameLoop(time));
    }
}

// Global game instance
let game;

// Start game when page loads
window.addEventListener('load', () => {
    game = new Game();
});