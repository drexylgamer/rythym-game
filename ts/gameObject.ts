var mouseIsDown = false;

class JumpDirection {
	static UP = "0"
	static DOWN = "1"
	static NONE = "2"
}

class Vector2 {
	constructor(public x: number, public y: number) {
		this.x = x;
		this.y = y;
	}
}

class GameObject {
	constructor(public y: number, public width: number, public height: number) {
		this.y = y;
		this.width = width;
		this.height = height;
	}
}

class RenderableObject extends GameObject {
	image: HTMLImageElement;
	constructor(y: number, width: number, height: number, imageSrc: string) {
		super(y, width, height);
		this.image = new Image();
		this.image.src = imageSrc;
	}
	draw(ctx: CanvasRenderingContext2D, parent: GameChunk) {
		ctx.drawImage(this.image, parent.x, canvas.height/2-this.y, this.width, this.height);
	}
}

class HazardObject extends RenderableObject {
    // You can add custom properties if needed
}

class PlayableCharacter {
	velocityY: number = 0;
	isNegative: boolean = false;
	x: number;
	y: number;
	width: number;
	height: number;
	image: HTMLImageElement;
	maxSpeed: number = 15;
	jumpDirection: string = JumpDirection.NONE;
	gravity: number = 1;
	applygravity: boolean = true;
	prevY: number = 0;
	prevX: number = 0;
	constructor(x: number, y: number, width: number, height: number, imageSrc: string) {
		this.x = x;
		this.y = y;
		this.width = width;
		this.height = height;
		this.image = new Image();
		this.image.src = imageSrc;
		this.isNegative = false;
	}
	update(level: Level) {
		this.prevY = this.y;
		this.prevX = this.x;
		this.isNegative = this.y > (canvas.height / 2);

		if (this.isNegative && this.y < (canvas.height / 2) + 25) {
			this.jumpDirection = JumpDirection.DOWN;
		} else if (!this.isNegative && this.y > (canvas.height / 2) - 25) {
			this.jumpDirection = JumpDirection.UP;
		} else {
			this.jumpDirection = JumpDirection.NONE;
		}
		if (mouseIsDown) {
			this.jump();
		}
		
		if (this.velocityY > this.maxSpeed) this.velocityY = this.maxSpeed;
		if (this.velocityY < -this.maxSpeed) this.velocityY = -this.maxSpeed;
		//
		this.x = canvas.width / 2 - this.width / 2;
		this.y += this.velocityY;
		if (this.applygravity) {
			this.applyGravity();
		}
		const collision = this.checkCollision(level);
		console.log(collision);
		if (collision === 'hazard') {
				// Player dies if touches hazard
				location.reload();
				return;
		} else if (collision === 'side') {
				// Player dies if hits side
				location.reload();
				return;
		} else if (collision === 'top') {
				// Landed on top, allow jump and stop gravity
				if (this.isNegative) {
					this.applygravity = true;
					this.jumpDirection = JumpDirection.UP;
				} else {
					this.applygravity = false;
					this.jumpDirection = JumpDirection.NONE;
				}
		} else if (collision === 'bottom') {
				if (this.isNegative) {
					this.applygravity = false;
					this.jumpDirection = JumpDirection.DOWN;
				} else {
					this.applygravity = true;
					this.jumpDirection = JumpDirection.NONE;
				}
		} else {
				// No collision, apply gravity
				this.applygravity = true;
		}

	}
	jump() {
		if (this.jumpDirection != JumpDirection.NONE) {
			this.velocityY = this.jumpDirection == JumpDirection.DOWN ? this.maxSpeed * 10 : -this.maxSpeed * 10;
		}
	}
	applyGravity() {
		this.velocityY += this.isNegative ? -this.gravity : this.gravity;
	}
	draw(ctx: CanvasRenderingContext2D) {
		ctx.drawImage(this.image, this.x, this.y, this.width, this.height);
	}
		/**
		 * Returns 'none', 'top', 'bottom', or 'side' for collision type
		 */
		checkCollision(level: Level): 'none' | 'top' | 'bottom' | 'side' | 'hazard' {
			for (const chunk of level.objects) {
				for (const obj of chunk.objects) {
					// Calculate object's position on canvas
					const objX = chunk.x;
					const objY = canvas.height / 2 - obj.y;
					// Hazard check
					if (obj instanceof HazardObject) {
						if (
							this.x < objX + obj.width &&
							this.x + this.width > objX &&
							this.y < objY + obj.height &&
							this.y + this.height > objY
						) {
							return "hazard";
						}
					}

					// AABB collision detection
					if (
						this.x < objX + obj.width &&
						this.x + this.width > objX &&
						this.y < objY + obj.height &&
						this.y + this.height > objY
					) {
						const objTop = objY;
						const objBottom = objY + obj.height;
						// Top collision (landing)
						if (
							this.prevY + this.height <= objTop &&
							this.y + this.height >= objTop &&
							this.x + this.width > objX &&
							this.x < objX + obj.width
						) {
							this.y = objTop - this.height;
							this.velocityY = 0;
							return 'top';
						}
						// Bottom collision (hitting from below) with larger tolerance
						const tolerance = 5;
						if (
							this.velocityY < 0 &&
							this.prevY >= objBottom - tolerance &&
							this.y <= objBottom + tolerance &&
							this.x + this.width > objX &&
							this.x < objX + obj.width
						) {
							this.y = objBottom;
							this.velocityY = 0;
							return 'bottom';
						}
						// Side collision: check if horizontal movement is greater than vertical movement
						const dx = this.x - this.prevX;
						const dy = this.y - this.prevY;
						if (
							Math.abs(dx) > Math.abs(dy) && // moving more horizontally than vertically
							(
								(dx > 0 && this.prevX + this.width <= objX) || // moving right into block
								(dx < 0 && this.prevX >= objX + obj.width)     // moving left into block
							)
						) {
							if (dx > 0) this.x = objX - this.width;
							else this.x = objX + obj.width;
							return 'side';
						}
						// If not a clear side, treat as no collision
						return 'none';
					}
				}
			}
			return 'none';
		}
}

class StaticObject extends RenderableObject {
   constructor(y: number, width: number, height: number, imageSrc: string) {
	   super(y, width, height, imageSrc);
   }
}