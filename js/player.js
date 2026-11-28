/* ============ player.js: jogador ============ */

function newPlayer() {
	return {
		x: 90,
		y: 270,
		r: 12,
		hp: 100,
		ang: 0,
		cd: 0,
		inv: 0
	}
}

function updatePlayer(dt) {
	// direção do movimento (WASD), normalizada para a diagonal não ser mais rápida
	const dx = (keys.d ? 1 : 0) - (keys.a ? 1 : 0);
	const dy = (keys.s ? 1 : 0) - (keys.w ? 1 : 0);
	const m = Math.hypot(dx, dy) || 1;

	moveObj(player, dx / m * 200 * dt, dy / m * 200 * dt);

	// mira no mouse
	player.ang = Math.atan2(mouse.y - player.y, mouse.x - player.x);

	// temporizadores
	player.cd = Math.max(0, player.cd - dt);
	player.inv = Math.max(0, player.inv - dt);

	if (mouse.down) {
		shoot();
	}
}

function drawPlayer() {
	const p = player;

	ctx.save();
	ctx.translate(p.x, p.y);
	ctx.rotate(p.ang);

	// pisca enquanto está invulnerável
	ctx.globalAlpha = p.inv > 0 && Math.floor(p.inv * 20) % 2 ? .4 : 1;

	// arma e corpo
	ctx.fillStyle = PAL.dark;
	ctx.fillRect(6, -3, 20, 6);
	ctx.fillRect(-12, -12, 24, 24);

	// visor
	ctx.fillStyle = PAL.lightest;
	ctx.fillRect(2, -8, 6, 4);
	ctx.fillRect(2, 4, 6, 4);

	ctx.restore();
}
