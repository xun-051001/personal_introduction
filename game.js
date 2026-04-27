// Pac-Man Game - Simplified version with classic maze
(function() {
    'use strict';
    
    const canvas = document.getElementById('pacman-canvas');
    const ctx = canvas.getContext('2d');
    const scoreElement = document.getElementById('score');
    const livesElement = document.getElementById('lives');
    const dotsLeftElement = document.getElementById('dots-left');
    const startButton = document.getElementById('start-game');
    const resetButton = document.getElementById('reset-game');
    const leaderboardList = document.getElementById('leaderboard-list');
    const clearLeaderboardButton = document.getElementById('clear-leaderboard');

    
    // Game variables
    let score = 0;
    let lives = 3;
    let dotsLeft = 0;
    let gameRunning = false;
    let gameInterval;
    let gamePaused = false;
    
    // Audio variables
    let audioContext;
    let soundEffectsGain;
    let lastPacmanMoveSound = 0;
    let lastGhostMoveSound = {1: 0, 2: 0};
    const MOVE_SOUND_INTERVAL = 200; // ms between move sounds
    
    // Volume control variables (simplified: only one mute state)
    let allSoundsMuted = false;
    let sfxVolume = 0.5; // Fixed at 50% (no longer adjustable)
    let pacmanVolume = 1.0; // Fixed at 100% (no longer adjustable)
    let ghostVolume = 1.0; // Fixed at 100% (no longer adjustable)
    
    // Classic Pac-Man maze data from dou.html (simplified - only walls and paths)
    const MAZE_DATA = [
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,1,1,0,1,0,1,1,1,1,1,0,1,1,0,1,0,1,0,1,0,0,1,1,1,0,1],
        [1,0,1,0,0,1,0,0,0,0,0,1,0,0,1,0,1,0,1,0,1,0,1,1,1,1,0,1],
        [1,0,1,1,0,1,0,1,1,1,1,1,0,1,1,0,1,1,1,1,1,0,1,1,1,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,1,1,1,1,0,1,1,0,1,1,1,1,1,1,1,1,0,1,1,0,1,1,1,1,0,1],
        [1,0,1,1,1,1,0,1,1,0,1,1,1,1,1,1,1,1,0,1,0,0,1,1,1,1,0,1],
        [1,0,0,0,0,0,0,0,1,0,0,0,0,1,1,0,0,0,0,1,0,0,0,0,0,0,0,1],
        [1,1,0,1,1,1,0,1,1,0,0,1,0,1,1,0,1,1,1,1,0,0,1,1,0,1,0,1],
        [1,1,0,1,0,1,0,1,1,1,1,1,0,1,1,0,1,1,0,1,0,0,1,1,0,1,0,1],
        [1,0,0,0,0,1,0,1,1,0,0,0,0,0,0,0,0,0,0,1,1,0,0,1,0,1,1,1],
        [1,0,1,1,1,1,0,0,1,0,1,0,1,1,1,1,1,1,0,1,1,0,1,0,0,0,0,1],
        [1,0,1,0,0,1,0,0,1,0,1,0,1,0,1,1,0,1,0,1,1,0,1,1,1,1,1,1],
        [1,0,0,0,0,0,0,0,0,0,1,0,1,0,1,1,0,1,0,0,0,0,0,0,0,0,0,1],
        [1,0,1,1,1,1,0,1,1,0,1,1,1,0,1,1,0,1,0,1,1,0,1,1,1,1,1,1],
        [1,0,1,1,0,1,0,1,1,0,1,1,1,0,1,1,0,1,0,1,1,0,1,0,0,0,0,1],
        [1,0,0,0,0,1,0,1,1,0,0,0,0,0,0,0,0,0,0,1,1,0,1,1,0,1,0,1],
        [1,1,1,1,1,1,0,1,1,0,1,1,1,1,0,0,1,1,0,1,1,0,1,1,0,1,0,1],
        [1,1,1,1,1,1,0,1,1,0,1,1,1,1,1,1,1,1,0,1,1,0,1,0,1,1,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,1,1,1,1,0,1,1,1,1,1,0,1,0,0,1,1,1,1,1,0,1,1,1,1,0,1],
        [1,0,1,1,1,1,0,1,1,1,1,1,0,1,1,0,1,1,1,1,1,0,1,1,1,1,0,1],
        [1,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,1],
        [1,1,1,0,1,1,0,1,1,0,1,1,1,1,1,1,1,1,0,1,1,0,1,1,0,1,1,1],
        [1,1,1,0,1,1,0,1,1,0,1,1,1,1,1,1,1,1,0,1,1,0,1,1,0,1,1,1],
        [1,0,0,0,0,0,0,1,0,0,0,0,0,1,1,0,0,0,0,0,1,0,0,0,0,0,0,1],
        [1,0,1,1,1,1,1,1,0,1,1,1,0,1,1,0,1,1,1,0,1,1,1,1,1,1,0,1],
        [1,0,1,0,0,1,1,1,0,1,1,1,0,1,1,0,1,1,1,0,1,1,0,0,0,1,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ];
    
    const MAZE_WIDTH = MAZE_DATA[0].length;
    const MAZE_HEIGHT = MAZE_DATA.length;


    
    // Maze parameters - enlarged by 1.2x
    const CELL_SIZE = 14; // Increased from 12 (12 * 1.2 = 14.4)
    // MAZE_WIDTH and MAZE_HEIGHT are already defined above
    // Calculate offsets to center maze in the larger canvas
    const MAZE_OFFSET_X = (canvas.width - MAZE_WIDTH * CELL_SIZE) / 2;
    const MAZE_OFFSET_Y = (canvas.height - MAZE_HEIGHT * CELL_SIZE) / 2;





    
    // Pac-Man properties
    const pacman = {
        radius: 6, // Increased from 5 to match larger cell size (5 * 1.2 = 6)
        x: 0,
        y: 0,
        gridX: 13,
        gridY: 23,
        direction: 'left',
        nextDirection: 'left',
        speed: 0.125625, // Increased by 1.5x (was 0.08375)
        mouthAngle: 0.2,
        mouthSpeed: 0.1,
        isMoving: false,
        moveProgress: 0,
        targetX: 0,
        targetY: 0
    };

    // Ghost properties
    const ghosts = [
        {
            id: 1,
            radius: 5,
            x: 0,
            y: 0,
            gridX: 5,
            gridY: 5,
            direction: 'right',
            nextDirection: 'right',
            speed: 0.08, // Slightly slower than Pac-Man (0.125625)
            color: '#FF0000', // Red ghost
            isMoving: false,
            moveProgress: 0,
            targetX: 0,
            targetY: 0,
            scatterMode: false,
            scatterTimer: 0,
            scatterDuration: 7000, // 7 seconds
            chaseDuration: 20000    // 20 seconds
        },
        {
            id: 2,
            radius: 5,
            x: 0,
            y: 0,
            gridX: 22,
            gridY: 5,
            direction: 'left',
            nextDirection: 'left',
            speed: 0.08, // Slightly slower than Pac-Man (0.125625)
            color: '#FF69B4', // Pink ghost
            isMoving: false,
            moveProgress: 0,
            targetX: 0,
            targetY: 0,
            scatterMode: false,
            scatterTimer: 0,
            scatterDuration: 7000, // 7 seconds
            chaseDuration: 20000    // 20 seconds
        }
    ];










    
    // Direction vectors
    const DIR_VECTORS = {
        right: { x: 1, y: 0 },
        down: { x: 0, y: 1 },
        left: { x: -1, y: 0 },
        up: { x: 0, y: -1 }
    };
    
    const DIR_ANGLES = {
        right: 0,
        down: Math.PI / 2,
        left: Math.PI,
        up: -Math.PI / 2
    };
    
    // Dots array
    let dots = [];
    
    // Initialize game elements
    function initGame() {
        // Initialize Pac-Man position
        pacman.x = pacman.gridX * CELL_SIZE + CELL_SIZE / 2 + MAZE_OFFSET_X;
        pacman.y = pacman.gridY * CELL_SIZE + CELL_SIZE / 2 + MAZE_OFFSET_Y;
        
        // Initialize ghosts positions
        for (const ghost of ghosts) {
            ghost.x = ghost.gridX * CELL_SIZE + CELL_SIZE / 2 + MAZE_OFFSET_X;
            ghost.y = ghost.gridY * CELL_SIZE + CELL_SIZE / 2 + MAZE_OFFSET_Y;
            ghost.isMoving = false;
            ghost.moveProgress = 0;
            ghost.scatterMode = false;
            ghost.scatterTimer = 0;
        }
        
        // Initialize dots
        dots = [];
        dotsLeft = 0;
        
        for (let y = 0; y < MAZE_HEIGHT; y++) {
            for (let x = 0; x < MAZE_WIDTH; x++) {
                if (MAZE_DATA[y][x] === 0) {
                    dots.push({
                        x: x * CELL_SIZE + CELL_SIZE / 2 + MAZE_OFFSET_X,
                        y: y * CELL_SIZE + CELL_SIZE / 2 + MAZE_OFFSET_Y,
                        radius: 3,
                        eaten: false
                    });
                    dotsLeft++;
                }
            }
        }
        
        // Update UI
        dotsLeftElement.textContent = dotsLeft;
        scoreElement.textContent = score;
        livesElement.textContent = lives;
    }
    
    // Draw maze with improved aesthetics - fixed textures to prevent flickering
    function drawMaze() {
        // First, draw the light brown dirt ground for all paths
        for (let y = 0; y < MAZE_HEIGHT; y++) {
            for (let x = 0; x < MAZE_WIDTH; x++) {
                const cellX = x * CELL_SIZE + MAZE_OFFSET_X;
                const cellY = y * CELL_SIZE + MAZE_OFFSET_Y;
                
                // Draw light brown dirt ground for paths (value 0)
                if (MAZE_DATA[y][x] === 0) {
                    // Light brown color for dirt - lighter than before
                    ctx.fillStyle = '#D2B48C'; // Tan - lighter brown color
                    ctx.fillRect(cellX, cellY, CELL_SIZE, CELL_SIZE);
                    
                    // Add fixed texture pattern to make it look like dirt (no random to prevent flickering)
                    ctx.fillStyle = '#BC8F8F'; // RosyBrown - slightly darker for texture
                    
                    // Fixed pattern of dirt spots (same every frame)
                    const spots = [
                        {x: 0.3, y: 0.3, size: 1.2},
                        {x: 0.7, y: 0.6, size: 1.5},
                        {x: 0.5, y: 0.8, size: 1.0}
                    ];
                    
                    for (const spot of spots) {
                        const spotX = cellX + spot.x * CELL_SIZE;
                        const spotY = cellY + spot.y * CELL_SIZE;
                        ctx.beginPath();
                        ctx.arc(spotX, spotY, spot.size, 0, Math.PI * 2);
                        ctx.fill();
                    }
                }
            }
        }
        
        // Draw gray stone walls for walls (value 1) - fixed pattern to prevent flickering
        for (let y = 0; y < MAZE_HEIGHT; y++) {
            for (let x = 0; x < MAZE_WIDTH; x++) {
                if (MAZE_DATA[y][x] === 1) {
                    const cellX = x * CELL_SIZE + MAZE_OFFSET_X;
                    const cellY = y * CELL_SIZE + MAZE_OFFSET_Y;
                    
                    // Draw gray stone wall with fixed texture pattern
                    // Base gray color
                    ctx.fillStyle = '#808080'; // Gray
                    ctx.fillRect(cellX, cellY, CELL_SIZE, CELL_SIZE);
                    
                    // Fixed pattern of stone texture (same every frame)
                    const stones = [
                        {x: 0.2, y: 0.2, size: 2.5, dark: true},
                        {x: 0.8, y: 0.3, size: 3.0, dark: false},
                        {x: 0.4, y: 0.7, size: 2.0, dark: true},
                        {x: 0.6, y: 0.8, size: 2.8, dark: false}
                    ];
                    
                    for (const stone of stones) {
                        const stoneX = cellX + stone.x * CELL_SIZE;
                        const stoneY = cellY + stone.y * CELL_SIZE;
                        
                        // Fixed color based on pattern, not random
                        ctx.fillStyle = stone.dark ? '#696969' : '#A9A9A9';
                        
                        ctx.beginPath();
                        ctx.arc(stoneX, stoneY, stone.size, 0, Math.PI * 2);
                        ctx.fill();
                    }
                    
                    // Add stone edges for 3D effect
                    ctx.strokeStyle = '#606060'; // Darker gray for edges
                    ctx.lineWidth = 1;
                    ctx.strokeRect(cellX, cellY, CELL_SIZE, CELL_SIZE);
                }
            }
        }

        
        // Draw outer border walls with stone texture
        ctx.strokeStyle = '#505050'; // Dark gray for outer border
        ctx.lineWidth = 8; // Thicker border
        
        // Draw outer rectangle border - all four sides
        ctx.beginPath();
        
        // Top border
        ctx.moveTo(MAZE_OFFSET_X, MAZE_OFFSET_Y);
        ctx.lineTo(MAZE_OFFSET_X + MAZE_WIDTH * CELL_SIZE, MAZE_OFFSET_Y);
        
        // Right border
        ctx.moveTo(MAZE_OFFSET_X + MAZE_WIDTH * CELL_SIZE, MAZE_OFFSET_Y);
        ctx.lineTo(MAZE_OFFSET_X + MAZE_WIDTH * CELL_SIZE, MAZE_OFFSET_Y + MAZE_HEIGHT * CELL_SIZE);
        
        // Bottom border
        ctx.moveTo(MAZE_OFFSET_X, MAZE_OFFSET_Y + MAZE_HEIGHT * CELL_SIZE);
        ctx.lineTo(MAZE_OFFSET_X + MAZE_WIDTH * CELL_SIZE, MAZE_OFFSET_Y + MAZE_HEIGHT * CELL_SIZE);
        
        // Left border
        ctx.moveTo(MAZE_OFFSET_X, MAZE_OFFSET_Y);
        ctx.lineTo(MAZE_OFFSET_X, MAZE_OFFSET_Y + MAZE_HEIGHT * CELL_SIZE);
        
        ctx.stroke();
        
        // Add inner wall details for better visibility
        ctx.strokeStyle = '#606060';
        ctx.lineWidth = 2;
        
        for (let y = 0; y < MAZE_HEIGHT; y++) {
            for (let x = 0; x < MAZE_WIDTH; x++) {
                if (MAZE_DATA[y][x] === 1) {
                    const cellX = x * CELL_SIZE + MAZE_OFFSET_X;
                    const cellY = y * CELL_SIZE + MAZE_OFFSET_Y;
                    
                    // Check adjacent cells to determine wall shape
                    const topWall = y > 0 && MAZE_DATA[y-1][x] === 1;
                    const bottomWall = y < MAZE_HEIGHT-1 && MAZE_DATA[y+1][x] === 1;
                    const leftWall = x > 0 && MAZE_DATA[y][x-1] === 1;
                    const rightWall = x < MAZE_WIDTH-1 && MAZE_DATA[y][x+1] === 1;
                    
                    // Draw wall edges for better definition
                    if (!topWall) {
                        ctx.beginPath();
                        ctx.moveTo(cellX, cellY);
                        ctx.lineTo(cellX + CELL_SIZE, cellY);
                        ctx.stroke();
                    }
                    if (!bottomWall) {
                        ctx.beginPath();
                        ctx.moveTo(cellX, cellY + CELL_SIZE);
                        ctx.lineTo(cellX + CELL_SIZE, cellY + CELL_SIZE);
                        ctx.stroke();
                    }
                    if (!leftWall) {
                        ctx.beginPath();
                        ctx.moveTo(cellX, cellY);
                        ctx.lineTo(cellX, cellY + CELL_SIZE);
                        ctx.stroke();
                    }
                    if (!rightWall) {
                        ctx.beginPath();
                        ctx.moveTo(cellX + CELL_SIZE, cellY);
                        ctx.lineTo(cellX + CELL_SIZE, cellY + CELL_SIZE);
                        ctx.stroke();
                    }
                }
            }
        }
    }



    
    // Draw dots
    function drawDots() {
        ctx.fillStyle = '#F5F5DC';
        for (const dot of dots) {
            if (!dot.eaten) {
                ctx.beginPath();
                ctx.arc(dot.x, dot.y, dot.radius, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }
    
    // Draw Pac-Man
    function drawPacman() {
        ctx.save();
        ctx.translate(pacman.x, pacman.y);
        ctx.rotate(DIR_ANGLES[pacman.direction]);
        
        // Animate mouth
        pacman.mouthAngle += pacman.mouthSpeed;
        if (pacman.mouthAngle > 0.5 || pacman.mouthAngle < 0.1) {
            pacman.mouthSpeed = -pacman.mouthSpeed;
        }
        
        // Draw Pac-Man - changed to light blue color, removed eye
        ctx.fillStyle = '#87CEEB'; // Light blue color (SkyBlue)
        ctx.beginPath();
        ctx.arc(0, 0, pacman.radius, pacman.mouthAngle, Math.PI * 2 - pacman.mouthAngle);
        ctx.lineTo(0, 0);
        ctx.closePath();
        ctx.fill();
        
        ctx.restore();
    }

    // Draw ghosts
    function drawGhosts() {
        for (const ghost of ghosts) {
            ctx.save();
            ctx.translate(ghost.x, ghost.y);
            
            // Draw ghost body
            ctx.fillStyle = ghost.color;
            ctx.beginPath();
            ctx.arc(0, 0, ghost.radius, Math.PI, 0, false); // Top half circle
            ctx.lineTo(ghost.radius, ghost.radius);
            
            // Draw wavy bottom
            const waveCount = 4;
            const waveWidth = (ghost.radius * 2) / waveCount;
            for (let i = 0; i < waveCount; i++) {
                const startX = -ghost.radius + i * waveWidth;
                const midX = startX + waveWidth / 2;
                const endX = startX + waveWidth;
                
                if (i === 0) {
                    ctx.moveTo(startX, 0);
                }
                
                ctx.quadraticCurveTo(midX, ghost.radius * 0.3, endX, 0);
            }
            
            ctx.lineTo(-ghost.radius, 0);
            ctx.closePath();
            ctx.fill();
            
            // Draw ghost eyes
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.arc(-ghost.radius * 0.3, -ghost.radius * 0.2, ghost.radius * 0.4, 0, Math.PI * 2);
            ctx.arc(ghost.radius * 0.3, -ghost.radius * 0.2, ghost.radius * 0.4, 0, Math.PI * 2);
            ctx.fill();
            
            // Draw ghost pupils
            ctx.fillStyle = '#0000FF';
            const pupilOffsetX = DIR_VECTORS[ghost.direction].x * ghost.radius * 0.2;
            const pupilOffsetY = DIR_VECTORS[ghost.direction].y * ghost.radius * 0.2;
            
            ctx.beginPath();
            ctx.arc(-ghost.radius * 0.3 + pupilOffsetX, -ghost.radius * 0.2 + pupilOffsetY, ghost.radius * 0.2, 0, Math.PI * 2);
            ctx.arc(ghost.radius * 0.3 + pupilOffsetX, -ghost.radius * 0.2 + pupilOffsetY, ghost.radius * 0.2, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.restore();
        }
    }

    
    // Check if Pac-Man can move in a direction
    function pacmanCanMove(direction) {
        let nextX = pacman.gridX + DIR_VECTORS[direction].x;
        let nextY = pacman.gridY + DIR_VECTORS[direction].y;
        
        // Handle tunnel wrap-around
        if (nextX < 0) nextX = MAZE_WIDTH - 1;
        if (nextX >= MAZE_WIDTH) nextX = 0;
        
        if (nextY < 0 || nextY >= MAZE_HEIGHT) return false;
        
        return MAZE_DATA[nextY][nextX] === 0;
    }

    // Check if ghost can move in a direction
    function ghostCanMove(ghost, direction) {
        let nextX = ghost.gridX + DIR_VECTORS[direction].x;
        let nextY = ghost.gridY + DIR_VECTORS[direction].y;
        
        // Handle tunnel wrap-around
        if (nextX < 0) nextX = MAZE_WIDTH - 1;
        if (nextX >= MAZE_WIDTH) nextX = 0;
        
        if (nextY < 0 || nextY >= MAZE_HEIGHT) return false;
        
        return MAZE_DATA[nextY][nextX] === 0;
    }

    // Get available directions for a ghost
    function getAvailableDirections(ghost) {
        const available = [];
        const directions = ['up', 'down', 'left', 'right'];
        const oppositeDir = {
            'up': 'down',
            'down': 'up',
            'left': 'right',
            'right': 'left'
        };
        
        for (const dir of directions) {
            // Don't allow immediate 180-degree turns (except when necessary)
            if (dir === oppositeDir[ghost.direction]) {
                continue; // Skip opposite direction
            }
            
            if (ghostCanMove(ghost, dir)) {
                available.push(dir);
            }
        }
        
        // If no available directions (dead end), allow opposite direction
        if (available.length === 0 && ghostCanMove(ghost, oppositeDir[ghost.direction])) {
            available.push(oppositeDir[ghost.direction]);
        }
        
        return available;
    }

    // Calculate distance between two grid positions
    function gridDistance(x1, y1, x2, y2) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        return Math.sqrt(dx * dx + dy * dy);
    }

    // Choose best direction for ghost to chase Pac-Man
    function chooseChaseDirection(ghost) {
        const available = getAvailableDirections(ghost);
        if (available.length === 0) return ghost.direction;
        
        let bestDir = available[0];
        let bestDistance = Infinity;
        
        for (const dir of available) {
            const nextX = ghost.gridX + DIR_VECTORS[dir].x;
            const nextY = ghost.gridY + DIR_VECTORS[dir].y;
            const distance = gridDistance(nextX, nextY, pacman.gridX, pacman.gridY);
            
            if (distance < bestDistance) {
                bestDistance = distance;
                bestDir = dir;
            }
        }
        
        return bestDir;
    }

    // Choose scatter direction (move to corners)
    function chooseScatterDirection(ghost) {
        const available = getAvailableDirections(ghost);
        if (available.length === 0) return ghost.direction;
        
        // Define scatter targets based on ghost ID
        let targetX, targetY;
        if (ghost.id === 1) {
            // Red ghost goes to top-left corner
            targetX = 1;
            targetY = 1;
        } else {
            // Pink ghost goes to top-right corner
            targetX = MAZE_WIDTH - 2;
            targetY = 1;
        }
        
        let bestDir = available[0];
        let bestDistance = Infinity;
        
        for (const dir of available) {
            const nextX = ghost.gridX + DIR_VECTORS[dir].x;
            const nextY = ghost.gridY + DIR_VECTORS[dir].y;
            const distance = gridDistance(nextX, nextY, targetX, targetY);
            
            if (distance < bestDistance) {
                bestDistance = distance;
                bestDir = dir;
            }
        }
        
        return bestDir;
    }

    // Update ghost mode (scatter/chase)
    function updateGhostMode(ghost, deltaTime) {
        ghost.scatterTimer += deltaTime;
        
        if (ghost.scatterMode) {
            if (ghost.scatterTimer >= ghost.scatterDuration) {
                ghost.scatterMode = false;
                ghost.scatterTimer = 0;
            }
        } else {
            if (ghost.scatterTimer >= ghost.chaseDuration) {
                ghost.scatterMode = true;
                ghost.scatterTimer = 0;
            }
        }
    }

    // Start ghost movement
    function startGhostMove(ghost) {
        if (ghost.isMoving) return;
        
        // Choose direction based on mode
        if (ghost.scatterMode) {
            ghost.nextDirection = chooseScatterDirection(ghost);
        } else {
            ghost.nextDirection = chooseChaseDirection(ghost);
        }
        
        // Try next direction first
        if (ghost.nextDirection !== ghost.direction && ghostCanMove(ghost, ghost.nextDirection)) {
            ghost.direction = ghost.nextDirection;
        }
        
        if (!ghostCanMove(ghost, ghost.direction)) {
            // If can't move in current direction, choose a new one
            const available = getAvailableDirections(ghost);
            if (available.length > 0) {
                ghost.direction = available[Math.floor(Math.random() * available.length)];
            } else {
                return; // Can't move at all
            }
        }
        
        ghost.targetX = ghost.gridX + DIR_VECTORS[ghost.direction].x;
        ghost.targetY = ghost.gridY + DIR_VECTORS[ghost.direction].y;
        
        // Handle tunnel wrap-around
        if (ghost.targetX < 0) ghost.targetX = MAZE_WIDTH - 1;
        if (ghost.targetX >= MAZE_WIDTH) ghost.targetX = 0;
        
        ghost.isMoving = true;
        ghost.moveProgress = 0;
    }

    // Update ghost position
    function updateGhost(ghost, deltaTime) {
        // Update ghost mode
        updateGhostMode(ghost, deltaTime);
        
        if (!ghost.isMoving) {
            startGhostMove(ghost);
        }
        
        if (ghost.isMoving) {
            ghost.moveProgress += ghost.speed;
            if (ghost.moveProgress >= 1) {
                ghost.moveProgress = 1;
                ghost.isMoving = false;
                ghost.gridX = ghost.targetX;
                ghost.gridY = ghost.targetY;
                ghost.x = ghost.gridX * CELL_SIZE + CELL_SIZE / 2 + MAZE_OFFSET_X;
                ghost.y = ghost.gridY * CELL_SIZE + CELL_SIZE / 2 + MAZE_OFFSET_Y;
            } else {
                const startX = ghost.gridX * CELL_SIZE + CELL_SIZE / 2 + MAZE_OFFSET_X;
                const startY = ghost.gridY * CELL_SIZE + CELL_SIZE / 2 + MAZE_OFFSET_Y;
                const endX = ghost.targetX * CELL_SIZE + CELL_SIZE / 2 + MAZE_OFFSET_X;
                const endY = ghost.targetY * CELL_SIZE + CELL_SIZE / 2 + MAZE_OFFSET_Y;
                
                ghost.x = startX + (endX - startX) * ghost.moveProgress;
                ghost.y = startY + (endY - startY) * ghost.moveProgress;
            }
        }
    }

    // Update all ghosts
    function updateGhosts(deltaTime) {
        for (const ghost of ghosts) {
            updateGhost(ghost, deltaTime);
        }
    }

    
    // Start Pac-Man movement
    function startPacmanMove() {
        if (pacman.isMoving) return;
        
        // Try next direction first
        if (pacman.nextDirection !== pacman.direction && pacmanCanMove(pacman.nextDirection)) {
            pacman.direction = pacman.nextDirection;
        }
        
        if (!pacmanCanMove(pacman.direction)) {
            return;
        }
        
        pacman.targetX = pacman.gridX + DIR_VECTORS[pacman.direction].x;
        pacman.targetY = pacman.gridY + DIR_VECTORS[pacman.direction].y;
        
        // Handle tunnel wrap-around
        if (pacman.targetX < 0) pacman.targetX = MAZE_WIDTH - 1;
        if (pacman.targetX >= MAZE_WIDTH) pacman.targetX = 0;
        
        pacman.isMoving = true;
        pacman.moveProgress = 0;
    }
    
    // Update Pac-Man position
    function updatePacman() {
        if (!pacman.isMoving) {
            startPacmanMove();
        }
        
        if (pacman.isMoving) {
            pacman.moveProgress += pacman.speed;
            if (pacman.moveProgress >= 1) {
                pacman.moveProgress = 1;
                pacman.isMoving = false;
                pacman.gridX = pacman.targetX;
                pacman.gridY = pacman.targetY;
                pacman.x = pacman.gridX * CELL_SIZE + CELL_SIZE / 2 + MAZE_OFFSET_X;
                pacman.y = pacman.gridY * CELL_SIZE + CELL_SIZE / 2 + MAZE_OFFSET_Y;
                
                // Check for dot collision at new position
                checkDotCollision();
            } else {
                const startX = pacman.gridX * CELL_SIZE + CELL_SIZE / 2 + MAZE_OFFSET_X;
                const startY = pacman.gridY * CELL_SIZE + CELL_SIZE / 2 + MAZE_OFFSET_Y;
                const endX = pacman.targetX * CELL_SIZE + CELL_SIZE / 2 + MAZE_OFFSET_X;
                const endY = pacman.targetY * CELL_SIZE + CELL_SIZE / 2 + MAZE_OFFSET_Y;
                
                pacman.x = startX + (endX - startX) * pacman.moveProgress;
                pacman.y = startY + (endY - startY) * pacman.moveProgress;
            }
        }
    }



    

    
    // Update game state
    function update() {
        if (!gameRunning || gamePaused) return;
        
        // Calculate delta time (approximately 16.67ms for 60 FPS)
        const deltaTime = 16.67;
        
        updatePacman();
        updateGhosts(deltaTime);
        
        // Check for collisions with ghosts
        checkGhostCollision();
    }
    
    // Draw game
    function draw() {
        // Clear canvas
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw game elements
        drawMaze();
        drawDots();
        drawPacman();
        drawGhosts();
        
        // Draw pause text if game is paused
        if (gamePaused) {
            ctx.fillStyle = '#FFF';
            ctx.font = '24px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('PAUSED', canvas.width / 2, canvas.height / 2);
        }
    }
    
    // Game loop
    function gameLoop() {
        update();
        draw();
    }
    
    // Start game
    function startGame() {
        if (!gameRunning) {
            gameRunning = true;
            gamePaused = false;
            gameInterval = setInterval(gameLoop, 1000 / 60); // 60 FPS
            startButton.textContent = 'Pause Game';
        } else if (!gamePaused) {
            // Pause game
            gamePaused = true;
            startButton.textContent = 'Resume Game';
        } else {
            // Resume game
            gamePaused = false;
            startButton.textContent = 'Pause Game';
        }
    }
    
    // Reset game
    function resetGame() {
        gameRunning = false;
        gamePaused = false;
        clearInterval(gameInterval);
        
        // Reset game state
        score = 0;
        lives = 3;
        
        // Reinitialize game (uses the fixed MAZE_DATA)
        initGame();
        
        // Update UI
        scoreElement.textContent = score;
        livesElement.textContent = lives;
        startButton.textContent = 'Start Game';
        
        // Draw initial state
        draw();
    }


    
    // Keyboard controls
    function handleKeyDown(e) {
        if (!gameRunning || gamePaused) return;
        
        // Prevent default behavior for arrow keys to stop page scrolling
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
            e.preventDefault();
        }
        
        // Handle arrow keys for Pac-Man movement
        switch(e.key) {
            case 'ArrowUp':
                pacman.nextDirection = 'up';
                break;
            case 'ArrowDown':
                pacman.nextDirection = 'down';
                break;
            case 'ArrowLeft':
                pacman.nextDirection = 'left';
                break;
            case 'ArrowRight':
                pacman.nextDirection = 'right';
                break;
            case ' ':
                // Space bar toggles pause
                startGame();
                break;
        }
        
        // If Pac-Man is not moving, try to start moving immediately
        if (!pacman.isMoving && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
            startPacmanMove();
        }
    }
    
    // Button event listeners
    startButton.addEventListener('click', startGame);
    resetButton.addEventListener('click', resetGame);
    
    // Keyboard event listener
    document.addEventListener('keydown', handleKeyDown);
    
    // Initialize game on load
    window.addEventListener('load', () => {
        initGame();
        draw();
    });
    
    // Leaderboard functions
    function getLeaderboard() {
        const leaderboard = localStorage.getItem('pacmanLeaderboard');
        return leaderboard ? JSON.parse(leaderboard) : [];
    }
    
    function saveLeaderboard(leaderboard) {
        localStorage.setItem('pacmanLeaderboard', JSON.stringify(leaderboard));
    }
    
    function addToLeaderboard(score) {
        const leaderboard = getLeaderboard();
        const now = new Date();
        const entry = {
            score: score,
            date: now.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
            time: now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
        };
        
        leaderboard.push(entry);
        // Sort by score (descending)
        leaderboard.sort((a, b) => b.score - a.score);
        // Keep only top 10 entries
        if (leaderboard.length > 10) {
            leaderboard.splice(10);
        }
        
        saveLeaderboard(leaderboard);
        updateLeaderboardDisplay();
    }

    
    function updateLeaderboardDisplay() {
        const leaderboard = getLeaderboard();
        const leaderboardList = document.getElementById('leaderboard-list');
        
        if (leaderboard.length === 0) {
            leaderboardList.innerHTML = '<div class="leaderboard-empty">No records yet</div>';
            return;
        }
        
        let html = '';
        leaderboard.forEach((entry, index) => {
            const rank = index + 1;
            const rankClass = rank === 1 ? 'rank-1' : rank === 2 ? 'rank-2' : rank === 3 ? 'rank-3' : '';
            
            html += `
                <div class="leaderboard-entry ${rankClass}">
                    <div class="leaderboard-rank">${rank}</div>
                    <div class="leaderboard-score">${entry.score} pts</div>
                    <div class="leaderboard-date">${entry.date} ${entry.time}</div>
                </div>
            `;
        });
        
        leaderboardList.innerHTML = html;
    }

    
    function clearLeaderboard() {
        if (confirm('Are you sure you want to clear the leaderboard?')) {
            localStorage.removeItem('pacmanLeaderboard');
            updateLeaderboardDisplay();
        }
    }

    
    // Update checkDotCollision to add score to leaderboard when game is won
    function checkDotCollision() {
        for (const dot of dots) {
            if (!dot.eaten) {
                const dx = pacman.x - dot.x;
                const dy = pacman.y - dot.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < pacman.radius + dot.radius) {
                    dot.eaten = true;
                    score += 10;
                    dotsLeft--;
                    
                    scoreElement.textContent = score;
                    dotsLeftElement.textContent = dotsLeft;
                    
                    // Check win condition
                    if (dotsLeft === 0) {
                        gameRunning = false;
                        clearInterval(gameInterval);
                        // Add score to leaderboard
                        addToLeaderboard(score);
                        setTimeout(() => {
                            alert(`Congratulations! You won! Final score: ${score}\nYour score has been added to the leaderboard!`);
                        }, 500);
                    }
                }
            }
        }
    }

    // Check collision with ghosts
    function checkGhostCollision() {
        for (const ghost of ghosts) {
            const dx = pacman.x - ghost.x;
            const dy = pacman.y - ghost.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < pacman.radius + ghost.radius) {
                // Pac-Man collided with a ghost
                handleGhostCollision();
                break; // Only handle one collision per frame
            }
        }
    }

    // Handle ghost collision (lose a life)
    function handleGhostCollision() {
        lives--;
        livesElement.textContent = lives;
        
        if (lives <= 0) {
            // Game over
            gameRunning = false;
            clearInterval(gameInterval);
            setTimeout(() => {
                alert(`Game Over! Final score: ${score}\nPress Reset Game to play again.`);
            }, 500);
        } else {
            // Reset positions but keep score
            resetPositions();
        }
    }

    // Reset positions after losing a life
    function resetPositions() {
        // Reset Pac-Man position
        pacman.gridX = 13;
        pacman.gridY = 23;
        pacman.x = pacman.gridX * CELL_SIZE + CELL_SIZE / 2 + MAZE_OFFSET_X;
        pacman.y = pacman.gridY * CELL_SIZE + CELL_SIZE / 2 + MAZE_OFFSET_Y;
        pacman.direction = 'left';
        pacman.nextDirection = 'left';
        pacman.isMoving = false;
        pacman.moveProgress = 0;
        
        // Reset ghosts positions
        for (const ghost of ghosts) {
            ghost.gridX = ghost.id === 1 ? 5 : 22;
            ghost.gridY = 5;
            ghost.x = ghost.gridX * CELL_SIZE + CELL_SIZE / 2 + MAZE_OFFSET_X;
            ghost.y = ghost.gridY * CELL_SIZE + CELL_SIZE / 2 + MAZE_OFFSET_Y;
            ghost.direction = ghost.id === 1 ? 'right' : 'left';
            ghost.nextDirection = ghost.id === 1 ? 'right' : 'left';
            ghost.isMoving = false;
            ghost.moveProgress = 0;
            ghost.scatterMode = false;
            ghost.scatterTimer = 0;
        }
    }

    
    // Add event listener for clear leaderboard button
    if (clearLeaderboardButton) {
        clearLeaderboardButton.addEventListener('click', clearLeaderboard);
    }
    
    // Initialize leaderboard display on load
    window.addEventListener('load', () => {
        initGame();
        draw();
        updateLeaderboardDisplay();
    });
    
    // Also initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            initGame();
            draw();
            updateLeaderboardDisplay();
            initAudio();
        });
    } else {
        initGame();
        draw();
        updateLeaderboardDisplay();
        initAudio();
    }
    
    // Audio functions
    function initAudio() {
        try {
            // Create audio context
            audioContext = new (window.AudioContext || window.webkitAudioContext)();
            
            // Create gain node for sound effects volume control
            soundEffectsGain = audioContext.createGain();
            
            // Set volume
            soundEffectsGain.gain.value = 0.5;   // 50% volume for sound effects
            
            // Connect gain node to destination
            soundEffectsGain.connect(audioContext.destination);
            
            console.log('Audio initialized successfully (background music removed)');
        } catch (error) {
            console.warn('Audio initialization failed:', error);
            // Audio will be silent but game will still work
        }
    }
    
    // Create a short, high-pitched "ping" sound for eating dots (score sound)
    function playDotEatSound() {
        if (!audioContext || !soundEffectsGain) return;
        
        // Create a short, high-pitched "ping" sound for eating dots
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(soundEffectsGain);
        
        oscillator.type = 'sine';
        oscillator.frequency.value = 800; // High pitch
        
        // Set envelope
        const now = audioContext.currentTime;
        gainNode.gain.setValueAtTime(0.3, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        
        oscillator.start(now);
        oscillator.stop(now + 0.1);
    }
    
    // Note: playPacmanMoveSound function has been removed as requested
    // Pac-Man only makes sound when eating dots (scoring)
    
    function playGhostMoveSound(ghostId) {
        if (!audioContext || !soundEffectsGain) return;
        
        const now = Date.now();
        if (now - lastGhostMoveSound[ghostId] < MOVE_SOUND_INTERVAL * 2) return;
        lastGhostMoveSound[ghostId] = now;
        
        // Create a spooky, low-frequency sound for ghost movement
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(soundEffectsGain);
        
        oscillator.type = 'triangle';
        
        // Different frequencies for different ghosts
        let baseFreq = ghostId === 1 ? 150 : 180; // Red ghost lower, pink ghost slightly higher
        
        const startTime = audioContext.currentTime;
        oscillator.frequency.setValueAtTime(baseFreq, startTime);
        
        // Add slight variation
        oscillator.frequency.setValueAtTime(baseFreq + 20, startTime + 0.05);
        oscillator.frequency.setValueAtTime(baseFreq, startTime + 0.1);
        
        // Set envelope
        gainNode.gain.setValueAtTime(0.15, startTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.15);
        
        oscillator.start(startTime);
        oscillator.stop(startTime + 0.15);
    }
    
    function playGhostCollisionSound() {
        if (!audioContext || !soundEffectsGain) return;
        
        // Create a dramatic "lose life" sound
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(soundEffectsGain);
        
        oscillator.type = 'sawtooth';
        
        // Falling frequency for dramatic effect
        const startTime = audioContext.currentTime;
        oscillator.frequency.setValueAtTime(400, startTime);
        oscillator.frequency.exponentialRampToValueAtTime(100, startTime + 0.5);
        
        // Set envelope with longer decay
        gainNode.gain.setValueAtTime(0.4, startTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.6);
        
        oscillator.start(startTime);
        oscillator.stop(startTime + 0.6);
    }
    
    // Update game functions to include sound effects
    
    // Update checkDotCollision to play score sound when eating dots
    const originalCheckDotCollision = checkDotCollision;
    checkDotCollision = function() {
        let ateDot = false;
        for (const dot of dots) {
            if (!dot.eaten) {
                const dx = pacman.x - dot.x;
                const dy = pacman.y - dot.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < pacman.radius + dot.radius) {
                    dot.eaten = true;
                    score += 10;
                    dotsLeft--;
                    ateDot = true;
                    
                    scoreElement.textContent = score;
                    dotsLeftElement.textContent = dotsLeft;
                    
                    // Play score sound when eating dots
                    playDotEatSound();
                    
                    // Check win condition
                    if (dotsLeft === 0) {
                        gameRunning = false;
                        clearInterval(gameInterval);
                        // Add score to leaderboard
                        addToLeaderboard(score);
                        setTimeout(() => {
                            alert(`Congratulations! You won! Final score: ${score}\nYour score has been added to the leaderboard!`);
                        }, 500);
                    }
                }
            }
        }
        if (!ateDot) {
            // Call original function if no dot was eaten
            return originalCheckDotCollision.apply(this, arguments);
        }
    };
    
    // Update updatePacman (remove move sound - Pac-Man only makes sound when scoring)
    const originalUpdatePacman = updatePacman;
    updatePacman = function() {
        originalUpdatePacman.apply(this, arguments);
    };
    
    // Update updateGhost to play move sound
    const originalUpdateGhost = updateGhost;
    updateGhost = function(ghost, deltaTime) {
        const wasMoving = ghost.isMoving;
        originalUpdateGhost.apply(this, arguments);
        
        // Play move sound if ghost is moving
        if (ghost.isMoving && gameRunning && !gamePaused) {
            playGhostMoveSound(ghost.id);
        }
    };
    
    // Update handleGhostCollision to play collision sound
    const originalHandleGhostCollision = handleGhostCollision;
    handleGhostCollision = function() {
        // Play collision sound
        playGhostCollisionSound();
        
        // Call original function
        originalHandleGhostCollision.apply(this, arguments);
    };
    
    // Update startGame (remove background music control)
    const originalStartGame = startGame;
    startGame = function() {
        originalStartGame.apply(this, arguments);
    };
    
    // Update resetGame to handle audio
    const originalResetGame = resetGame;
    resetGame = function() {
        originalResetGame.apply(this, arguments);
        
        // Reset audio timers
        lastPacmanMoveSound = 0;
        lastGhostMoveSound = {1: 0, 2: 0};
    };
    
    // Simplified volume control function (only one mute/unmute button)
    function initVolumeControls() {
        // Get the single sound toggle button
        const soundToggle = document.getElementById('sound-toggle');
        const volumeIcon = soundToggle.querySelector('.volume-icon');
        const volumeText = soundToggle.querySelector('.volume-text');
        
        // Initialize button state
        updateMuteButton();
        
        // Toggle mute/unmute when button is clicked
        soundToggle.addEventListener('click', function() {
            allSoundsMuted = !allSoundsMuted;
            updateMuteButton();
            updateAudioVolumes();
        });
        
        // Update mute button appearance
        function updateMuteButton() {
            if (allSoundsMuted) {
                volumeIcon.textContent = '🔇';
                volumeText.textContent = 'Unmute All Sounds';
                soundToggle.classList.add('muted');
            } else {
                volumeIcon.textContent = '🔊';
                volumeText.textContent = 'Mute All Sounds';
                soundToggle.classList.remove('muted');
            }
        }
        
        // Update actual audio volumes
        function updateAudioVolumes() {
            if (soundEffectsGain) {
                soundEffectsGain.gain.value = allSoundsMuted ? 0 : sfxVolume;
            }
        }
    }
    
    // Note: playPacmanMoveSound function has been removed as requested
    // Pac-Man only makes sound when eating dots (scoring)
    
    // Note: playDotEatSound is now the only Pac-Man sound (score sound)
    
    const originalPlayDotEatSound = playDotEatSound;
    playDotEatSound = function() {
        if (allSoundsMuted || !audioContext || !soundEffectsGain) return;
        originalPlayDotEatSound();
    };
    
    const originalPlayGhostMoveSound = playGhostMoveSound;
    playGhostMoveSound = function(ghostId) {
        if (allSoundsMuted || !audioContext || !soundEffectsGain) return;
        originalPlayGhostMoveSound(ghostId);
    };
    
    const originalPlayGhostCollisionSound = playGhostCollisionSound;
    playGhostCollisionSound = function() {
        if (allSoundsMuted || !audioContext || !soundEffectsGain) return;
        originalPlayGhostCollisionSound();
    };
    
    // Initialize volume controls when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            initVolumeControls();
        });
    } else {
        initVolumeControls();
    }
    
    // Back to top button functionality
    const backToTopButton = document.getElementById('backToTop');
    
    if (backToTopButton) {
        // Show/hide button based on scroll position
        window.addEventListener('scroll', () => {
            if (window.pageYOffset > 300) {
                backToTopButton.classList.add('show');
            } else {
                backToTopButton.classList.remove('show');
            }
        });
        
        // Scroll to top when button is clicked
        backToTopButton.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
})();



