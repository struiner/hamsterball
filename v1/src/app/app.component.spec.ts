import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { SpriteAtlasService } from './game/services/sprite-atlas.service';

describe('AppComponent', () => {
  const atlasMock = {
    status: 'ready',
    whenReady: () => Promise.resolve(true),
    draw: () => undefined,
    has: () => false,
    get: () => null
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [{ provide: SpriteAtlasService, useValue: atlasMock }]
    }).compileComponents();
  });

  it('creates the app shell', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
    expect(app.screen).toBe('menu');
  });

  it('routes menu actions to app screens', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;

    app.onMenuAction('play-local');
    expect(app.screen).toBe('map-select');

    app.returnToMenu();
    app.onMenuAction('host-game');
    expect(app.screen).toBe('map-select');
    expect(app.selectingHostMap).toBeTrue();

    app.returnToMenu();
    app.onMenuAction('settings');
    expect(app.screen).toBe('settings');
  });

  it('renders the start menu by default', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('app-start-menu')).not.toBeNull();
  });
});
