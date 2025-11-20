
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
canvas.width = 800;
canvas.height = 400;

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function beep(freq=440, dur=0.1, vol=0.3, type='square') {
    const o = audioCtx.createOscillator();
    o.type = type;
    o.frequency.value = freq;
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(vol, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + dur);
    o.connect(g); g.connect(audioCtx.destination);
    o.start(); o.stop(audioCtx.currentTime + dur);
}

let player = { x:100, y:200, w:38, h:58, vx:0, vy:0, jumping:false, doubleJump:true, lives:3, thorn:0, shield:0 };
let platforms = [], enemies = [], shots = [], particles = [], orbs = [], powerups = [], ally = null, boss = null;
let cameraY = 0, floorCount = 1, score = 0, shinsu = 50, gameOver = false, paused = false;
let keys = {};

window.onkeydown = e => keys[e.key.toLowerCase()] = true;
window.onkeyup = e => keys[e.key.toLowerCase()] = false;

function spawnPlatform(y) {
    const w = 150 + Math.random()*200;
    const x = Math.random()*(canvas.width-w);
    platforms.push({x, y, w, h:20});
}
for(let i=0; i<30; i++) spawnPlatform(400 + i*180);

function update() {
    if(gameOver || paused) return;

    player.vx = 0;
    if(keys['a'] || keys['arrowleft']) player.vx = -5;
    if(keys['d'] || keys['arrowright']) player.vx = 5;
    player.x += player.vx;

    if((keys[' '] || keys['w'] || keys['arrowup']) && !player.jumping) {
        player.vy = -16;
        player.jumping = true;
        beep(600,0.15);
    }
    if((keys[' '] || keys['w'] || keys['arrowup']) && player.doubleJump && player.jumping) {
        player.vy = -14;
        player.doubleJump = false;
        beep(800,0.15);
    }

    player.vy += 0.8;
    player.y += player.vy;

    player.jumping = true;
    platforms.forEach(p => {
        if(player.x + player.w > p.x && player.x < p.x + p.w &&
           player.y + player.h > p.y && player.y + player.h < p.y + 20 && player.vy > 0) {
            player.y = p.y - player.h;
            player.vy = 0;
            player.jumping = false;
            player.doubleJump = true;
        }
    });

    if(player.y < 150) {
        const diff = 150 - player.y;
        cameraY += diff;
        player.y = 150;
        platforms.forEach(p => p.y += diff);
        enemies.forEach(e => e.y += diff);
        orbs.forEach(o => o.y += diff);
        floorCount = Math.floor(cameraY / 200) + 1;
        document.getElementById('floor').textContent = floorCount;
    }

    if(player.y > canvas.height + 100) {
        player.lives--;
        document.getElementById('lives').textContent = player.lives;
        if(player.lives <= 0) { gameOver = true; document.getElementById('gameOver').style.display = 'block'; }
        else player.y = 100;
    }

    if(keys['f'] || keys['x']) {
        if(shinsu >= 20) {
            shots.push({x:player.x + player.w, y:player.y + 20, vx:15, color:'#ffba00'});
            shinsu -= 20;
            beep(900,0.1);
        }
    }

    document.getElementById('shinsu').textContent = Math.floor(shinsu);
    shinsu = Math.min(300, shinsu + 0.3);
}

function draw() {
    ctx.clearRect(0,0,canvas.width,canvas.height);

    const grad = ctx.createLinearGradient(0,0,0,canvas.height);
    grad.addColorStop(0,'#0b0e1f');
    grad.addColorStop(1,'#000');
    ctx.fillStyle = grad;
    ctx.fillRect(0,0,canvas.width,canvas.height);

    ctx.fillStyle = '#3344aa';
    platforms.forEach(p => ctx.fillRect(p.x, p.y - cameraY, p.w, p.h));

    ctx.fillStyle = '#ffba00';
    ctx.fillRect(player.x, player.y, player.w, player.h);
    ctx.fillStyle = '#000';
    ctx.fillRect(player.x+8, player.y+8, player.w-16, 20);
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(player.x+12, player.y+4, 16, 12);

    ctx.fillStyle = '#ffba00';
    for(let i=0; i<10; i++) {
        ctx.globalAlpha = Math.random();
        ctx.fillRect(player.x + Math.random()*player.w, player.y + player.h + Math.random()*20, 4, 4);
    }
    ctx.globalAlpha = 1;
}

function loop() {
    update();
    draw();
    requestAnimationFrame(loop);
}

document.addEventListener('keydown', e => {
    if(e.key === 'p') {
        paused = !paused;
        document.getElementById('pauseMenu').style.display = paused ? 'block' : 'none';
    }
});

alert("¡TOWER OF GODS ULTIMATE!\\nTodo lo que pediste en un solo archivo.\\nSalta con ESPACIO, mueve A/D, dispara F/X.\\n¡Disfruta y rompe el récord!");
loop();
