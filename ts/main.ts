const canvas = document.getElementById("myCanvas") as HTMLCanvasElement;
const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
let gameloop: boolean = false;
let drawhomescreen: boolean = true;
let listenersAdded: boolean = false;

function resizeCanvas() {
	canvas.width = window.innerWidth;
	canvas.height = window.innerHeight;
	ctx.fillStyle = "black";
	ctx.fillRect(0, 0, canvas.width, canvas.height);

};

function drawCenterLine() {
	ctx.strokeStyle = "white";
	ctx.beginPath();
	ctx.moveTo(0, canvas.height/2+25);
	ctx.lineTo(canvas.width, canvas.height/2+25);
	ctx.stroke();
}
resizeCanvas();

function generateGameChunk(id: number, a: number, b: number, c: number, d: string="assets/block/block.png"): GameChunk {
	return new GameChunk(id, [
		new RenderableObject(
			a, b, c, d
		),
	]);
}

function generateHazardousGameChunk(id: number, a: number, b: number, c: number, d: string="assets/block/spike.png"): GameChunk {
	return new GameChunk(id, [
		new HazardObject(
			a, b, c, d
		),
	]);
}

// ################################################
// LEVELS
// ################################################

const LEVEL_1 = new Level(
	"Level 1",
	[
		generateHazardousGameChunk(0, -128, 64, 64),
		generateHazardousGameChunk(2, 128, 64, 64),
		generateHazardousGameChunk(4, 128, 64, 64),
		generateHazardousGameChunk(7, -128, 64, 64),
		generateHazardousGameChunk(9.5, 128, 64, 64),
		generateGameChunk(12.5, 0, 96, 96),
		generateHazardousGameChunk(13, 128, 96, 96),
		generateHazardousGameChunk(14, 0, 48, 48),
		generateHazardousGameChunk(16.5, 0, 32, 32),
		generateHazardousGameChunk(18.5, -128, 96, 96)
],
	"assets/music/Project_15.mp3"
);

// ################################################
// MAIN GAMELOOP
// ################################################

const player = new PlayableCharacter(canvas.width/2, canvas.height/2+25, 50, 50, "assets/player/player.png");

function gameLoop() {
	if(!gameloop) {
		drawhomescreen = true;
		drawhomeScreen();
		return;
	}
	resizeCanvas();
	ctx.imageSmoothingEnabled = false;
	LEVEL_1.move(-5);
	LEVEL_1.render(ctx)
	player.update(LEVEL_1);
	player.draw(ctx);
	drawCenterLine();
	requestAnimationFrame(gameLoop);
	
}


function startGameLoop() {
    gameloop = true;
    drawhomescreen = false; // <-- add this line
    listenersAdded = false;
    window.removeEventListener("keydown", startGameLoop);
    window.removeEventListener("click", startGameLoop);
		LEVEL_1.music.play();
    gameLoop();
}

addEventListener("escape", () => {
    gameloop = false;
    drawhomescreen = true;
    listenersAdded = false; // <-- add this line
    drawhomeScreen();
});

function drawhomeScreen() {
    if (!drawhomescreen) {
        return; // This will stop the loop when the game starts
    }
    resizeCanvas();
    ctx.fillStyle = "white";
    ctx.font = "48px Arial";
    ctx.textAlign = "center";
    ctx.fillText("Welcome to Rhythm Game!", canvas.width / 2, canvas.height / 2 - 50);
    ctx.font = "32px Arial";
    ctx.fillText("Press any key to start", canvas.width / 2, canvas.height / 2 + 20);
    if (!listenersAdded) {
        window.addEventListener("keydown", startGameLoop, { once: true });
        window.addEventListener("click", startGameLoop, { once: true });
        listenersAdded = true;
    }
		LEVEL_1.music.pause();
		LEVEL_1.music.currentTime = 0;
    requestAnimationFrame(drawhomeScreen);
}
drawhomeScreen();