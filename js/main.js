/* ============ main.js: setup e estado ============ */

const cv = document.getElementById('game');
const ctx = cv.getContext('2d');

const W = 960;
const H = 540;

const keys = {};
const mouse = { x: 480, y: 270, down: false };

let state = 'menu';
let stateT = 0;
let player, enemies, bullets, parts, score;
let level = 0;

function clamp(v, a, b) {
	return Math.max(a, Math.min(b, v));
}

function FONT(s) {
	return `${s}px 'Press Start 2P', monospace`;
}


/* ============ main.js: game loop ============ */

function start() {
	level = 0;
	score = 0;
	weaponIdx = 0;
	player = newPlayer();

	loadLevel();
}

function loadLevel() {
	setPalette(LEVELS[level].pal);
	walls = [...BORDER, ...LEVELS[level].walls];
	enemies = newEnemies();
	bullets = [];
	parts = [];

	player.x = 90;
	player.y = 270;
	player.inv = 1;

	state = 'play';
	stateT = 0;

	sfx('start');
}

function update(dt) {
	stateT += dt;

	if (state !== 'play') {
		return;
	}

	updatePlayer(dt);
	updateEnemies(dt);
	updateCombat(dt);

	if (player.hp <= 0) {
		state = 'lose';
		stateT = 0;

		sfx('lose');
	} else if (!enemies.length) {
		state = level >= LEVELS.length - 1 ? 'win' : 'next';
		stateT = 0;

		sfx(state);
	}
}

function draw() {
	drawMap();

	if (state !== 'menu') {
		drawEnemies();
		
		if (state !== 'lose') {
			drawPlayer();
		}

		drawCombat();
	}

	if (state === 'play') {
		drawHUD();
	} else if (state === 'menu') {
		overlay('PIXEL RUNNER', '', 'Elimine todos: 4 fases e um chefe', 'WASD move  ·  mouse mira  ·  clique atira  ·  1 2 3 troca de arma');
	} else if (state === 'next') {
		overlay('FASE ' + (level + 1) + ' LIMPA', '', `Pontos: ${score}`, 'Você recupera 30 de vida');
	} else if (state === 'win') {
		overlay('VITÓRIA', '', `Pontos: ${score}`, 'Você derrotou o chefe!');
	} else {
		overlay('GAME OVER', '#ff2a8a', `Pontos: ${score}`, `Parou na fase ${level + 1}`);
	}
}

let last = performance.now();

function loop(t) {
	const dt = Math.min(.05, (t - last) / 1000);
	last = t;

	update(dt);
	draw();
	requestAnimationFrame(loop);
}

// clique ou Enter: inicia, avança de fase ou recomeça
function act() {
	if (state === 'menu') {
		start();
	} else if (state === 'next' && stateT > .6) {
		level++;
		player.hp = Math.min(100, player.hp + 30);

		loadLevel();
	} else if ((state === 'win' || state === 'lose') && stateT > .6) {
		start();
	}
}


/* ============ main.js: entrada (teclado e mouse) ============ */

addEventListener('keydown', e => {
	initAudio();

	const k = e.key.toLowerCase();
	keys[k] = true;

	if (k === 'enter') {
		act();
	}

	if (k === '1' || k === '2' || k === '3') {
		setWeapon(+k - 1);
	}

	if (k === 'm') {
		toggleMute();
	}
});

addEventListener('keyup', e => {
	keys[e.key.toLowerCase()] = false;
});

function setMouse(e) {
	const r = cv.getBoundingClientRect();

	mouse.x = (e.clientX - r.left) * W / r.width;
	mouse.y = (e.clientY - r.top) * H / r.height;
}

cv.addEventListener('mousemove', setMouse);

cv.addEventListener('mousedown', e => {
	initAudio();
	setMouse(e);

	mouse.down = true;
	
	act();
});

addEventListener('mouseup', () => {
	mouse.down = false;
});


/* ============ main.js: inicialização ============ */

player = newPlayer();

setPalette(LEVELS[0].pal);

walls = [...BORDER, ...LEVELS[0].walls];
enemies = newEnemies();
bullets = [];
parts = [];
score = 0;

requestAnimationFrame(loop);
