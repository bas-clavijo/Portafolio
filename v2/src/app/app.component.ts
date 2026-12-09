import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  inject,
  OnDestroy,
  Renderer2,
  signal,
  ViewChild,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { gsap } from 'gsap';
import { FragmentScrollService } from '@core/services/fragment-scroll.service';

@Component({
  selector: 'app-root',
  standalone: false,
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent implements AfterViewInit, OnDestroy {
  @ViewChild('loader') private loader?: ElementRef<HTMLDivElement>;
  @ViewChild('progressBar') private progressBar?: ElementRef<HTMLDivElement>;

  private readonly document = inject(DOCUMENT);
  private readonly renderer = inject(Renderer2);

  readonly isLoading = signal(true);
  readonly progress = signal(0);
  readonly ticks = Array.from({ length: 101 }, (_, i) => i);

  /** El scramble termina junto con la barra, justo antes de la salida. */
  private readonly progressDuration = 5;
  protected readonly scrambleDuration = this.progressDuration + 0.25;

  private loaderAnimation: gsap.core.Timeline | null = null;
  private loaderWatchdog: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    inject(FragmentScrollService);
    this.renderer.setStyle(this.document.body, 'overflow', 'hidden');
  }

  ngAfterViewInit(): void {
    const loaderEl = this.loader?.nativeElement;
    const barEl = this.progressBar?.nativeElement;

    if (!loaderEl || !barEl) {
      this.finishLoading();
      return;
    }

    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(barEl, { scaleX: 1 });
      this.progress.set(100);
      this.finishLoading();
      return;
    }

    const counter = { value: 0 };

    this.loaderAnimation = gsap.timeline({
      onComplete: () => this.finishLoading(),
    });

    this.loaderAnimation
      .to(counter, {
        value: 100,
        duration: this.progressDuration,
        ease: 'power2.inOut',
        onUpdate: () => this.progress.set(Math.round(counter.value)),
      })
      .to(
        barEl,
        {
          scaleX: 1,
          duration: this.progressDuration,
          ease: 'power2.inOut',
        },
        '<', // Empieza exactamente al mismo tiempo que el contador
      )
      .to({}, { duration: 0.25 })
      .to(loaderEl, {
        yPercent: -100,
        duration: 0.9,
        ease: 'power4.inOut',
      });

    // Red de seguridad: si el ticker de GSAP se detiene (pestaña en segundo
    // plano, rAF pausado), el loader no debe bloquear la página indefinidamente.
    this.loaderWatchdog = setTimeout(() => this.finishLoading(), 8000);
  }

  ngOnDestroy(): void {
    this.clearLoaderWatchdog();
    this.loaderAnimation?.kill();
    this.renderer.removeStyle(this.document.body, 'overflow');
  }

  /** Permite saltar la intro con el botón o con Escape. */
  @HostListener('window:keydown.escape')
  protected onEscape(): void {
    if (this.isLoading()) {
      this.finishLoading();
    }
  }

  protected skipLoading(): void {
    this.finishLoading();
  }

  private finishLoading(): void {
    if (!this.isLoading()) {
      return;
    }

    this.clearLoaderWatchdog();
    this.loaderAnimation?.kill();
    this.renderer.removeStyle(this.document.body, 'overflow');
    this.isLoading.set(false);
  }

  private clearLoaderWatchdog(): void {
    if (this.loaderWatchdog !== null) {
      clearTimeout(this.loaderWatchdog);
      this.loaderWatchdog = null;
    }
  }
}
