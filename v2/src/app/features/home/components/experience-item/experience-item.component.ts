import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
  selector: 'app-experience-item',
  standalone: false,
  templateUrl: './experience-item.component.html',
  styleUrl: './experience-item.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExperienceItemComponent {
  @Input({ required: true }) date = '';
  @Input({ required: true }) title = '';
  @Input({ required: true }) company = '';
  @Input({ required: true }) description = '';
  @Input() link?: string;
  @Input() index = 1;

  /** Código técnico del registro (REG-01, REG-02, ...). */
  protected get recordCode(): string {
    return this.index.toString().padStart(2, '0');
  }

  /** Convierte el texto con guiones en viñetas legibles. */
  protected get bullets(): readonly string[] {
    return this.description
      .split('\n')
      .map((line) => line.replace(/^\s*-\s*/, '').trim())
      .filter(Boolean);
  }
}
