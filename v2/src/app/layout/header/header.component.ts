import { DOCUMENT } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  HostListener,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

interface NavItem {
  readonly title: string;
  readonly fragment?: string;
  readonly href?: string;
}

@Component({
  selector: 'app-header',
  standalone: false,
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderComponent implements AfterViewInit {
  protected readonly navItems: readonly NavItem[] = [
    { title: 'Experiencia', fragment: 'experiencia' },
    { title: 'Acerca de', fragment: 'acercade' },
    { title: 'Contacto', fragment: 'contacto' },
  ];

  protected readonly activeSection = signal<string | null>(null);
  protected readonly scrollProgress = signal(0);

  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private observer: IntersectionObserver | null = null;
  private observeFrame: number | null = null;
  private observeAttempts = 0;
  private scrollFrame: number | null = null;

  constructor() {
    this.router.events
      .pipe(
        filter(
          (event): event is NavigationEnd => event instanceof NavigationEnd,
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => this.scheduleSectionObservation());

    this.destroyRef.onDestroy(() => {
      this.observer?.disconnect();
      this.cancelFrame();
      this.cancelScrollFrame();
    });
  }

  ngAfterViewInit(): void {
    this.scheduleSectionObservation();
    this.updateScrollProgress();
  }

  @HostListener('window:scroll')
  protected onWindowScroll(): void {
    this.scheduleScrollProgress();
  }

  @HostListener('window:resize')
  protected onWindowResize(): void {
    this.updateScrollProgress();
  }

  private scheduleSectionObservation(): void {
    this.cancelFrame();
    this.observeAttempts = 0;

    if (typeof requestAnimationFrame !== 'function') {
      this.observeSections();
      return;
    }

    this.observeFrame = requestAnimationFrame(() => {
      this.observeFrame = null;
      this.observeSections();
    });
  }

  private observeSections(): void {
    this.observer?.disconnect();

    if (typeof IntersectionObserver === 'undefined') {
      return;
    }

    const sections = this.document.querySelectorAll<HTMLElement>(
      'section[id]',
    );

    // Al navegar desde otra ruta, el módulo lazy puede tardar algunos frames
    // en insertar sus secciones.
    if (sections.length === 0) {
      if (
        this.observeAttempts >= 60 ||
        typeof requestAnimationFrame !== 'function'
      ) {
        return;
      }

      this.observeAttempts += 1;
      this.observeFrame = requestAnimationFrame(() => {
        this.observeFrame = null;
        this.observeSections();
      });
      return;
    }

    this.activeSection.set(null);

    this.observer = new IntersectionObserver(
      (entries) => {
        const visibleEntries = entries.filter((entry) => entry.isIntersecting);

        if (visibleEntries.length > 0) {
          this.activeSection.set(
            visibleEntries[visibleEntries.length - 1].target.id,
          );
        }
      },
      { root: null, rootMargin: '0px', threshold: 0.3 },
    );

    sections.forEach((section) => this.observer?.observe(section));
  }

  private scheduleScrollProgress(): void {
    if (this.scrollFrame !== null) {
      return;
    }

    if (typeof requestAnimationFrame !== 'function') {
      this.updateScrollProgress();
      return;
    }

    this.scrollFrame = requestAnimationFrame(() => {
      this.scrollFrame = null;
      this.updateScrollProgress();
    });
  }

  private updateScrollProgress(): void {
    const view = this.document.defaultView;

    if (!view) {
      return;
    }

    const maxScroll =
      this.document.documentElement.scrollHeight - view.innerHeight;
    const rawProgress = maxScroll <= 0 ? 0 : (view.scrollY / maxScroll) * 100;
    const progress = Math.min(100, Math.max(0, rawProgress));

    this.scrollProgress.set(Math.round(progress * 10) / 10);
  }

  private cancelScrollFrame(): void {
    if (this.scrollFrame === null) {
      return;
    }

    if (typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this.scrollFrame);
    }

    this.scrollFrame = null;
  }

  private cancelFrame(): void {
    if (this.observeFrame === null) {
      return;
    }

    if (typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this.observeFrame);
    }

    this.observeFrame = null;
  }
}
