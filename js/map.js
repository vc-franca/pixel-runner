/* ============ map.js: cenário e colisão ============ */

// cada parede: [x, y, largura, altura]
const BORDER = [
	[0, 0, 960, 20],
	[0, 520, 960, 20],
	[0, 0, 20, 540],
	[940, 0, 20, 540]
];

let walls = BORDER; // paredes da fase atual (borda + obstáculos)

// paleta da fase atual: 4 tons (a de cada fase fica em LEVELS[n].pal, em enemies.js)
const PAL = {
	dark: '#0f380f',
	mid: '#306230',
	light: '#8bac0f',
	lightest: '#9bbc0f'
};

// troca a paleta do jogo e também as cores da página (moldura e textos)
function setPalette(pal) {
	Object.assign(PAL, pal);

	const root = document.documentElement.style;

	root.setProperty('--bg', PAL.mid);
	root.setProperty('--md', PAL.mid);
	root.setProperty('--dk', PAL.dark);
	root.setProperty('--ink', PAL.lightest);
	root.setProperty('--lt', PAL.light);
	root.setProperty('--dim', PAL.light);

	cv.style.background = PAL.lightest;
}

const L1_BLOCKS = [
	[260, 150, 80, 30],
	[260, 360, 80, 30],
	[460, 230, 40, 80],
	[640, 120, 30, 100],
	[640, 330, 30, 100],
	[780, 230, 80, 30]
];

function drawMap() {
	// chão
	ctx.fillStyle = PAL.lightest;
	ctx.fillRect(0, 0, W, H);

	// grade
	ctx.strokeStyle = PAL.light;
	ctx.lineWidth = 2;

	for (let x = 0; x <= W; x += 40) {
		ctx.beginPath();
		ctx.moveTo(x, 0);
		ctx.lineTo(x, H);
		ctx.stroke();
	}

	for (let y = 0; y <= H; y += 40) {
		ctx.beginPath();
		ctx.moveTo(0, y);
		ctx.lineTo(W, y);
		ctx.stroke();
	}

	// paredes
	ctx.fillStyle = PAL.dark;
	ctx.strokeStyle = PAL.mid;
	ctx.lineWidth = 4;

	walls.forEach(([x, y, w, h]) => {
		ctx.fillRect(x, y, w, h);
		ctx.strokeRect(x, y, w, h);
	});
}

// empurra o objeto (círculo) para fora das paredes
function pushOut(o) {
	for (const [x, y, w, h] of walls) {
		const cx = clamp(o.x, x, x + w);
		const cy = clamp(o.y, y, y + h);

		let dx = o.x - cx;
		let dy = o.y - cy;
		
		const d = Math.hypot(dx, dy);

		if (d < o.r) {
			if (d === 0) {
				dx = 1;
				dy = 0;
			} else {
				dx /= d;
				dy /= d;
			}

			o.x += dx * (o.r - d);
			o.y += dy * (o.r - d);
		}
	}
}

// move em X e depois em Y, para deslizar pela parede em vez de travar
function moveObj(o, dx, dy) {
	o.x += dx;
	pushOut(o);

	o.y += dy;
	pushOut(o);
}

function inWall(x, y) {
	return walls.some(([a, b, w, h]) => {
		return x > a && x < a + w && y > b && y < b + h;
	});
}
