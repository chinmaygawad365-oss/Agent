// Minecraft Clone - Core Game Logic
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
canvas.width = 800;
canvas.height = 600;

// Game world - 0: air, 1: grass, 2: dirt, 3: stone
const world = [
    [1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 2, 2, 0, 0, 1],
    [1, 0, 0, 2, 2, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 3, 0, 0, 3, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1]
];

const blockSize = 64;
const player = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    angle: 0,
    speed: 3
};

const colors = {
    1: '#7CFC00', // Grass
    2: '#8B4513', // Dirt
    3: '#808080'  // Stone
};

// Block textures
const textures = {};
[1, 2, 3].forEach(id => {
    const tex = document.createElement('canvas');
    tex.width = blockSize;
    tex.height = blockSize;
    const tctx = tex.getContext('2d');
    
    // Create simple texture pattern
    tctx.fillStyle = colors[id];
    tctx.fillRect(0, 0, blockSize, blockSize);
    
    tctx.strokeStyle = '#000';
    tctx.lineWidth = 2;
    tctx.strokeRect(0, 0, blockSize, blockSize);
    
    // Add some texture details
    tctx.fillStyle = id === 1 ? '#5DA130' : '#000';
    for (let i = 0; i < 10; i++) {
        const x = Math.random() * blockSize;
        const y = Math.random() * blockSize;
        const size = Math.random() * 5 + 2;
        tctx.fillRect(x, y, size, size);
    }
    
    textures[id] = tex;
});

// Handle keyboard input
const keys = {};
window.addEventListener('keydown', e => keys[e.key] = true);
window.addEventListener('keyup', e => keys[e.key] = false);

// Handle mouse movement for looking around
canvas.addEventListener('mousemove', e => {
    player.angle += e.movementX * 0.01;
});

// Handle mouse clicks for block interaction
canvas.addEventListener('mousedown', e => {
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    // Convert mouse position to world coordinates
    const worldX = Math.floor((mouseX - player.x + canvas.width/2) / blockSize);
    const worldY = Math.floor((mouseY - player.y + canvas.height/2) / blockSize);
    
    if (worldX >= 0 && worldX < world.length && worldY >= 0 && worldY < world[0].length) {
        if (e.button === 0) { // Left click - break block
            if (world[worldY][worldX] !== 0) world[worldY][worldX] = 0;
        } else if (e.button === 2) { // Right click - place block
            if (world[worldY][worldX] === 0) world[worldY][worldX] = 1;
        }
    }
});

// Prevent context menu on right click
canvas.addEventListener('contextmenu', e => e.preventDefault());

// Game loop
function gameLoop() {
    update();
    render();
    requestAnimationFrame(gameLoop);
}

function update() {
    // Player movement
    const sin = Math.sin(player.angle);
    const cos = Math.cos(player.angle);
    
    if (keys['w']) {
        player.x += sin * player.speed;
        player.y += cos * player.speed;
    }
    if (keys['s']) {
        player.x -= sin * player.speed;
        player.y -= cos * player.speed;
    }
    if (keys['a']) {
        player.x -= cos * player.speed;
        player.y += sin * player.speed;
    }
    if (keys['d']) {
        player.x += cos * player.speed;
        player.y -= sin * player.speed;
    }
    
    // Boundary check
    player.x = Math.max(0, Math.min(canvas.width, player.x));
    player.y = Math.max(0, Math.min(canvas.height, player.y));
}

function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw world blocks
    for (let y = 0; y < world.length; y++) {
        for (let x = 0; x < world[y].length; x++) {
            if (world[y][x] !== 0) {
                const screenX = x * blockSize - player.x + canvas.width/2;
                const screenY = y * blockSize - player.y + canvas.height/2;
                
                // Simple culling
                if (screenX > -blockSize && screenX < canvas.width + blockSize && 
                    screenY > -blockSize && screenY < canvas.height + blockSize) {
                    ctx.drawImage(textures[world[y][x]], screenX, screenY);
                }
            }
        }
    }
    
    // Draw player
    ctx.fillStyle = '#FF0000';
    ctx.beginPath();
    ctx.arc(canvas.width/2, canvas.height/2, 10, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw direction indicator
    ctx.strokeStyle = '#FFFF00';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(canvas.width/2, canvas.height/2);
    ctx.lineTo(
        canvas.width/2 + Math.sin(player.angle) * 30,
        canvas.height/2 + Math.cos(player.angle) * 30
    );
    ctx.stroke();
}

// Start the game
gameLoop();