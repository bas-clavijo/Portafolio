import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { IconName } from '@shared/icon/icon.component';

interface ContactChannel {
  readonly label: string;
  readonly href: string;
  readonly icon: IconName;
}

@Component({
  selector: 'app-contact',
  standalone: false,
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactComponent {
  protected readonly email = 'bas.clavijo@gmail.com';
  protected readonly copied = signal(false);
  protected readonly localTime = signal(ContactComponent.formatTime());

  protected readonly channels: readonly ContactChannel[] = [
    {
      label: 'LinkedIn',
      href: 'https://linkedin.com/in/bastian-clavijo-llanten-1a8123260',
      icon: 'linkedin',
    },
    {
      label: 'GitHub',
      href: 'https://github.com/bas-clavijo',
      icon: 'github',
    },
  ];

  private static readonly clipboardTimeout = 1200;
  private static readonly clockFormatter = new Intl.DateTimeFormat('es-CL', {
    timeZone: 'America/Santiago',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });

  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private resetTimer: ReturnType<typeof setTimeout> | null = null;
  private clockTimer: ReturnType<typeof setInterval> | null = null;

  constructor() {
    this.clockTimer = setInterval(() => {
      this.localTime.set(ContactComponent.formatTime());
    }, 1000);

    this.destroyRef.onDestroy(() => {
      if (this.resetTimer !== null) {
        clearTimeout(this.resetTimer);
      }

      if (this.clockTimer !== null) {
        clearInterval(this.clockTimer);
      }
    });
  }

  /** Copia el correo y muestra una confirmación temporal. */
  protected async copyEmail(): Promise<void> {
    const clipboard = this.document.defaultView?.navigator?.clipboard;
    let copied = false;

    if (clipboard) {
      copied = await this.writeToClipboard(clipboard);
    }

    if (!copied) {
      copied = this.copyWithFallback();
    }

    if (copied) {
      this.showCopiedFeedback();
    }
  }

  private async writeToClipboard(clipboard: Clipboard): Promise<boolean> {
    let timeout: ReturnType<typeof setTimeout> | null = null;

    try {
      await Promise.race([
        clipboard.writeText(this.email),
        new Promise<never>((_, reject) => {
          timeout = setTimeout(
            () => reject(new Error('clipboard-timeout')),
            ContactComponent.clipboardTimeout,
          );
        }),
      ]);
      return true;
    } catch {
      return false;
    } finally {
      if (timeout !== null) {
        clearTimeout(timeout);
      }
    }
  }

  /** Alternativa para navegadores que bloquean la Clipboard API. */
  private copyWithFallback(): boolean {
    const textarea = this.document.createElement('textarea');
    textarea.value = this.email;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.opacity = '0';
    this.document.body.appendChild(textarea);
    textarea.select();

    let copied = false;

    try {
      copied =
        typeof this.document.execCommand === 'function' &&
        this.document.execCommand('copy');
    } catch {
      copied = false;
    } finally {
      textarea.remove();
    }

    return copied;
  }

  private static formatTime(): string {
    return ContactComponent.clockFormatter.format(new Date());
  }

  private showCopiedFeedback(): void {
    this.copied.set(true);

    if (this.resetTimer !== null) {
      clearTimeout(this.resetTimer);
    }

    this.resetTimer = setTimeout(() => {
      this.copied.set(false);
      this.resetTimer = null;
    }, 2200);
  }
}
