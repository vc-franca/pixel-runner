/* ============ combat.js: armas, tiros e partículas ============ */

// tipos de tiro (troque com as teclas 1, 2 e 3)
//   pellets: projéteis por disparo   spread: abertura do leque (radianos)
//   life: tempo de vida do projétil  pierce: atravessa os inimigos
const WEAPONS = [
	{
		name: 'NORMAL',
		cd: .25,
		speed: 700,
		w: 6,
		h: 6,
		dmg: 1,
		pellets: 1,
		spread: 0,
		life: 2,
		pierce: false,
		sound: 'shoot'
	},
	{
		name: 'ESPINGARDA',
		cd: .7,
		speed: 600,
		w: 4,
		h: 4,
		dmg: 1,
		pellets: 5,
		spread: .6,
		life: .35,
		pierce: false,
		sound: 'shotgun'
	},
	{
		name: 'PERFURANTE',
		cd: .5,
		speed: 1000,
		w: 22,
		h: 4,
		dmg: 2,
		pellets: 1,
		spread: 0,
		life: 2,
		pierce: true,
		sound: 'pierce'
	}
];

let weaponIdx = 0;

function setWeapon(i) {
	if (i === weaponIdx || !WEAPONS[i]) {
		return;
	}

	weaponIdx = i;

	sfx('switch');
}

function shoot() {
	const p = player;

	if (p.cd > 0) {
		return;
	}

	const wp = WEAPONS[weaponIdx];
	p.cd = wp.cd;

	for (let i = 0; i < wp.pellets; i++) {
		// espalha os projéteis em leque (com um pouco de aleatoriedade)
		let a = p.ang;

		if (wp.pellets > 1) {
			a += (i / (wp.pellets - 1) - .5) * wp.spread + (Math.random() - .5) * .08;
		}

		bullets.push({
			x: p.x + Math.cos(a) * 26,
			y: p.y + Math.sin(a) * 26,
			vx: Math.cos(a) * wp.speed,
			vy: Math.sin(a) * wp.speed,
			ang: a,
			w: wp.w,
			h: wp.h,
			dmg: wp.dmg,
			life: wp.life,
			pierce: wp.pierce,
			hit: [] // inimigos já atingidos (para o tiro perfurante não bater duas vezes no mesmo)
		});
	}

	sfx(wp.sound);
}

function burst(x, y, n, color) {
	for (let i = 0; i < n; i++) {
		const a = Math.random() * 6.283;
		const s = Math.random() * 220;

		parts.push({
			x,
			y,
			vx: Math.cos(a) * s,
			vy: Math.sin(a) * s,
			life: .5,
			color
		});
	}
}

// testa se o tiro acertou algum inimigo e aplica o dano
function hitEnemies(b) {
	for (const e of enemies) {
		if (e.dead || b.hit.includes(e)) {
			continue;
		}

		if (Math.hypot(e.x - b.x, e.y - b.y) >= e.r + 3) {
			continue;
		}

		e.hp -= b.dmg;

		if (e.hp <= 0) {
			e.dead = true;
			score += e.boss ? 1000 : 100;

			burst(e.x, e.y, e.boss ? 60 : 20, PAL.mid);
			sfx(e.boss ? 'bossKill' : 'kill');
		} else {
			burst(b.x, b.y, 6, PAL.mid);
			sfx('hit');
		}

		// tiro comum some ao acertar; o perfurante continua e lembra quem já atingiu
		if (!b.pierce) {
			b.dead = true;

			return;
		}

		b.hit.push(e);
	}
}

function updateCombat(dt) {
	// tiros: movem, batem em paredes e acertam inimigos
	for (const b of bullets) {
		b.life -= dt;

		if (b.life <= 0) {
			b.dead = true;

			continue;
		}

		// move em passos curtos, para tiros rápidos não atravessarem inimigos nem paredes
		const steps = Math.ceil(Math.hypot(b.vx, b.vy) * dt / 8);

		for (let s = 0; s < steps && !b.dead; s++) {
			b.x += b.vx * dt / steps;
			b.y += b.vy * dt / steps;

			if (inWall(b.x, b.y)) {
				b.dead = true;

				break;
			}

			hitEnemies(b);
		}
	}

	bullets = bullets.filter(b => !b.dead);
	enemies = enemies.filter(e => !e.dead);

	// partículas
	for (const p of parts) {
		p.x += p.vx * dt;
		p.y += p.vy * dt;

		p.life -= dt;
	}
	
	parts = parts.filter(p => p.life > 0);
}

function drawCombat() {
	bullets.forEach(b => {
		ctx.fillStyle = PAL.dark;

		if (b.w === b.h) {
			// tiro quadrado (normal e espingarda)
			ctx.fillRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h);
		} else {
			// tiro comprido (perfurante): girado na direção do disparo, com miolo claro
			ctx.save();
			ctx.translate(b.x, b.y);
			ctx.rotate(b.ang);
			ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
			ctx.fillStyle = PAL.lightest;
			ctx.fillRect(-b.w / 2 + 4, -1, b.w - 8, 2);
			ctx.restore();
		}
	});

	parts.forEach(p => {
		ctx.globalAlpha = p.life * 2;
		ctx.fillStyle = p.color;
		ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
	});

	ctx.globalAlpha = 1;
}
