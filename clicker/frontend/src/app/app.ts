import { ChangeDetectionStrategy, Component } from '@angular/core';
import { GameLayout } from './game-layout/game-layout';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [GameLayout],
  template: '<app-game-layout />',
  styleUrl: './app.scss'
})
export class App {}
