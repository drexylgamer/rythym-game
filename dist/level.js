"use strict";
class GameChunk {
    constructor(id, objects) {
        this.id = id;
        this.objects = [];
        this.id = id;
        this.objects = objects;
        this.x = canvas.width + (this.id * 64);
    }
}
class Level {
    constructor(name, objects, musicSrc) {
        this.name = name;
        this.musicSrc = musicSrc;
        this.objects = [];
        this.name = name;
        this.objects = objects;
        this.music = new Audio(musicSrc);
    }
    render(ctx) {
        this.objects.forEach(chunk => {
            chunk.objects.forEach(obj => {
                obj.draw(ctx, chunk);
            });
        });
    }
    move(deltaX) {
        this.objects.forEach(chunk => {
            chunk.x += deltaX;
        });
    }
}
