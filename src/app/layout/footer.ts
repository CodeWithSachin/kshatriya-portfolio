import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Site footer, shared by the home page and the inner pages. */
@Component({
  selector: 'app-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block bg-ink px-6 pb-10 md:px-16' },
  template: `
    <footer
      class="flex flex-wrap items-center justify-between gap-3 border-t border-ivory/10 pt-8 text-[10px] tracking-[0.35em] text-ivory/40"
    >
      <span>
        ◎ SACHIN SINGH <span class="font-devanagari text-sindoor-300" lang="sa">अनन्त</span> ©
        {{ year }}
      </span>
      <span>V.S. {{ year + 57 }} · PORTFOLIO</span>
    </footer>
  `,
})
export class Footer {
  /** Vikram Samvat runs 57 years ahead of the Gregorian calendar for most of the year. */
  protected readonly year = new Date().getFullYear();
}
