import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HoverSpringDirective, InViewDirective } from '@code_with_sachin/ngx-motion';
import { chapterIndex, chapterNumeral } from '../core/chapters';
import { CalEmbed } from '../shared/cal-embed';

interface ContactLink {
  label: string;
  href: string;
  note: string;
}

/**
 * संपर्क SAMPARK — book a call, or reach out directly.
 * The calendar is the primary action; email and the two profiles follow.
 */
@Component({
  selector: 'app-contact',
  imports: [CalEmbed, HoverSpringDirective, InViewDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="contact" class="grain relative bg-ink px-6 pb-16 pt-32 md:px-16">
      <span
        class="text-stroke pointer-events-none absolute right-6 top-16 font-display text-[20vw] leading-none opacity-15 md:text-[12vw]"
        aria-hidden="true"
        >{{ index }}</span
      >

      <div class="relative mb-28">
        <p
          class="mb-12 flex items-baseline justify-between text-[10px] tracking-[0.35em] text-sindoor-300"
        >
          <span>
            <span class="font-devanagari text-sm" lang="sa">{{ numeral }} · संवाद</span> · BOOK A
            CALL
          </span>
          <span class="text-ivory/40">PICK A TIME</span>
        </p>
        <h2
          class="text-center font-display text-5xl leading-[0.9] text-ivory md:text-8xl"
          ngxInView
          preset="fade-up"
        >
          LET'S CREATE<br />SOMETHING<br />TOGETHER
        </h2>
        <p
          class="mx-auto mt-8 max-w-xl text-center font-body text-ivory/60"
          ngxInView
          preset="fade-up"
          [delay]="0.1"
        >
          Pick a slot below — no back-and-forth emails. If your project is bigger than a 15-minute
          chat, we'll extend on the call.
        </p>
        <app-cal-embed class="mt-14 block" [calLink]="calLink" />
      </div>

      <p class="mb-10 text-[10px] tracking-[0.35em] text-ivory/40">
        <span class="font-devanagari text-sindoor-300" lang="sa">संपर्क</span> · OR REACH OUT THE
        OLD-FASHIONED WAY
      </p>

      <ul class="divide-y divide-ivory/10 border-y border-ivory/10">
        <li
          class="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-8"
          ngxInView
          preset="fade-up"
        >
          <span class="text-[10px] tracking-[0.3em] text-ivory/40">EMAIL</span>
          <a
            [href]="'mailto:' + email"
            ngxHoverSpring
            class="break-all font-display text-2xl text-sindoor-300 md:text-5xl"
            >{{ email }}</a
          >
          <button
            type="button"
            class="min-w-24 rounded-full border border-ivory/20 px-4 py-2 text-[10px] tracking-[0.3em] text-ivory/60 transition-colors hover:border-sindoor-500 hover:text-ivory"
            (click)="copyEmail()"
          >
            {{ copied() ? 'COPIED' : 'COPY' }}
          </button>
          <span class="sr-only" role="status">{{ copied() ? 'Email address copied' : '' }}</span>
        </li>

        @for (link of links; track link.href; let i = $index) {
          <li ngxInView preset="fade-up" [delay]="0.08 * (i + 1)">
            <a
              [href]="link.href"
              target="_blank"
              rel="noopener"
              ngxHoverSpring
              class="flex items-baseline justify-between gap-6 py-8"
            >
              <span class="font-display text-3xl md:text-4xl">{{ link.label }}</span>
              <span class="hidden font-body text-ivory/50 md:block">{{ link.note }}</span>
              <span class="text-ivory/40" aria-hidden="true">↗</span>
            </a>
          </li>
        }
      </ul>
    </section>
  `,
})
export class Contact {
  protected readonly numeral = chapterNumeral('contact');
  protected readonly index = chapterIndex('contact');

  protected readonly calLink = 'devil-oper/15min';
  protected readonly email = 'sachinnnsingh0510@gmail.com';
  protected readonly links: ContactLink[] = [
    {
      label: 'LINKEDIN',
      href: 'https://www.linkedin.com/in/sachinasingh',
      note: 'Professional DMs welcome. Keep it career-related… or not.',
    },
    {
      label: 'GITHUB',
      href: 'https://github.com/CodeWithSachin',
      note: "Nx monorepos, FastAPI tools — maybe find this site's code.",
    },
  ];

  protected readonly copied = signal(false);
  private resetTimer?: ReturnType<typeof setTimeout>;

  protected async copyEmail(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.email);
    } catch {
      // Clipboard access denied: the address is on screen and the mailto works.
      return;
    }
    this.copied.set(true);
    clearTimeout(this.resetTimer);
    this.resetTimer = setTimeout(() => this.copied.set(false), 2000);
  }
}
