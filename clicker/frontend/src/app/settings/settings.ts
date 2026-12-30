import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  signal,
  viewChild
} from '@angular/core';
import { LocalPersistenceService } from '../core/services/local-persistence.service';
import { SettingsService } from '../core/services/settings.service';
import { SaveFile } from '../core/services/save-codec';

@Component({
  selector: 'app-settings',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './settings.html',
  styleUrl: './settings.scss'
})
export class Settings {
  private readonly persistence = inject(LocalPersistenceService);
  protected readonly settings = inject(SettingsService);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  protected readonly exported = signal('');
  protected readonly pendingImport = signal<SaveFile | null>(null);
  protected readonly message = signal('');
  /** 0: idle, 1: first confirmation, 2: final confirmation. */
  protected readonly resetStep = signal(0);

  protected open(): void {
    this.exported.set('');
    this.pendingImport.set(null);
    this.message.set('');
    this.resetStep.set(0);
    this.dialog().nativeElement.showModal();
  }

  protected close(): void {
    this.dialog().nativeElement.close();
  }

  protected onExport(field: HTMLTextAreaElement): void {
    const text = this.persistence.exportSave();
    this.exported.set(text);
    field.value = text;
    field.select();

    // Embedded frames can block the clipboard; the selected text can still be copied by hand.
    const copied = navigator.clipboard?.writeText(text) ?? Promise.reject();
    copied.then(
      () => this.message.set('Save copied to the clipboard.'),
      () => this.message.set('Select the text and copy it.')
    );
  }

  protected onCheckImport(text: string): void {
    const save = this.persistence.readExport(text);
    this.pendingImport.set(save);
    this.message.set(save ? '' : 'That is not a valid Coin Forge save.');
  }

  protected onConfirmImport(): void {
    const save = this.pendingImport();
    if (save && !this.persistence.importSave(save)) {
      this.message.set('The browser blocked storage, so nothing was imported.');
    }
  }

  protected onHardReset(): void {
    if (!this.persistence.hardReset()) {
      this.message.set('The browser blocked storage, so nothing was reset.');
    }
  }

  protected cancelImport(): void {
    this.pendingImport.set(null);
  }
}
