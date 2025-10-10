// Confetti Animation Library for Winner Celebrations

class Confetti {
  constructor() {
    this.canvas = null;
    this.ctx = null;
    this.particles = [];
    this.animationId = null;
  }

  init() {
    // Create canvas
    this.canvas = document.createElement('canvas');
    this.canvas.id = 'confetti-canvas';
    this.canvas.style.position = 'fixed';
    this.canvas.style.top = '0';
    this.canvas.style.left = '0';
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
    this.canvas.style.pointerEvents = 'none';
    this.canvas.style.zIndex = '9999';

    document.body.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d');

    // Set canvas size
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  createParticle() {
    const colors = [
      '#FFD700', // Gold
      '#FF6B6B', // Red
      '#4ECDC4', // Teal
      '#45B7D1', // Blue
      '#FFA07A', // Light Salmon
      '#98D8C8', // Mint
      '#F7DC6F', // Yellow
      '#BB8FCE', // Purple
      '#85C1E2', // Sky Blue
      '#F8B88B'  // Peach
    ];

    return {
      x: Math.random() * this.canvas.width,
      y: -10,
      size: Math.random() * 8 + 4,
      speedY: Math.random() * 3 + 2,
      speedX: Math.random() * 4 - 2,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * 360,
      rotationSpeed: Math.random() * 10 - 5,
      opacity: 1,
      shape: Math.random() > 0.5 ? 'circle' : 'square'
    };
  }

  drawParticle(particle) {
    this.ctx.save();
    this.ctx.globalAlpha = particle.opacity;
    this.ctx.translate(particle.x, particle.y);
    this.ctx.rotate((particle.rotation * Math.PI) / 180);

    this.ctx.fillStyle = particle.color;

    if (particle.shape === 'circle') {
      this.ctx.beginPath();
      this.ctx.arc(0, 0, particle.size, 0, Math.PI * 2);
      this.ctx.fill();
    } else {
      this.ctx.fillRect(-particle.size, -particle.size, particle.size * 2, particle.size * 2);
    }

    this.ctx.restore();
  }

  updateParticle(particle) {
    particle.y += particle.speedY;
    particle.x += particle.speedX;
    particle.rotation += particle.rotationSpeed;
    particle.speedY += 0.1; // Gravity

    // Fade out near bottom
    if (particle.y > this.canvas.height - 100) {
      particle.opacity -= 0.02;
    }

    return particle.opacity > 0 && particle.y < this.canvas.height + 10;
  }

  animate() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Add new particles
    if (this.particles.length < 150) {
      for (let i = 0; i < 5; i++) {
        this.particles.push(this.createParticle());
      }
    }

    // Update and draw particles
    this.particles = this.particles.filter(particle => {
      const alive = this.updateParticle(particle);
      if (alive) this.drawParticle(particle);
      return alive;
    });

    // Continue animation if particles exist
    if (this.particles.length > 0) {
      this.animationId = requestAnimationFrame(() => this.animate());
    } else {
      this.cleanup();
    }
  }

  start(duration = 4000) {
    if (!this.canvas) this.init();

    this.particles = [];
    this.animate();

    // Auto-stop after duration
    setTimeout(() => this.stop(), duration);
  }

  stop() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
    // Let particles fade out naturally
  }

  cleanup() {
    if (this.canvas && this.canvas.parentNode) {
      this.canvas.parentNode.removeChild(this.canvas);
      this.canvas = null;
      this.ctx = null;
    }
  }
}

// Create global confetti instance
window.confetti = new Confetti();
