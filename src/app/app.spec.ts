import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)],
    })
      .compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the Storecell navigation', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.brand strong')?.textContent).toContain('Storecell');
    expect(compiled.querySelector('[aria-label="Navegação principal"]')?.textContent).toContain('Cadastro');
  });

  it('should reveal the requested service and consultation links', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const buttons = fixture.nativeElement.querySelectorAll('.nav-section-button') as NodeListOf<HTMLButtonElement>;

    buttons[1].click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.main-navigation')?.textContent).toContain('Reparos');
    expect(fixture.nativeElement.querySelector('.main-navigation')?.textContent).toContain('Vendas');

    buttons[2].click();
    fixture.detectChanges();
    const navigationText = fixture.nativeElement.querySelector('.main-navigation')?.textContent;
    expect(navigationText).toContain('Consultas');
    expect(navigationText).toContain('Clientes');
    expect(navigationText).toContain('Reparos');
  });
});
