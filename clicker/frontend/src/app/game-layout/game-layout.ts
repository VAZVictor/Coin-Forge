import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Task } from '../task/task';
import { Clicker } from '../clicker/clicker';
import { UpgradeList } from '../upgradeList/upgradeList';
import { RebirthPanel } from '../rebirthPanel/rebirthPanel';
import { Prestige } from '../prestige/prestige';
import { Reincarnation } from '../reincarnation/reincarnation';
import { Ascension } from '../ascension/ascension';
import { Abdication } from '../abdication/abdication';
import { Achievements } from '../achievements/achievements';
import { AchievementToast } from '../achievement-toast/achievement-toast';
import { CopyrightNotice } from '../copyright-notice/copyright-notice';

@Component({
  selector: 'app-game-layout',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    Task,
    Clicker,
    UpgradeList,
    RebirthPanel,
    Prestige,
    Reincarnation,
    Ascension,
    Abdication,
    Achievements,
    AchievementToast,
    CopyrightNotice
  ],
  templateUrl: './game-layout.html',
  styleUrls: ['./game-layout.scss']
})
export class GameLayout {}
