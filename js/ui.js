/* ============ ui.js: HUD, menu e telas finais ============ */

function text(t, x, y, size, col, align = 'center') {
	ctx.font = FONT(size);
	ctx.textAlign = align;
	ctx.fillStyle = col;
	ctx.fillText(t, x, y);
}

function drawHUD() {
	// barra de vida
	ctx.strokeStyle = PAL.dark;
	ctx.lineWidth = 3;
	ctx.strokeRect(34, 34, 180, 14);
	ctx.fillStyle = PAL.dark;
	ctx.fillRect(34, 34, 180 * Math.max(0, player.hp) / 100, 14);

	// textos
	text('VIDA', 34, 70, 10, PAL.dark, 'left');
	text('FASE ' + (level + 1) + '/' + LEVELS.length, 34, 92, 10, PAL.dark, 'left');
	text(`ARMA ${weaponIdx + 1} ${WEAPONS[weaponIdx].name}`, 34, 114, 9, PAL.dark, 'left');

	text(`PONTOS ${score}`, W - 34, 46, 11, PAL.dark, 'right');
	text(`INIMIGOS ${enemies.length}`, W - 34, 70, 11, PAL.dark, 'right');
	text(`SOM ${muted ? 'OFF' : 'ON'} (M)`, W - 34, 92, 9, PAL.dark, 'right');

	// barra de vida do chefe
	const bs = enemies.find(e => e.boss);
	
	if (bs) {
		ctx.strokeStyle = PAL.dark;
		ctx.lineWidth = 3;
		ctx.strokeRect(330, 500, 300, 10);
		ctx.fillStyle = PAL.dark;
		ctx.fillRect(330, 500, 300 * bs.hp / bs.max, 10);
		
		text('CHEFE', 480, 492, 9, PAL.dark);
	}
}

function overlay(title, col, l1, l2) {
	ctx.globalAlpha = .94;
	ctx.fillStyle = PAL.dark;
	ctx.fillRect(0, 0, W, H);
	ctx.globalAlpha = 1;

	text(title, W / 2, 215, title.length > 8 ? 44 : 56, PAL.lightest);
	text(l1, W / 2, 285, 14, PAL.lightest);
	text(l2, W / 2, 340, 11, PAL.light);
	text('CLIQUE PARA JOGAR', W / 2, 430, 13, PAL.light);
}
