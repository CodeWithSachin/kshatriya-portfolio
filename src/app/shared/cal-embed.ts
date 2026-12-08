import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

import { AnalyticsService } from '../core/analytics/analytics.service';

const CAL_ORIGIN = 'https://cal.com';
/** Origins the booking frame may post from: the link's own, and where it redirects. */
const CAL_FRAME_ORIGINS = new Set([CAL_ORIGIN, 'https://app.cal.com']);
/** cal.com's embed messages for a confirmed booking (v1 and v2 payloads). */
const BOOKING_DONE = new Set(['bookingSuccessful', 'bookingSuccessfulV2']);

interface NetworkInformation {
  saveData?: boolean;
  effectiveType?: string;
}

/**
 * cal.com inline booking embed.
 * - The iframe is the heaviest thing on the page (it boots the whole cal.com
 *   app), so it is deferred until the frame scrolls into view.
 * - On a data-saver or slow connection it is not loaded at all until asked for.
 * - The connection to cal.com is warmed up one viewport ahead, so the wait
 *   after arriving is the app booting rather than DNS + TLS as well.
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

      @if (shouldLoad()) {
        @defer (on viewport) {
          <iframe
            [src]="url()"
            title="Book a call with Sachin Singh"
            class="frame w-full rounded border-0 bg-ink-soft"
            referrerpolicy="strict-origin-when-cross-origin"
            (load)="onFrameLoad()"
          ></iframe>
        } @placeholder {
          <div
            class="frame flex w-full items-center justify-center bg-ink-soft/70 text-[10px] tracking-[0.35em] text-ivory/40"
          >
            LOADING CALENDAR ·
            <span class="font-devanagari ml-2 text-sm text-sindoor-300" lang="sa">प्रतीक्षा</span>
          </div>
        }
      } @else {
        <div
          class="frame flex w-full flex-col items-center justify-center gap-6 bg-ink-soft/70 px-6 text-center"
        >
          <p class="max-w-xs font-body text-sm text-ivory/55">
            The calendar is a large download, so it is waiting for you on this connection.
          </p>
          <button
            type="button"
            class="rounded-full bg-sindoor-500 px-8 py-4 font-body font-semibold text-ivory"
            (click)="requestLoad()"
          >
            Load the calendar
          </button>
        </div>
      }

      <div
        class="mt-4 flex items-baseline justify-between text-[10px] tracking-[0.3em] text-ivory/40"
      >
        <span>CALENDAR NOT LOADING?</span>
        <a
          class="transition-colors hover:text-sindoor-300"
          [href]="pageUrl()"
          target="_blank"
          rel="noopener"
          (click)="analytics.track({ name: 'calendar_open_external' })"
          >OPEN ON CAL.COM ↗</a
        >
      </div>
    </div>
  `,
  styles: `
    .frame {
      height: 68vh;
      min-height: 480px;
    }
    @media (min-width: 48rem) {
      .frame {
        height: 72vh;
        min-height: 560px;
      }
    }
  `,
})
export class CalEmbed {
  private readonly sanitizer = inject(DomSanitizer);
  private readonly document = inject(DOCUMENT);
  protected readonly analytics = inject(AnalyticsService);

  /** e.g. "devil-oper/15min" */
  readonly calLink = input.required<string>();

  /** Set when the connection is metered or slow: wait for an explicit request. */
  private readonly constrained = signal(false);
  protected readonly requested = signal(false);
  protected readonly shouldLoad = computed(() => !this.constrained() || this.requested());

  protected readonly pageUrl = computed(() => `${CAL_ORIGIN}/${this.calLink()}`);
  protected readonly url = computed<SafeResourceUrl>(() =>
    this.sanitizer.bypassSecurityTrustResourceUrl(
      `${this.pageUrl()}?embed=true&theme=dark&layout=month_view`,
    ),
  );

  protected requestLoad(): void {
    this.requested.set(true);
    this.analytics.track({ name: 'calendar_load_click' });
  }

  protected onFrameLoad(): void {
    this.analytics.trackOnce('calendar_view', {
      name: 'calendar_view',
      params: { mode: this.requested() ? 'manual' : 'auto' },
    });
  }

  /**
   * The booking frame tells its parent when a booking is confirmed. Only the
   * fact of a booking is recorded — the message's details (name, email, time)
   * never leave this handler.
   */
  private onFrameMessage(event: MessageEvent): void {
    if (!CAL_FRAME_ORIGINS.has(event.origin)) return;
    const data = event.data as { originator?: unknown; type?: unknown } | null;
    if (data?.originator !== 'CAL' || !BOOKING_DONE.has(String(data.type))) return;
    this.analytics.trackOnce('booking', {
      name: 'generate_lead',
      params: { method: 'cal_booking' },
    });
  }

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (this.analytics.enabled) {
        const onMessage = (event: MessageEvent) => this.onFrameMessage(event);
        this.document.defaultView?.addEventListener('message', onMessage);
        destroyRef.onDestroy(() =>
          this.document.defaultView?.removeEventListener('message', onMessage),
        );
      }

      const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection;
      if (connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType ?? '')) {
        this.constrained.set(true);
        return;
      }

      // Warm up the connection one viewport before the frame arrives.
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          observer.disconnect();
          const link = this.document.createElement('link');
          link.rel = 'preconnect';
          link.href = CAL_ORIGIN;
          this.document.head.appendChild(link);
        },
        { rootMargin: '100% 0px' },
      );
      observer.observe(host);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
