import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PressDirective } from '@code_with_sachin/ngx-motion';
import { AnalyticsService } from '../core/analytics/analytics.service';
import { AudioService } from '../core/audio.service';

/** Bottom-left audio toggle. Hidden until the track is confirmed playable. */
@Component({
  selector: 'app-audio-toggle',
  imports: [PressDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'fixed bottom-5 left-5 z-40 block' },
  template: `
    @if (audio.available()) {
      <button
        type="button"
        ngxPress
        (click)="toggle()"
        class="flex h-11 w-11 items-center justify-center rounded-full border border-ivory/15 bg-ink/60 backdrop-blur transition-colors hover:border-sindoor-500"
        [attr.aria-pressed]="audio.playing()"
        [attr.aria-label]="audio.playing() ? 'Mute theme audio' : 'Play theme audio'"
      >
        <span class="flex h-4 items-end gap-[3px]" aria-hidden="true">
          @for (bar of bars; track $index) {
            <span
              class="w-[2px] rounded bg-ivory transition-all duration-300"
              [class]="audio.playing() ? bar : 'h-1 opacity-40'"
            ></span>
          }
        </span>
      </button>
    }
  `,
  styles: `
    @keyframes eq {
      50% {
        transform: scaleY(0.35);
      }
    }
    button[aria-pressed='true'] span span {
      transform-origin: bottom;
      animation: eq 0.9s ease-in-out infinite;
    }
    button[aria-pressed='true'] span span:nth-child(2) {
      animation-delay: 0.15s;
    }
    button[aria-pressed='true'] span span:nth-child(3) {
      animation-delay: 0.3s;
    }
  `,
})
export class AudioToggle {
  protected readonly audio = inject(AudioService);
  protected readonly bars = ['h-2.5', 'h-4', 'h-1.5'];
  private readonly analytics = inject(AnalyticsService);

  protected toggle(): void {
    this.analytics.track({
      name: 'audio_toggle',
      params: { state: this.audio.playing() ? 'off' : 'on' },
    });
    this.audio.toggle();
  }
}
