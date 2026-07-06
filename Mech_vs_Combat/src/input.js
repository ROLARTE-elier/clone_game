class InputManager {
  constructor() {
    this.keys = {};
    this.keysPressed = {};
    this.init();
  }

  init() {
    window.addEventListener('keydown', (e) => {
      if (!this.keys[e.code]) {
        this.keysPressed[e.code] = true;
      }
      this.keys[e.code] = true;
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });
  }

  isDown(code) {
    return this.keys[code] === true;
  }

  wasPressed(code) {
    if (this.keysPressed[code]) {
      this.keysPressed[code] = false;
      return true;
    }
    return false;
  }

  clearPressed() {
    this.keysPressed = {};
  }

  getP1Input() {
    return {
      left: this.isDown('KeyA'),
      right: this.isDown('KeyD'),
      jump: this.wasPressed('KeyW'),
      attack: this.wasPressed('KeyF'),
      defend: this.isDown('KeyG')
    };
  }

  getP2Input() {
    return {
      left: this.isDown('ArrowLeft'),
      right: this.isDown('ArrowRight'),
      jump: this.wasPressed('ArrowUp'),
      attack: this.wasPressed('KeyK'),
      defend: this.isDown('KeyL')
    };
  }
}