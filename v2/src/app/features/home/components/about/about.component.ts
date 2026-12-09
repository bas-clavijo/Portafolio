import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-about',
  standalone: false,
  templateUrl: './about.component.html',
  styleUrl: './about.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AboutComponent {
  /** Herramientas presentes en la trayectoria del portafolio. */
  protected readonly stack: readonly string[] = [
    'Angular',
    'TypeScript',
    'JavaScript',
    'PHP',
    'MongoDB',
    'PostgreSQL',
    'MySQL',
    'Git',
  ];
}
