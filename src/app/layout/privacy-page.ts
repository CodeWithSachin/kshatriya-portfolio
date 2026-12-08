import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ConsentService } from '../core/analytics/consent.service';
import { ContentService } from '../core/content.service';
import { SeoService } from '../core/seo.service';
import { Footer } from './footer';

export const PRIVACY_PATH = '/privacy';

/** What the site measures, and how to say no. Prerendered. */
@Component({
  selector: 'app-privacy-page',
  imports: [RouterLink, Footer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="grain min-h-screen bg-ink">
      <nav class="border-b border-ivory/10" aria-label="Site">
        <div class="mx-auto flex max-w-3xl items-center gap-6 px-6 py-4">
          <a routerLink="/" class="font-display text-lg leading-none text-ivory">
            Sachin<span class="text-sindoor-500">.</span>
          </a>
        </div>
      </nav>

      <article class="mx-auto flex max-w-3xl flex-col gap-10 px-6 pb-24 pt-14 font-body">
        <header class="flex flex-col gap-4">
          <p class="text-[10px] tracking-[0.4em] text-sindoor-300">
            <span class="font-devanagari text-base" lang="sa">गोपनीयता</span> · PRIVACY
          </p>
          <h1 class="font-display text-5xl leading-[0.9] md:text-7xl">Privacy</h1>
          <p class="text-ivory/60">
            This is a personal portfolio. It uses Google Analytics 4 to learn which pages and
            sections people find useful. Nothing is sold, and nothing is used for advertising.
          </p>
        </header>

        @for (section of sections; track section.title) {
          <section class="flex flex-col gap-3">
            <h2 class="text-[10px] tracking-[0.3em] text-ivory/40">{{ section.title }}</h2>
            @for (paragraph of section.body; track $index) {
              <p class="leading-relaxed text-ivory/75">{{ paragraph }}</p>
            }
          </section>
        }

        <section class="flex flex-col gap-3">
          <h2 class="text-[10px] tracking-[0.3em] text-ivory/40">YOUR CHOICE</h2>
          <p class="leading-relaxed text-ivory/75">
            Your current choice:
            <strong class="text-ivory">{{ choiceLabel() }}</strong>. You can change it at any time.
          </p>
          <div>
            <button
              type="button"
              class="rounded-full border border-ivory/25 px-5 py-2.5 text-xs tracking-[0.2em] text-ivory transition-colors hover:border-sindoor-500"
              (click)="consent.reopen()"
            >
              Cookie settings
            </button>
          </div>
        </section>

        <section class="flex flex-col gap-3">
          <h2 class="text-[10px] tracking-[0.3em] text-ivory/40">CONTACT</h2>
          <p class="leading-relaxed text-ivory/75">
            Questions, or a request to delete data:
            <a [href]="'mailto:' + email()" class="text-sindoor-300">{{ email() }}</a>
          </p>
        </section>
      </article>

      <app-footer />
    </div>
  `,
})
export class PrivacyPage {
  protected readonly consent = inject(ConsentService);
  private readonly content = inject(ContentService);
  protected readonly email = computed(() => this.content.site().contact.email);

  protected readonly choiceLabel = computed(() => {
    if (this.consent.globalPrivacyControl) return 'declined (Global Privacy Control)';
    const choice = this.consent.choice();
    return choice === 'granted' ? 'accepted' : choice === 'denied' ? 'declined' : 'not yet made';
  });

  protected readonly sections = [
    {
      title: 'WHAT IS MEASURED',
      body: [
        'Pages viewed, how far down the home page you scroll, which links and demos you use, whether you book a call, page-load performance, and errors. Google adds an approximate location (city level), device type, browser, language, and the site that referred you.',
        'Names, email addresses and booking details are never sent. Your IP address is not stored by Google Analytics 4.',
      ],
    },
    {
      title: 'COOKIES',
      body: [
        'Only if you accept, Google Analytics sets two first-party cookies, _ga and _ga_<id>, which last up to two years and tell visits apart.',
        'If you decline or have not chosen yet, no analytics cookies are set. Google may still receive anonymous, cookieless signals (Consent Mode) that cannot identify you across visits. A browser that sends Global Privacy Control is treated as having declined.',
      ],
    },
    {
      title: 'RETENTION AND SHARING',
      body: [
        'Event data is kept for 14 months. Google signals and ad personalisation are switched off, so the data is not linked to Google accounts or used for ads.',
        'Bookings are handled by cal.com inside an embedded frame, under its own privacy policy.',
      ],
    },
  ];

  constructor() {
    inject(SeoService).set({
      title: 'Privacy · Sachin Singh',
      description: 'What this portfolio measures with Google Analytics, and how to opt out.',
      path: PRIVACY_PATH,
    });
  }
}
