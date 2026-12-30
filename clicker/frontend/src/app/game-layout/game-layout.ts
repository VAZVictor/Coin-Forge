import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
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
import { LocalPersistenceService } from '../core/services/local-persistence.service';
import { NumberFormatService } from '../core/services/numberFormat.service';
import { Settings } from '../settings/settings';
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
    CopyrightNotice,
    Settings
  ],
  templateUrl: './game-layout.html',
  styleUrls: ['./game-layout.scss']
})
export class GameLayout {
  protected readonly persistence = inject(LocalPersistenceService);
  private readonly numberFormat = inject(NumberFormatService);

  protected readonly offlineGainDisplay = computed(() => {
    const gain = this.persistence.lastOfflineGain();
    return gain === null ? null : this.numberFormat.format(gain);
  });
}
