/* ============ enemies.js: inimigos ============ */

// cada fase: cores (pal), obstáculos, vida e velocidade dos inimigos, posições [x,y] (true = chefe)
// pal: dark = paredes e contornos, mid = inimigos, light = grade, lightest = chão
const LEVELS = [
	{
		pal: {
			dark: '#0f380f',
			mid: '#306230',
			light: '#8bac0f',
			lightest: '#9bbc0f'
		}, // verde
		walls: L1_BLOCKS,
		hp: 1,
		speed: 70,
		spawns: [
			[420, 100],
			[420, 440],
			[600, 270],
			[800, 100],
			[800, 440],
			[880, 270]
		]
	},
	{
		pal: {
			dark: '#0b1f3a',
			mid: '#2f5f9e',
			light: '#9cc3e6',
			lightest: '#b4d4f0'
		}, // azul
		walls: [
			[200, 120, 30, 120],
			[200, 300, 30, 120],
			[460, 60, 30, 140],
			[460, 340, 30, 140],
			[700, 200, 120, 30],
			[700, 320, 120, 30]
		],
		hp: 1,
		speed: 90,
		spawns: [
			[350, 100],
			[350, 440],
			[560, 270],
			[600, 100],
			[600, 440],
			[780, 270],
			[880, 100],
			[880, 440]
		]
	},
	{
		pal: {
			dark: '#3b1a08',
			mid: '#a8531a',
			light: '#e0b878',
			lightest: '#efcb90'
		}, // laranja
		walls: [
			[260, 100, 30, 30],
			[260, 410, 30, 30],
			[420, 200, 30, 140],
			[580, 100, 30, 30],
			[580, 410, 30, 30],
			[740, 200, 30, 140],
			[840, 100, 60, 30],
			[840, 410, 60, 30]
		],
		hp: 2,
		speed: 100,
		spawns: [
			[350, 270],
			[520, 60],
			[520, 480],
			[520, 270],
			[680, 100],
			[680, 440],
			[680, 270],
			[820, 200],
			[820, 340],
			[900, 270]
		]
	},
	{
		pal: {
			dark: '#1f0a33',
			mid: '#7a2f7a', 
			light: '#c9a0d0',
			lightest: '#dbb8e0'
		}, // roxo (chefe)
		walls: [
			[300, 150, 40, 40],
			[300, 350, 40, 40],
			[620, 150, 40, 40],
			[620, 350, 40, 40]
		],
		hp: 2,
		speed: 100,
		spawns: [
			[800, 270, true],
			[600, 60],
			[600, 480],
			[450, 270]
		]
	}
];

function newEnemies() {
	const L = LEVELS[level];

	return L.spawns.map(([x, y, boss]) => {
		if (boss) {
			return {
				x,
				y,
				r: 28,
				hp: 25,
				max: 25,
				speed: 70,
				boss: true,
				atk: 0,
				t: 2
			};
		}

		return {
			x,
			y,
			r: 12,
			hp: L.hp,
			max: L.hp,
			speed: L.speed,
			atk: 0
		};
	});
}

function updateEnemies(dt) {
	for (const e of enemies) {
		// gira em direção ao jogador
		const a = Math.atan2(player.y - e.y, player.x - e.x);

		e.ang = a;
		e.atk = Math.max(0, e.atk - dt);

		let sp = e.speed;

		if (e.boss) {
			const wasCharging = e.t < 0;

			e.t -= dt;

			if (e.t < -.6) {
				e.t = 2.5;
			}

			if (e.t < 0) {
				sp = 300; // chefe dá investidas

				if (!wasCharging) {
					sfx('dash');
				}
			}
		}

		moveObj(e, Math.cos(a) * sp * dt, Math.sin(a) * sp * dt);

		// afasta inimigos que estão sobrepostos
		for (const o of enemies) {
			if (o === e) {
				continue;
			}

			const ox = e.x - o.x;
			const oy = e.y - o.y;
			const d = Math.hypot(ox, oy);

			if (d > 0 && d < 24) {
				e.x += ox / d * 50 * dt;
				e.y += oy / d * 50 * dt;
			}
		}

		// dano ao encostar no jogador
		if (Math.hypot(player.x - e.x, player.y - e.y) < e.r + player.r + 2 && player.inv === 0) {
			player.hp -= e.boss ? 35 : 20;
			player.inv = .8;
			
			burst(player.x, player.y, 12, PAL.dark);
			sfx('hurt');
		}
	}
}

function drawEnemies() {
	for (const e of enemies) {
		ctx.save();
		ctx.translate(e.x, e.y);
		ctx.rotate(e.ang);
		ctx.scale(e.r / 12, e.r / 12);

		// inimigos resistentes (e o chefe) ficam mais escuros enquanto não foram atingidos
		const dk = e.max > 1 && (e.boss || e.hp === e.max);

		// corpo
		ctx.fillStyle = dk ? PAL.dark : PAL.mid;
		ctx.fillRect(-11, -11, 22, 22);
		ctx.strokeStyle = PAL.dark;
		ctx.lineWidth = 3;
		ctx.strokeRect(-11, -11, 22, 22);

		// olhos
		ctx.fillStyle = dk ? PAL.lightest : PAL.dark;
		ctx.fillRect(3, -7, 5, 5);
		ctx.fillRect(3, 2, 5, 5);

		ctx.restore();
	}
}
