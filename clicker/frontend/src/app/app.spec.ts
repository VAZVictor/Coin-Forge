import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { appConfig } from './app.config';

describe('App', () => {
  it('lands directly on the clicker with no login UI', async () => {
    TestBed.configureTestingModule({ providers: appConfig.providers });
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;

    expect(page.querySelector('app-clicker')).not.toBeNull();
    expect(page.querySelector('input[type="password"]')).toBeNull();
    expect(page.textContent).not.toMatch(/log ?(in|out)|sign ?(in|up)/i);
    fixture.destroy();
  });
});
