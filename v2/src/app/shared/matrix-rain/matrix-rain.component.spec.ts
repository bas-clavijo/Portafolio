import { TestBed } from '@angular/core/testing';
import { MatrixRainComponent } from './matrix-rain.component';

describe('MatrixRainComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MatrixRainComponent],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(MatrixRainComponent);

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render a decorative canvas', () => {
    const fixture = TestBed.createComponent(MatrixRainComponent);
    fixture.detectChanges();

    const canvas = fixture.nativeElement.querySelector('canvas');

    expect(canvas).not.toBeNull();
    expect(canvas.getAttribute('aria-hidden')).toBe('true');
  });
});
