import { TestBed } from '@angular/core/testing';
import { HomeModule } from '../../home.module';
import { ContactComponent } from './contact.component';

describe('ContactComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeModule],
    }).compileComponents();
  });

  it('should render the email and external channels', () => {
    const fixture = TestBed.createComponent(ContactComponent);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('#contacto')).not.toBeNull();
    expect(element.textContent).toContain('bas.clavijo@gmail.com');
    expect(element.querySelector('a[href^="mailto:"]')).not.toBeNull();
    expect(element.querySelectorAll('a[href^="https://"]').length).toBeGreaterThanOrEqual(2);
  });
});
