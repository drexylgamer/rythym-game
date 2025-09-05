class GameChunk {
	objects: RenderableObject[] = [];
	x: number;
	constructor(public id: number, objects: RenderableObject[]) {
		this.id = id;
		this.objects = objects;
		this.x=canvas.width + (this.id * 64);
	}
}

class Level {
	objects: GameChunk[] = [];
	music: HTMLAudioElement;
	constructor(public name: string, objects: GameChunk[], public musicSrc: string) {
		this.name = name;
		this.objects = objects;
		this.music = new Audio(musicSrc);
	}

	render(ctx: CanvasRenderingContext2D) {
		this.objects.forEach(chunk => {
			chunk.objects.forEach(obj => {
				obj.draw(ctx, chunk);
			})
		})
	}
	move(deltaX: number) {
		this.objects.forEach(chunk => {
			chunk.x += deltaX;
		})
	}
}