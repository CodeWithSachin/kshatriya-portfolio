import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

/**
 * cal.com inline booking embed (plan §3 CH 08).
 * - iframe deferred until the section scrolls near (v22 `@defer on viewport`)
 * - sindoor corner brackets, skeleton placeholder, always-works fallback link
 * - `calLink` is developer config (e.g. "devil-oper/15min"), not user input,
 *   so trusting it as a resource URL is safe.
 */
@Component({
  selector: 'app-cal-embed',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="relative p-3 md:p-5">
      <!-- corner brackets -->
      <span
        class="absolute left-0 top-0 h-7 w-7 border-l-2 border-t-2 border-sindoor-500"
        aria-hidden="true"
      ></span>
      <span
        class="absolute right-0 top-0 h-7 w-7 border-r-2 border-t-2 border-sindoor-500"
        aria-hidden="true"
      ></span>
      <span
        class="absolute bottom-0 left-0 h-7 w-7 border-b-2 border-l-2 border-sindoor-500"
        aria-hidden="true"
      ></span>
      <span
        class="absolute bottom-0 right-0 h-7 w-7 border-b-2 border-r-2 border-sindoor-500"
        aria-hidden="true"
      ></span>

      @defer (on viewport) {
        <iframe
          [src]="url()"
          title="Book a call with Sachin Singh"
          class="h-[72vh] min-h-[560px] w-full rounded border-0 bg-ink-soft"
          loading="lazy"
          referrerpolicy="no-referrer-when-downgrade"
        ></iframe>
      } @placeholder {
        <div
          class="flex h-[72vh] min-h-[560px] w-full items-center justify-center bg-ink-soft/70 text-[10px] tracking-[0.35em] text-ivory/40"
        >
          LOADING CALENDAR ·
          <span class="font-devanagari ml-2 text-sm text-sindoor-300" lang="sa">प्रतीक्षा</span>
        </div>
      }

      <div
        class="mt-4 flex items-baseline justify-between text-[10px] tracking-[0.3em] text-ivory/40"
      >
        <span>CALENDAR NOT LOADING?</span>
        <a
          class="transition-colors hover:text-sindoor-300"
          [href]="'https://cal.com/' + calLink()"
          target="_blank"
          rel="noopener"
          >OPEN ON CAL.COM ↗</a
        >
      </div>
    </div>
  `,
})
export class CalEmbed {
  private readonly sanitizer = inject(DomSanitizer);

  /** e.g. "devil-oper/15min" */
  readonly calLink = input.required<string>();

  protected readonly url = computed<SafeResourceUrl>(() =>
    this.sanitizer.bypassSecurityTrustResourceUrl(
      `https://cal.com/${this.calLink()}?embed=true&theme=dark&layout=month_view`,
    ),
  );
}
