import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Input,
  NgZone,
  OnDestroy,
  ViewChild,
  inject,
} from '@angular/core';

/** Glifos clásicos de lluvia digital: katakana, dígitos y signos. */
const GLYPHS =
  'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789:･.=*+-<>｜';
const FONT_FAMILY =
  '"Share Tech Mono", ui-monospace, "Cascadia Mono", monospace';

/** Radio en píxeles donde la lluvia se intensifica alrededor del puntero. */
const POINTER_RADIUS = 180;
/** Duración y límites de los glifos que va dejando el cursor. */
const SPARK_LIFE_MIN = 0.55;
const SPARK_LIFE_MAX = 1.1;
const MAX_SPARKS = 140;
/** Cada cuánto aparece un glifo nuevo aunque el cursor esté quieto (ms). */
const IDLE_SPAWN_INTERVAL = 300;

interface Drop {
  /** Fila actual dentro de la retícula (puede empezar en negativo). */
  row: number;
  /** Filas que avanza por segundo. */
  speed: number;
  /** Acumulador fraccional para avanzar a velocidad constante. */
  acc: number;
  glyph: string;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  glyph: string;
  nextGlyphAt: number;
}

function randomGlyph(): string {
  return GLYPHS.charAt(Math.floor(Math.random() * GLYPHS.length));
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Lluvia de glifos estilo Matrix sobre toda la ventana.
 *
 * La capa es decorativa y no intercepta el puntero. La lluvia de fondo es
 * sutil; al mover el cursor, los glifos cercanos se encienden y el puntero
 * deja una estela de caracteres que se desvanece.
 */
@Component({
  selector: 'app-matrix-rain',
  standalone: false,
  templateUrl: './matrix-rain.component.html',
  styleUrl: './matrix-rain.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.matrix-rain--elevated]': 'elevated',
  },
})
export class MatrixRainComponent implements AfterViewInit, OnDestroy {
  /** Coloca la lluvia por encima del loader de bienvenida. */
  @Input() elevated = false;

  @ViewChild('canvas', { static: true })
  private canvasRef?: ElementRef<HTMLCanvasElement>;

  private readonly zone = inject(NgZone);

  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;

  private drops: Drop[] = [];
  private sparks: Spark[] = [];

  private frameId: number | null = null;
  private lastFrame = 0;
  private idleElapsed = 0;

  private width = 0;
  private height = 0;
  private rows = 0;
  private dpr = 1;
  private fontSize = 15;
  private rowHeight = 16;
  private columnWidth = 17;

  private readonly pointer = {
    x: Number.NEGATIVE_INFINITY,
    y: Number.NEGATIVE_INFINITY,
    active: false,
    lastSpawnAt: 0,
    lastX: 0,
    lastY: 0,
  };

  private readonly handleResize = (): void => this.resize();
  private readonly handlePointerMove = (event: PointerEvent): void =>
    this.onPointerMove(event);
  private readonly handlePointerLeave = (): void => {
    this.pointer.active = false;
  };  ngAfterViewInit(): void {
    const canvas = this.canvasRef?.nativeElement;

    if (!canvas || this.prefersReducedMotion()) {
      return;
    }

    // Entornos sin canvas (SSR, tests con jsdom) no deben intentar animar.
    if (typeof CanvasRenderingContext2D === 'undefined') {
      return;
    }

    let ctx: CanvasRenderingContext2D | null = null;

    try {
      ctx = canvas.getContext('2d');
    } catch {
      return;
    }

    if (!ctx) {
      return;
    }

    this.canvas = canvas;
    this.ctx = ctx;

    // Fuera de Angular: ni el loop ni el puntero deben disparar detección.
    this.zone.runOutsideAngular(() => {
      window.addEventListener('resize', this.handleResize, { passive: true });
      window.addEventListener('pointermove', this.handlePointerMove, {
        passive: true,
      });
      window.addEventListener('blur', this.handlePointerLeave);
      document.addEventListener('pointerleave', this.handlePointerLeave);

      this.resize();
      this.frameId = requestAnimationFrame(this.tick);
    });
  }

  ngOnDestroy(): void {
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('blur', this.handlePointerLeave);
    document.removeEventListener('pointerleave', this.handlePointerLeave);

    if (this.frameId !== null) {
      cancelAnimationFrame(this.frameId);
      this.frameId = null;
    }

    this.drops = [];
    this.sparks = [];
    this.canvas = null;
    this.ctx = null;
  }

  private resize(): void {
    const { canvas, ctx } = this;

    if (!canvas || !ctx) {
      return;
    }

    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = clamp(window.devicePixelRatio || 1, 1, 2);
    this.fontSize = this.width < 640 ? 13 : 15;
    this.rowHeight = Math.round(this.fontSize * 1.05);
    this.columnWidth = Math.round(this.fontSize * 1.12);

    canvas.width = Math.round(this.width * this.dpr);
    canvas.height = Math.round(this.height * this.dpr);
    canvas.style.width = `${this.width}px`;
    canvas.style.height = `${this.height}px`;

    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.width, this.height);
    ctx.font = `${this.fontSize}px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    this.rows = Math.ceil(this.height / this.rowHeight) + 2;
    this.createDrops();
    this.sparks = [];
  }

  private createDrops(): void {
    const columns = Math.ceil(this.width / this.columnWidth) + 1;

    this.drops = Array.from({ length: columns }, () => ({
      // Reparte las gotas por toda la altura desde el primer frame: algunas
      // ya están en pantalla y otras entran poco después desde arriba.
      row: -this.rows * 0.35 + Math.random() * this.rows * 1.4,
      speed: 7 + Math.random() * 13,
      acc: Math.random(),
      glyph: randomGlyph(),
    }));
  }

  private readonly tick = (now: number): void => {
    this.frameId = requestAnimationFrame(this.tick);

    if (!this.ctx) {
      return;
    }

    if (this.lastFrame === 0) {
      this.lastFrame = now;
    }

    const elapsed = now - this.lastFrame;

    // ~30 fps: mantiene la estética retro y reduce el coste en móvil.
    if (elapsed < 32) {
      return;
    }

    const dt = Math.min(elapsed / 1000, 0.08);
    this.lastFrame = now;
    this.step(dt);
  };

  private step(dt: number): void {
    const ctx = this.ctx;

    if (!ctx) {
      return;
    }

    // Borra parcialmente el frame anterior con destino transparente para que
    // las estelas se desvanezcan sin oscurecer el fondo de la página.
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
    ctx.fillRect(0, 0, this.width, this.height);
    ctx.globalCompositeOperation = 'source-over';

    ctx.font = `${this.fontSize}px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    this.drawDrops(ctx, dt);
    this.spawnIdleGlyph(dt);
    this.drawSparks(ctx, dt);

    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  }

  private drawDrops(ctx: CanvasRenderingContext2D, dt: number): void {
    for (let index = 0; index < this.drops.length; index += 1) {
      const drop = this.drops[index];
      const x = index * this.columnWidth + this.columnWidth / 2;
      const y = drop.row * this.rowHeight;

      if (y > -this.rowHeight * 2 && y < this.height + this.rowHeight) {
        this.paintDrop(ctx, drop, x, y);
      }

      drop.acc += drop.speed * dt;

      if (drop.acc >= 1) {
        const steps = Math.floor(drop.acc);
        drop.acc -= steps;
        drop.row += steps;
        drop.glyph = randomGlyph();

        if (drop.row > this.rows) {
          drop.row = -Math.floor(Math.random() * this.rows * 0.5) - 1;
          drop.speed = 7 + Math.random() * 13;
        }
      }
    }
  }

  private paintDrop(
    ctx: CanvasRenderingContext2D,
    drop: Drop,
    x: number,
    y: number,
  ): void {
    let near = 0;

    if (this.pointer.active) {
      const distance = Math.hypot(x - this.pointer.x, y - this.pointer.y);
      near = clamp(1 - distance / POINTER_RADIUS, 0, 1);
    }

    ctx.globalAlpha = 0.24 + near * 0.7;
    ctx.fillStyle = near > 0.45 ? '#dcffe4' : '#00ff66';

    if (near > 0.1) {
      ctx.shadowColor = 'rgba(0, 255, 102, 0.9)';
      ctx.shadowBlur = 14 * near;
    } else {
      ctx.shadowBlur = 0;
    }

    ctx.fillText(drop.glyph, x, y);
    ctx.shadowBlur = 0;
  }

  private drawSparks(ctx: CanvasRenderingContext2D, dt: number): void {
    const alive: Spark[] = [];
    const now = performance.now();

    for (const spark of this.sparks) {
      spark.age += dt;

      if (spark.age >= spark.life) {
        continue;
      }

      spark.x += spark.vx * dt;
      spark.y += spark.vy * dt;
      spark.vy += 50 * dt;

      if (now >= spark.nextGlyphAt) {
        spark.glyph = randomGlyph();
        spark.nextGlyphAt = now + 80 + Math.random() * 90;
      }

      const lifeLeft = 1 - spark.age / spark.life;

      ctx.globalAlpha = lifeLeft * lifeLeft;
      ctx.fillStyle = lifeLeft > 0.55 ? '#dcffe4' : '#00ff66';
      ctx.shadowColor = 'rgba(0, 255, 102, 0.85)';
      ctx.shadowBlur = 12 * lifeLeft;
      ctx.fillText(spark.glyph, spark.x, spark.y);

      alive.push(spark);
    }

    this.sparks = alive;
    ctx.shadowBlur = 0;
  }

  private spawnIdleGlyph(dt: number): void {
    if (!this.pointer.active) {
      return;
    }

    this.idleElapsed += dt * 1000;

    if (this.idleElapsed < IDLE_SPAWN_INTERVAL) {
      return;
    }

    this.idleElapsed = 0;
    this.spawnSpark(this.pointer.x, this.pointer.y, 1);
  }

  private onPointerMove(event: PointerEvent): void {
    // En pantallas táctiles el efecto se movería con el scroll: solo ambiente.
    if (event.pointerType === 'touch') {
      return;
    }

    const now = performance.now();

    this.pointer.x = event.clientX;
    this.pointer.y = event.clientY;
    this.pointer.active = true;

    if (now - this.pointer.lastSpawnAt < 26) {
      return;
    }

    const distance = Math.hypot(
      event.clientX - this.pointer.lastX,
      event.clientY - this.pointer.lastY,
    );

    if (distance < 5) {
      return;
    }

    this.pointer.lastSpawnAt = now;
    this.pointer.lastX = event.clientX;
    this.pointer.lastY = event.clientY;

    const fast = distance > 42;
    const count = fast ? 4 : 2;
    const strength = fast ? 2 : 1;

    for (let i = 0; i < count; i += 1) {
      this.spawnSpark(event.clientX, event.clientY, strength);
    }
  }

  private spawnSpark(x: number, y: number, strength: number): void {
    if (this.sparks.length >= MAX_SPARKS) {
      this.sparks.shift();
    }

    const scatter = 14 * strength;
    const life =
      SPARK_LIFE_MIN + Math.random() * (SPARK_LIFE_MAX - SPARK_LIFE_MIN);

    this.sparks.push({
      x: x + (Math.random() - 0.5) * scatter,
      y: y + (Math.random() - 0.5) * scatter,
      vx: (Math.random() - 0.5) * 34 * strength,
      vy: 8 + Math.random() * 30,
      age: 0,
      life,
      glyph: randomGlyph(),
      nextGlyphAt: performance.now() + 60,
    });
  }

  private prefersReducedMotion(): boolean {
    return (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }
}
