import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
  selector: 'app-social-pill',
  standalone: false,
  templateUrl: './social-pill.component.html',
  styleUrl: './social-pill.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SocialPillComponent {
  @Input({ required: true }) href = '';

  /** Solo los enlaces web se abren en una pestaña nueva. */
  protected get isExternal(): boolean {
    return /^https?:\/\//i.test(this.href);
  }
}
