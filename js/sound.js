/* ============ sound.js: efeitos sonoros (Web Audio, sem arquivos) ============ */

let audioCtx = null;
let master = null;
let noiseBuf = null;
let muted = false;
const lastPlayed = {};

// o navegador só libera o áudio depois de um clique ou tecla, então
// isto é chamado nos eventos de entrada (veja main.js)
function initAudio() {
	if (audioCtx) {
		if (audioCtx.state === 'suspended') {
			audioCtx.resume();
		}

		return;
	}

	const AC = window.AudioContext || window.webkitAudioContext;

	if (!AC) {
		return;
	}

	audioCtx = new AC();
	master = audioCtx.createGain();
	master.gain.value = .6;
	master.connect(audioCtx.destination);
}

function toggleMute() {
	muted = !muted;
}

// nota simples; "slide" faz a frequência deslizar até esse valor
function tone(freq, dur, type = 'square', vol = .15, slide = null, delay = 0) {
	const t0 = audioCtx.currentTime + delay;
	const osc = audioCtx.createOscillator();
	const g = audioCtx.createGain();

	osc.type = type;
	osc.frequency.setValueAtTime(freq, t0);
	
	if (slide) {
		osc.frequency.exponentialRampToValueAtTime(slide, t0 + dur);
	}

	g.gain.setValueAtTime(vol, t0);
	g.gain.exponentialRampToValueAtTime(.001, t0 + dur);

	osc.connect(g);
	g.connect(master);
	osc.start(t0);
	osc.stop(t0 + dur);
}

// ruído (explosões, disparos); "cutoff" deixa o som mais grave ou mais agudo
function noise(dur, vol = .2, cutoff = 2000, delay = 0) {
	if (!noiseBuf) {
		noiseBuf = audioCtx.createBuffer(1, audioCtx.sampleRate, audioCtx.sampleRate);
		
		const data = noiseBuf.getChannelData(0);

		for (let i = 0; i < data.length; i++) {
			data[i] = Math.random() * 2 - 1;
		}
	}

	const t0 = audioCtx.currentTime + delay;
	const src = audioCtx.createBufferSource();
	const filt = audioCtx.createBiquadFilter();
	const g = audioCtx.createGain();

	src.buffer = noiseBuf;
	filt.type = 'lowpass';
	filt.frequency.value = cutoff;

	g.gain.setValueAtTime(vol, t0);
	g.gain.exponentialRampToValueAtTime(.001, t0 + dur);

	src.connect(filt);
	filt.connect(g);
	g.connect(master);
	src.start(t0);
	src.stop(t0 + dur);
}

// toca uma sequência de notas, uma depois da outra
function melody(notes, step, type = 'square', vol = .1) {
	notes.forEach((f, i) => tone(f, step * 1.4, type, vol, null, i * step));
}

const SOUNDS = {
	shoot() {
		tone(900, .09, 'square', .08, 200);
	},

	shotgun() {
		noise(.2, .3, 1800);
		tone(160, .15, 'sawtooth', .12, 50);
	},

	pierce() {
		tone(1400, .18, 'sawtooth', .07, 250);
		tone(700, .18, 'square', .05, 120);
	},

	hit() {
		tone(260, .06, 'square', .08, 120);
	},

	kill() {
		noise(.25, .2, 1200);
		tone(400, .22, 'triangle', .15, 60);
	},

	bossKill() {
		noise(.9, .35, 900);
		tone(200, .9, 'sawtooth', .18, 30);
		tone(100, .9, 'square', .12, 25);
	},

	hurt() {
		tone(220, .25, 'sawtooth', .16, 50);
		noise(.12, .15, 1500);
	},

	dash() {
		tone(120, .3, 'sawtooth', .12, 400);
	},

	switch() {
		melody([600, 900], .05);
	},

	start() {
		melody([440, 660, 880], .08);
	},

	next() {
		melody([523, 659, 784, 1047], .1);
	},

	win() {
		melody([523, 659, 784, 1047, 784, 1047, 1319], .12);
	},

	lose() {
		melody([440, 370, 311, 247], .18, 'triangle', .14);
	}
};

function sfx(name) {
	if (!audioCtx || muted || !SOUNDS[name]) {
		return;
	}

	// evita tocar o mesmo som várias vezes quase ao mesmo tempo (ex.: vários tiros do leque)
	const now = audioCtx.currentTime;

	if (now - (lastPlayed[name] ?? -1) < .04) {
		return;
	}

	lastPlayed[name] = now;

	SOUNDS[name]();
}
