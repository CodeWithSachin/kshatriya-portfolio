import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  linkedSignal,
  viewChildren,
} from '@angular/core';
import gsap from 'gsap';
import { ScrubTimelineDirective } from '@code_with_sachin/ngx-gsap';
import { InViewDirective, MotionService } from '@code_with_sachin/ngx-motion';
import { chapterIndex, chapterNumeral } from '../core/chapters';
import { ContentService } from '../core/content.service';
import { ViewportService } from '../core/viewport.service';
import { AccentPipe } from '../shared/accent.pipe';

/**
 * ABOUT — "I AM STILL ALIVE." (जीवितोऽस्मि)
 *
 * The bio and spec table, then the career as something to explore: a list of
 * roles on one side, the selected role's story on the other. The Suryavansha
 * sun crest fills in as the section scrolls and leans toward the pointer.
 */
@Component({
  selector: 'app-about',
  imports: [ScrubTimelineDirective, InViewDirective, AccentPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      id="about"
      class="grain relative overflow-hidden bg-ink px-6 py-40 md:px-16"
      ngxScrub
      start="top 85%"
      end="bottom 20%"
      [scrub]="0.6"
      (timelineReady)="build($event)"
    >
      <!-- Suryavansha crest, sketch → filled. The outer box takes the scroll
           rotation, the inner one the pointer lean, so the two never fight. -->
      <div
        class="crest pointer-events-none absolute right-[-12%] top-[22rem] z-0 aspect-square w-[70vw] max-w-4xl -translate-y-1/2 opacity-90 md:right-[-6%] md:w-[46vw]"
        aria-hidden="true"
      >
        <div class="crest-lean absolute inset-0">
          <img
            class="sun-sketch absolute inset-0 h-full w-full"
            src="img/sun-sketch.svg"
            alt=""
            draggable="false"
          />
          <img
            class="sun-filled absolute inset-0 h-full w-full opacity-0"
            src="img/sun-filled.svg"
            alt=""
            draggable="false"
          />
        </div>
      </div>

      <!-- watermark -->
      <span
        class="text-stroke pointer-events-none absolute right-6 top-16 z-0 font-display text-[22vw] leading-none opacity-20 md:text-[14vw]"
        aria-hidden="true"
        >{{ index }}</span
      >

      <div class="relative z-10">
        <p
          class="mb-10 flex items-baseline justify-between text-[10px] tracking-[0.35em] text-sindoor-300"
        >
          <span
            ><span class="font-devanagari" lang="sa">{{ numeral }}</span> · ABOUT</span
          >
          <span class="text-ivory/40">
            V.S. 2083 ·
            <span class="font-devanagari text-sm text-kesariya-500" lang="sa">जीवितोऽस्मि</span>
          </span>
        </p>

        <h2 class="text-stroke-sindoor font-display text-[13vw] leading-[0.85] md:text-[9vw]">
          I AM STILL<br />ALIVE.
        </h2>

        <div class="mt-16 grid gap-14 md:grid-cols-2 md:gap-20">
          <!-- bio -->
          <div class="max-w-xl space-y-6 font-body text-lg text-ivory/75">
            @for (paragraph of about().bio; track $index) {
              <p ngxInView preset="fade-up" [delay]="0.12 * $index">
                @for (part of paragraph | accent; track $index) {
                  @if (part.accent < 0) {
                    {{ part.text }}
                  } @else {
                    <span [class]="part.accent % 2 ? 'text-kesariya-500' : 'text-sindoor-300'">{{
                      part.text
                    }}</span>
                  }
                }
              </p>
            }
          </div>

          <!-- spec table -->
          <dl class="max-w-md self-end font-body text-sm">
            @for (row of about().specs; track row.label) {
              <div
                class="flex items-baseline gap-3 border-b border-dotted border-ivory/15 py-4"
                ngxInView
                preset="fade-up"
                [delay]="0.05 * $index"
              >
                <dt class="w-24 shrink-0 text-[10px] tracking-[0.3em] text-ivory/40">
                  {{ row.label }}
                </dt>
                <dd class="flex-1 text-right text-ivory/85">
                  @if (row.dot) {
                    <span class="mr-2 inline-block size-1.5 rounded-full bg-sindoor-500"></span>
                  }
                  {{ row.value }}
                  @if (row.sa) {
                    <span class="font-devanagari ml-2 text-kesariya-500" lang="sa">{{
                      row.sa
                    }}</span>
                  }
                </dd>
              </div>
            }
          </dl>
        </div>

        <!-- career: pick a role, read its story -->
        @if (selected(); as role) {
          <div class="mt-28" ngxInView preset="fade-up">
            <p class="mb-8 text-[10px] tracking-[0.35em] text-ivory/40">
              <span class="font-devanagari text-sm text-sindoor-300" lang="sa">यात्रा</span> · THE
              ROAD SO FAR — PICK A STOP
            </p>

            <div class="grid gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-16">
              <div
                role="tablist"
                aria-label="Career"
                aria-orientation="vertical"
                class="flex flex-col border-l border-ivory/10"
              >
                @for (item of experiences(); track item.id) {
                  <button
                    #tab
                    type="button"
                    role="tab"
                    [id]="'about-tab-' + item.id"
                    [attr.aria-selected]="item.id === role.id"
                    aria-controls="about-panel"
                    [tabindex]="item.id === role.id ? 0 : -1"
                    (click)="selectedId.set(item.id)"
                    (keydown)="onKeydown($event)"
                    class="group relative -ml-px border-l-2 py-4 pl-6 pr-2 text-left transition-colors duration-300"
                    [class]="
                      item.id === role.id
                        ? 'border-sindoor-500'
                        : 'border-transparent hover:border-ivory/30'
                    "
                  >
                    <span
                      class="block text-[10px] tracking-[0.3em] transition-colors"
                      [class]="item.id === role.id ? 'text-sindoor-300' : 'text-ivory/35'"
                    >
                      {{ item.period }} · {{ item.city }}
                    </span>
                    <span
                      class="mt-1 block font-display text-2xl leading-tight transition-colors md:text-3xl"
                      [class]="
                        item.id === role.id
                          ? 'text-ivory'
                          : 'text-ivory/45 group-hover:text-ivory/75'
                      "
                    >
                      {{ item.company }}
                    </span>
                    <span class="mt-1 block font-body text-sm text-ivory/50">{{ item.role }}</span>
                  </button>
                }
              </div>

              <div
                id="about-panel"
                role="tabpanel"
                tabindex="0"
                [attr.aria-labelledby]="'about-tab-' + role.id"
                class="rounded-2xl border border-ivory/12 bg-ink-soft/80 p-8 backdrop-blur-sm md:p-10"
              >
                <!-- Keyed on the role so the entrance replays on every change. -->
                @for (current of [role]; track current.id) {
                  <div class="panel-in">
                    <p class="text-[10px] tracking-[0.3em] text-kesariya-500">
                      {{ current.company }} · {{ current.city }}
                    </p>
                    <h3 class="mt-3 font-display text-3xl leading-tight md:text-4xl">
                      {{ current.role }}
                    </h3>
                    <p class="mt-5 font-body text-ivory/70">{{ current.summary }}</p>

                    @if (current.highlights.length) {
                      <ul class="mt-6 space-y-3 font-body text-sm text-ivory/75">
                        @for (line of current.highlights; track line) {
                          <li class="flex gap-3">
                            <span
                              class="mt-2 size-1.5 shrink-0 rounded-full bg-sindoor-500"
                              aria-hidden="true"
                            ></span>
                            {{ line }}
                          </li>
                        }
                      </ul>
                    }

                    @if (current.tools.length) {
                      <div class="mt-8 flex flex-wrap gap-2">
                        @for (tool of current.tools; track tool) {
                          <span
                            class="rounded-full border border-ivory/15 px-3 py-1 font-body text-[10px] tracking-[0.2em] text-ivory/55"
                          >
                            {{ tool }}
                          </span>
                        }
                      </div>
                    }
                  </div>
                }
              </div>
            </div>
          </div>
        }
      </div>
    </section>
  `,
  styles: `
    .panel-in {
      animation: panel-in 0.45s var(--ease-silk) both;
    }
    @keyframes panel-in {
      from {
        opacity: 0;
        transform: translateY(12px);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .panel-in {
        animation: none;
      }
    }
  `,
})
export class About {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly content = inject(ContentService);
  private readonly tabs = viewChildren<ElementRef<HTMLButtonElement>>('tab');

  protected readonly numeral = chapterNumeral('about');
  protected readonly index = chapterIndex('about');

  protected readonly about = computed(() => this.content.site().about);
  protected readonly experiences = this.content.experiences;

  /**
   * The chosen role. Starts on the most recent one, and falls back to it again
   * if the list changes and the chosen role is no longer in it.
   */
  protected readonly selectedId = linkedSignal<string[], string | undefined>({
    source: () => this.experiences().map((item) => item.id),
    computation: (ids, previous) =>
      previous?.value && ids.includes(previous.value) ? previous.value : ids[0],
  });
  protected readonly selected = computed(() =>
    this.experiences().find((item) => item.id === this.selectedId()),
  );

  constructor() {
    const motion = inject(MotionService);
    const viewport = inject(ViewportService);
    const destroyRef = inject(DestroyRef);

    // The crest leans a few pixels toward the pointer. Mouse only.
    afterNextRender(() => {
      if (motion.reduced || viewport.coarse()) return;
      const section = this.host.nativeElement.querySelector<HTMLElement>('#about');
      const lean = this.host.nativeElement.querySelector<HTMLElement>('.crest-lean');
      if (!section || !lean) return;

      const moveX = gsap.quickTo(lean, 'x', { duration: 0.8, ease: 'power3.out' });
      const moveY = gsap.quickTo(lean, 'y', { duration: 0.8, ease: 'power3.out' });
      const onMove = (event: PointerEvent) => {
        const box = section.getBoundingClientRect();
        moveX(((event.clientX - box.left) / box.width - 0.5) * 36);
        moveY(((event.clientY - box.top) / box.height - 0.5) * 36);
      };
      section.addEventListener('pointermove', onMove, { passive: true });
      destroyRef.onDestroy(() => {
        section.removeEventListener('pointermove', onMove);
        gsap.killTweensOf(lean);
      });
    });
  }

  /** Arrow keys, Home and End move through the roles, as a tab list should. */
  protected onKeydown(event: KeyboardEvent): void {
    const ids = this.experiences().map((item) => item.id);
    const current = ids.indexOf(this.selectedId() ?? '');
    const last = ids.length - 1;
    const next =
      event.key === 'ArrowDown' || event.key === 'ArrowRight'
        ? (current + 1) % ids.length
        : event.key === 'ArrowUp' || event.key === 'ArrowLeft'
          ? (current + last) % ids.length
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? last
              : -1;
    if (next < 0) return;

    event.preventDefault();
    this.selectedId.set(ids[next]);
    this.tabs()[next]?.nativeElement.focus();
  }

  protected build(tl: gsap.core.Timeline): void {
    const stage = this.host.nativeElement;
    const sketch = stage.querySelector<HTMLElement>('.sun-sketch');
    const filled = stage.querySelector<HTMLElement>('.sun-filled');
    const crest = stage.querySelector<HTMLElement>('.crest');

    if (filled) tl.fromTo(filled, { autoAlpha: 0 }, { autoAlpha: 1, duration: 6, ease: 'none' }, 0);
    if (sketch)
      tl.fromTo(sketch, { autoAlpha: 0.9 }, { autoAlpha: 0.15, duration: 6, ease: 'none' }, 0);
    if (crest) tl.fromTo(crest, { rotate: -8 }, { rotate: 6, duration: 6, ease: 'none' }, 0);
  }
}
