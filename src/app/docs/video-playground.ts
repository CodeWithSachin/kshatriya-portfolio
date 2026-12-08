import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  DEFAULT_CONTROLS,
  NgxVideoPlayer,
  detectProvider,
  type VideoControls,
  type VideoProviderInput,
  type VideoSkin,
  type VideoTextTrack,
} from '@code_with_sachin/ngx-video-js';

import { AnalyticsService } from '../core/analytics/analytics.service';
import { CodeBlock } from './code-block';

interface Preset {
  label: string;
  url: string;
  poster: string;
  /** Tiny image blurred behind the poster while it loads. Empty when there is none. */
  placeholder: string;
  posterAlt: string;
  /** Mux storyboard VTT — drives the hover previews on the time slider. */
  storyboard: string;
}

/** Mux's public sample assets, plus the reference DASH and YouTube clips. */
const BIKE = 'BV3YZtogl89mg9VcNBhhnHm02Y34zI1nlMuMQfAbl3dM';
const LADDER = 'lhnU49l1VGi3zrTAZhDm9LUUxSjpaPW9BL4jY25Kwo4';

const PRESETS: Preset[] = [
  {
    label: 'mp4',
    url: `https://stream.mux.com/${BIKE}/highest.mp4`,
    poster: `https://image.mux.com/${BIKE}/thumbnail.webp`,
    placeholder: `https://image.mux.com/${BIKE}/thumbnail.webp?width=32`,
    posterAlt: 'Cyclist riding past a warehouse at dusk',
    storyboard: `https://image.mux.com/${BIKE}/storyboard.vtt`,
  },
  {
    label: 'hls · m3u8',
    url: `https://stream.mux.com/${LADDER}.m3u8`,
    poster: `https://image.mux.com/${LADDER}/thumbnail.webp`,
    placeholder: `https://image.mux.com/${LADDER}/thumbnail.webp?width=32`,
    posterAlt: 'Opening frame of the sample stream',
    storyboard: `https://image.mux.com/${LADDER}/storyboard.vtt`,
  },
  {
    label: 'dash · mpd',
    url: 'https://dash.akamaized.net/akamai/bbb_30fps/bbb_30fps.mpd',
    poster: '',
    placeholder: '',
    posterAlt: '',
    storyboard: '',
  },
  {
    label: 'youtube',
    url: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    poster: '',
    placeholder: '',
    posterAlt: '',
    storyboard: '',
  },
];

/**
 * Sample subtitles, built as `data:` URIs so the demo ships no files and needs
 * no CORS headers. Real tracks are ordinary `.vtt` URLs.
 */
const SAMPLE_CUES: Record<string, [string, string, string]> = {
  en: [
    'This is a WebVTT subtitle track.',
    'Pick a language from the settings menu.',
    'Tracks come straight from the tracks input.',
  ],
  hi: ['यह एक WebVTT उपशीर्षक ट्रैक है।', 'सेटिंग्स मेन्यू से भाषा चुनें।', 'ट्रैक सीधे tracks इनपुट से आते हैं।'],
  es: [
    'Esta es una pista de subtítulos WebVTT.',
    'Elige un idioma en el menú de ajustes.',
    'Las pistas vienen de la entrada tracks.',
  ],
};

const CUE_TIMES = [
  ['00:00.000', '00:08.000'],
  ['00:08.000', '00:20.000'],
  ['00:20.000', '01:00.000'],
];

function vttDataUri(lines: readonly string[]): string {
  const body = [
    'WEBVTT',
    '',
    ...CUE_TIMES.flatMap(([from, to], i) => [`${from} --> ${to}`, lines[i], '']),
  ].join('\n');
  return `data:text/vtt;charset=utf-8,${encodeURIComponent(body)}`;
}

const SAMPLE_TRACKS: VideoTextTrack[] = [
  { src: vttDataUri(SAMPLE_CUES['en']), srclang: 'en', label: 'English', default: true },
  { src: vttDataUri(SAMPLE_CUES['hi']), srclang: 'hi', label: 'हिन्दी' },
  { src: vttDataUri(SAMPLE_CUES['es']), srclang: 'es', label: 'Español' },
];

/** Kept short in the generated snippet — a data URI would run for pages. */
const SAMPLE_TRACK_SNIPPET = SAMPLE_TRACKS.map((t, i) => ({
  ...t,
  src: `/captions/${['en', 'hi', 'es'][i]}.vtt`,
}));

type Preload = 'none' | 'metadata' | 'auto';
type Fit = 'contain' | 'cover';
type CrossOrigin = '' | 'anonymous' | 'use-credentials';
type StreamType = '' | 'on-demand' | 'live';

/**
 * The locale packs `@videojs/html` ships, plus the built-in English. Listing
 * them here rather than importing `LOCALES` keeps the docs bundle from pulling
 * in the i18n entrypoint just to render a dropdown.
 */
const LOCALES = [
  '',
  'en',
  'ar',
  'az',
  'bg',
  'bn',
  'bs',
  'ca',
  'cs',
  'cy',
  'da',
  'de',
  'el',
  'es',
  'et',
  'eu',
  'fa',
  'fi',
  'fr',
  'gd',
  'gl',
  'he',
  'hi',
  'hr',
  'hu',
  'id',
  'it',
  'ja',
  'ko',
  'lt',
  'lv',
  'mr',
  'nb',
  'ne',
  'nl',
  'nn',
  'oc',
  'pl',
  'pt-BR',
  'pt-PT',
  'ro',
  'ru',
  'sk',
  'sl',
  'sr',
  'sv',
  'te',
  'th',
  'tr',
  'uk',
  'vi',
  'zh-CN',
  'zh-TW',
];

const PROVIDERS: VideoProviderInput[] = ['auto', 'video', 'hls', 'dash', 'youtube', 'vimeo'];

/** Grouped the way the skin is laid out, so the list reads like the player. */
const CONTROL_GROUPS: { label: string; keys: (keyof VideoControls)[] }[] = [
  { label: 'LAYERS', keys: ['poster', 'bufferingIndicator', 'errorDialog', 'overlay'] },
  {
    label: 'PRIMARY ROW',
    keys: [
      'controlBar',
      'playButton',
      'muteButton',
      'volumeSlider',
      'currentTime',
      'progressBar',
      'chapters',
      'thumbnailPreview',
      'remainingTime',
      'captionsButton',
    ],
  },
  {
    label: 'SETTINGS MENU',
    keys: ['settingsMenu', 'qualityMenu', 'audioMenu', 'speedMenu', 'captionsMenu'],
  },
  {
    label: 'SECONDARY ROW',
    keys: ['castButton', 'airplayButton', 'pipButton', 'fullscreenButton'],
  },
  {
    label: 'INPUT LAYER',
    keys: [
      'hotkeys',
      'gestures',
      'tooltips',
      'statusAnnouncer',
      'volumeIndicator',
      'statusIndicator',
      'seekIndicator',
    ],
  },
];

/**
 * Live playground for `<ngx-video-player>` — every input wired to a control,
 * plus the CSS custom properties the Video.js skin reads.
 */
@Component({
  selector: 'app-video-playground',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgxVideoPlayer, CodeBlock],
  template: `
    <div class="rounded-2xl border border-ivory/10 p-4 sm:p-6 md:p-8">
      <div class="grid gap-10 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start">
        <!--
          Preview. It follows the scroll only in the two-column layout (lg and
          up), where it sits beside the controls. In one column it would stick
          on top of the controls scrolling up underneath it.
        -->
        <div class="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24">
          <div
            [style.--media-accent-color]="accent()"
            [style.--media-border-radius]="radius() + 'px'"
            [style.--media-object-fit]="fit()"
          >
            @if (mounted()) {
              <ngx-video-player
                class="block w-full"
                [style.aspect-ratio]="'16 / 9'"
                [style.--media-accent-text-color]="accentText()"
                [style.--media-object-position]="objectPosition()"
                [style.--media-scale-unit]="scaleUnit() + 'px'"
                [style.--media-poster-placeholder-blur]="blur() + 'px'"
                [src]="src()"
                (playing)="onVideo('video_start')"
                (ended)="onVideo('video_complete')"
                [provider]="provider()"
                [skin]="skin()"
                [controls]="controls()"
                [lang]="lang()"
                [streamType]="streamType()"
                [tracks]="tracks()"
                [poster]="posterOn() ? preset().poster : ''"
                [posterAlt]="preset().posterAlt"
                [placeholder]="placeholderOn() ? preset().placeholder : ''"
                [preload]="preload()"
                [crossOrigin]="crossOrigin()"
                [autoplay]="autoplay()"
                [muted]="muted()"
                [loop]="loop()"
                [disablePictureInPicture]="noPip()"
                [disableRemotePlayback]="noRemote()"
              />
            } @else {
              <div class="aspect-video w-full rounded-2xl bg-ink-soft"></div>
            }
          </div>

          <p class="font-body text-xs text-ivory/40">
            Keyboard: space or <kbd>k</kbd> play · <kbd>m</kbd> mute · <kbd>c</kbd> captions ·
            <kbd>f</kbd> fullscreen · <kbd>j</kbd>/<kbd>l</kbd> seek 10s · <kbd>0</kbd>–<kbd>9</kbd>
            jump. Double-tap the left or right third to seek. All of it ships inside the skin.
          </p>

          <app-code-block lang="html" [code]="snippet()" />
        </div>

        <!-- Controls -->
        <div class="flex flex-col gap-7">
          <section class="flex flex-col gap-3">
            <span [class]="legend">SOURCE URL</span>
            <div class="flex gap-2">
              <input
                type="url"
                spellcheck="false"
                placeholder="https://…/video.mp4"
                [value]="draft()"
                (input)="draft.set(text($event))"
                (keydown.enter)="load()"
                [class]="field + ' min-w-0 flex-1 py-2'"
                aria-label="Video URL"
              />
              <button type="button" [class]="chip(false)" (click)="load()">Load</button>
            </div>
            <div class="flex flex-wrap gap-2">
              @for (p of presets; track p.url) {
                <button type="button" (click)="pick(p)" [class]="chip(preset() === p)">
                  {{ p.label }}
                </button>
              }
            </div>
          </section>

          <section class="flex flex-col gap-2">
            <span [class]="legend">PROVIDER</span>
            <div class="flex flex-wrap gap-2">
              @for (p of providers; track p) {
                <button type="button" (click)="setProvider(p)" [class]="chip(provider() === p)">
                  {{ p }}
                </button>
              }
            </div>
            <p class="font-body text-xs text-ivory/40">
              @if (provider() === 'auto') {
                Detected <span class="text-kesariya-300">{{ resolved() }}</span> from the URL.
              } @else {
                Forced — auto would have picked
                <span class="text-kesariya-300">{{ detected() }}</span>.
              }
              hls uses &lt;hlsjs-video&gt;, so the quality and audio menus fill in.
            </p>
          </section>

          <section class="flex flex-col gap-2">
            <span [class]="legend">UI LANGUAGE</span>
            <select
              [value]="lang()"
              (change)="lang.set(text($event))"
              [class]="field + ' py-2'"
              aria-label="Player UI language"
            >
              @for (l of locales; track l) {
                <option [value]="l">{{ localeName(l) }}</option>
              }
            </select>
            <p class="font-body text-xs text-ivory/40">
              Every label, tooltip and status message in the skin. The pack loads on demand — pick
              one and watch the network tab. Empty follows the page's own lang attribute.
            </p>
          </section>

          <section class="flex flex-col gap-2">
            <span [class]="legend">SKIN</span>
            <div class="flex flex-wrap gap-2">
              @for (k of skins; track k) {
                <button type="button" (click)="setSkin(k)" [class]="chip(skin() === k)">
                  {{ k }}
                </button>
              }
            </div>
            <p class="font-body text-xs text-ivory/40">
              A different element pair, not a mode: live puts a LIVE pill where the duration was and
              turns the time slider into the DVR window. These samples are recordings, so the pill
              sits at the edge and stays grey.
            </p>
          </section>

          <section class="flex flex-col gap-2">
            <span [class]="legend">STREAM TYPE</span>
            <div class="flex flex-wrap gap-2">
              @for (t of streamTypes; track t) {
                <button type="button" (click)="setStreamType(t)" [class]="chip(streamType() === t)">
                  {{ t || 'infer' }}
                </button>
              }
            </div>
            <p class="font-body text-xs text-ivory/40">
              Only the live skin renders anything for this. Ignored by native &lt;video&gt; — set it
              on an hls or dash source.
            </p>
          </section>

          <section class="flex flex-col gap-4">
            <div class="flex items-baseline justify-between gap-3">
              <span [class]="legend">SKIN PARTS</span>
              <div class="flex gap-2">
                <button type="button" (click)="allParts(true)" [class]="chip(false)">all</button>
                <button type="button" (click)="allParts(false)" [class]="chip(false)">none</button>
              </div>
            </div>
            <p class="font-body text-xs text-ivory/40">
              Each one is an &#64;if in the ejected skin, so an unchecked box means the element is
              not in the DOM — there is no rule to override and nothing to switch back on. Removing
              a control also removes its keyboard and gesture equivalents: drop the progress bar and
              seeking stops working entirely.
            </p>
            @if (skin() !== 'custom') {
              <p
                class="rounded-lg border border-kesariya-300/30 px-3 py-2 font-body text-xs text-kesariya-300"
              >
                The packaged skins keep their UI in a shadow root and expose no switches. Touch any
                box below and the player swaps to skin="custom", which is where these apply.
              </p>
            }
            @for (group of controlGroups; track group.label) {
              <div class="flex flex-col gap-2">
                <span class="font-body text-[10px] tracking-[0.25em] text-ivory/30">
                  {{ group.label }}
                </span>
                @for (key of group.keys; track key) {
                  <label class="flex items-center gap-3">
                    <input
                      type="checkbox"
                      [checked]="isOn(key)"
                      (change)="setPart(key, checked($event))"
                      class="accent-sindoor-500"
                    />
                    <span class="font-body text-sm text-ivory/80">{{ key }}</span>
                  </label>
                }
              </div>
            }
          </section>

          <section class="flex flex-col gap-3">
            <span [class]="legend">CONTROLS</span>
            @for (c of controlFlags; track c.label) {
              <label class="flex items-center gap-3">
                <input
                  type="checkbox"
                  [checked]="c.on()"
                  (change)="c.set(checked($event))"
                  class="accent-sindoor-500"
                />
                <span class="font-body text-sm text-ivory/80">{{ c.label }}</span>
              </label>
            }
            <p class="font-body text-xs text-ivory/40">
              Controls hide themselves when the media says it cannot do the thing, which is the only
              lever the skin gives you. disableRemotePlayback removes AirPlay and Cast.
              disablePictureInPicture blocks the browser's own auto-PiP but does not remove the
              skin's PiP button in 10.0.0-beta.27 — watch it stay put. Both are read when the media
              attaches, so they remount.
            </p>
          </section>

          <section class="flex flex-col gap-3">
            <span [class]="legend">TEXT TRACKS</span>
            @if (isEmbed()) {
              <p class="font-body text-xs text-kesariya-300">
                ⚠ {{ resolved() }} renders an iframe — a &lt;track&gt; child has nothing to attach
                to. Captions come from the embed's own player.
              </p>
            }
            <label class="flex items-center gap-3">
              <input
                type="checkbox"
                [checked]="captionsOn()"
                (change)="setCaptions(checked($event))"
                class="accent-sindoor-500"
              />
              <span class="font-body text-sm text-ivory/80"
                >sample subtitles · en / हिन्दी / es</span
              >
            </label>
            <label class="flex items-center gap-3">
              <input
                type="checkbox"
                [checked]="thumbsOn()"
                [disabled]="!preset().storyboard"
                (change)="setThumbs(checked($event))"
                class="accent-sindoor-500 disabled:opacity-40"
              />
              <span
                class="font-body text-sm"
                [class]="preset().storyboard ? 'text-ivory/80' : 'text-ivory/35'"
              >
                storyboard thumbnails
              </span>
            </label>

            @for (t of custom(); track t.src) {
              <div class="flex items-center gap-2 rounded-lg border border-ivory/10 px-3 py-2">
                <span class="min-w-0 flex-1 truncate font-body text-xs text-ivory/70">
                  {{ t.label }} · {{ t.srclang }}
                </span>
                <button type="button" (click)="removeTrack(t)" [class]="chip(false) + ' shrink-0'">
                  remove
                </button>
              </div>
            }

            <div class="grid grid-cols-[1fr_4.5rem] gap-2">
              <input
                type="text"
                placeholder="Label"
                [value]="newLabel()"
                (input)="newLabel.set(text($event))"
                [class]="field + ' py-2'"
                aria-label="Track label"
              />
              <input
                type="text"
                placeholder="lang"
                [value]="newLang()"
                (input)="newLang.set(text($event))"
                [class]="field + ' py-2'"
                aria-label="Track language code"
              />
              <input
                type="url"
                spellcheck="false"
                placeholder="https://…/subs.vtt"
                [value]="newSrc()"
                (input)="newSrc.set(text($event))"
                (keydown.enter)="addTrack()"
                [class]="field + ' min-w-0 py-2'"
                aria-label="Track URL"
              />
              <button type="button" (click)="addTrack()" [class]="chip(false)">Add</button>
            </div>
            <p class="font-body text-xs text-ivory/40">
              A track on another origin needs crossorigin below, or the browser drops it. Editing
              the list remounts the player: adding a track to a live media element makes
              @videojs/html 10 beta enable one more of the existing tracks too, so two languages end
              up drawn over each other.
            </p>
          </section>

          <section class="flex flex-col gap-2">
            <span [class]="legend">PRELOAD</span>
            <div class="flex flex-wrap gap-2">
              @for (p of preloads; track p) {
                <button type="button" (click)="setPreload(p)" [class]="chip(preload() === p)">
                  {{ p }}
                </button>
              }
            </div>
          </section>

          <section class="flex flex-col gap-2">
            <span [class]="legend">CROSSORIGIN</span>
            <div class="flex flex-wrap gap-2">
              @for (c of crossOrigins; track c) {
                <button
                  type="button"
                  (click)="setCrossOrigin(c)"
                  [class]="chip(crossOrigin() === c)"
                >
                  {{ c || 'unset' }}
                </button>
              }
            </div>
          </section>

          <section class="flex flex-col gap-3">
            <span [class]="legend">FLAGS</span>
            @for (f of flags; track f.label) {
              <label class="flex items-center gap-3">
                <input
                  type="checkbox"
                  [checked]="f.on()"
                  (change)="f.set(checked($event))"
                  class="accent-sindoor-500"
                />
                <span class="font-body text-sm text-ivory/80">{{ f.label }}</span>
                @if (f.disabled?.()) {
                  <span class="font-body text-xs text-kesariya-300">⚠ needs muted</span>
                }
              </label>
            }
            <p class="font-body text-xs text-ivory/40">
              Poster and the skin variables apply live. Source, provider, tracks, preload,
              crossorigin and autoplay are read when the media element loads, so those remount the
              player.
            </p>
          </section>

          <section class="flex flex-col gap-3">
            <span [class]="legend">SKIN VARIABLES</span>
            <label class="flex items-center justify-between gap-3">
              <span class="font-body text-sm text-ivory/80">--media-accent-color</span>
              <input
                type="color"
                [value]="accent()"
                (input)="accent.set(text($event))"
                [class]="swatch"
                aria-label="Accent colour"
              />
            </label>
            <label class="flex items-center justify-between gap-3">
              <span class="font-body text-sm text-ivory/80">--media-border-radius</span>
              <input
                type="number"
                min="0"
                max="48"
                [value]="radius()"
                (input)="radius.set(clamp(num($event), 0, 48))"
                [class]="field + ' w-24 py-2'"
              />
            </label>
            <label class="flex items-center justify-between gap-3">
              <span class="font-body text-sm text-ivory/80">--media-accent-text-color</span>
              <input
                type="color"
                [value]="accentText()"
                (input)="accentText.set(text($event))"
                [class]="swatch"
                aria-label="Accent text colour"
              />
            </label>
            <label class="flex items-center justify-between gap-3">
              <span class="font-body text-sm text-ivory/80">--media-scale-unit</span>
              <input
                type="number"
                min="10"
                max="32"
                [value]="scaleUnit()"
                (input)="scaleUnit.set(clamp(num($event), 10, 32))"
                [class]="field + ' w-24 py-2'"
              />
            </label>
            <label class="flex items-center justify-between gap-3">
              <span class="font-body text-sm text-ivory/80">--media-poster-placeholder-blur</span>
              <input
                type="number"
                min="0"
                max="60"
                [value]="blur()"
                (input)="blur.set(clamp(num($event), 0, 60))"
                [class]="field + ' w-24 py-2'"
              />
            </label>
            <div class="flex flex-col gap-2">
              <span class="font-body text-sm text-ivory/80">--media-object-fit</span>
              <div class="flex flex-wrap gap-2">
                @for (f of fits; track f) {
                  <button type="button" (click)="fit.set(f)" [class]="chip(fit() === f)">
                    {{ f }}
                  </button>
                }
              </div>
            </div>
            <div class="flex flex-col gap-2">
              <span class="font-body text-sm text-ivory/80">--media-object-position</span>
              <div class="flex flex-wrap gap-2">
                @for (p of positions; track p) {
                  <button
                    type="button"
                    (click)="objectPosition.set(p)"
                    [class]="chip(objectPosition() === p)"
                  >
                    {{ p }}
                  </button>
                }
              </div>
            </div>
          </section>

          <button type="button" [class]="btnGhost" (click)="reload()">Reload player ↻</button>
        </div>
      </div>
    </div>
  `,
  styles: `
    :where(:host) {
      display: block;
    }
    kbd {
      border-radius: 4px;
      background: rgb(255 255 255 / 0.08);
      padding: 0 4px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    }
  `,
})
export class VideoPlayground {
  protected readonly legend = 'text-[10px] tracking-[0.3em] text-ivory/40';
  protected readonly field =
    'rounded-lg border border-ivory/15 bg-ink-soft px-4 py-3 font-body text-sm text-ivory outline-none focus:border-sindoor-500';
  protected readonly swatch =
    'size-9 cursor-pointer rounded-lg border border-ivory/15 bg-transparent p-1';
  protected readonly btnGhost =
    'rounded-full border border-ivory/20 px-6 py-3 font-body text-sm text-ivory/80 transition-transform hover:scale-[1.03]';

  protected readonly presets = PRESETS;
  protected readonly providers = PROVIDERS;
  protected readonly preloads: Preload[] = ['none', 'metadata', 'auto'];
  protected readonly crossOrigins: CrossOrigin[] = ['', 'anonymous', 'use-credentials'];
  protected readonly fits: Fit[] = ['contain', 'cover'];
  protected readonly positions = ['center', 'top', 'bottom', 'left', 'right'];
  protected readonly streamTypes: StreamType[] = ['', 'on-demand', 'live'];
  protected readonly skins: VideoSkin[] = ['video', 'live', 'custom'];
  protected readonly controlGroups = CONTROL_GROUPS;
  protected readonly locales = LOCALES;

  protected readonly preset = signal(PRESETS[0]);
  protected readonly src = signal(PRESETS[0].url);
  /** What is typed in the box, applied to `src` on Load. */
  protected readonly draft = signal(PRESETS[0].url);
  protected readonly provider = signal<VideoProviderInput>('auto');

  protected readonly captionsOn = signal(false);
  protected readonly thumbsOn = signal(true);
  protected readonly custom = signal<VideoTextTrack[]>([]);
  protected readonly newLabel = signal('');
  protected readonly newLang = signal('');
  protected readonly newSrc = signal('');

  protected readonly posterOn = signal(true);
  protected readonly placeholderOn = signal(true);
  protected readonly preload = signal<Preload>('metadata');
  protected readonly crossOrigin = signal<CrossOrigin>('anonymous');
  protected readonly autoplay = signal(false);
  protected readonly muted = signal(false);
  protected readonly loop = signal(false);

  protected readonly lang = signal('');
  protected readonly skin = signal<VideoSkin>('video');
  protected readonly controls = signal<VideoControls>({});
  protected readonly streamType = signal<StreamType>('');
  protected readonly noPip = signal(false);
  protected readonly noRemote = signal(false);

  protected readonly accent = signal('#f4771f');
  protected readonly accentText = signal('#ffffff');
  protected readonly radius = signal(28);
  protected readonly scaleUnit = signal(16);
  protected readonly blur = signal(20);
  protected readonly fit = signal<Fit>('contain');
  protected readonly objectPosition = signal('center');

  protected readonly mounted = signal(true);

  protected readonly detected = computed(() => detectProvider(this.src()));
  protected readonly resolved = computed(() =>
    this.provider() === 'auto' ? this.detected() : this.provider(),
  );
  protected readonly isEmbed = computed(
    () => this.resolved() === 'youtube' || this.resolved() === 'vimeo',
  );

  protected readonly tracks = computed<VideoTextTrack[]>(() => [
    ...(this.captionsOn() ? SAMPLE_TRACKS : []),
    ...(this.thumbsOn() && this.preset().storyboard
      ? [
          {
            src: this.preset().storyboard,
            kind: 'metadata' as const,
            label: 'thumbnails',
            default: true,
          },
        ]
      : []),
    ...this.custom(),
  ]);

  protected readonly controlFlags = [
    {
      label: 'disableRemotePlayback',
      on: this.noRemote,
      set: (v: boolean) => {
        this.noRemote.set(v);
        this.reload();
      },
    },
    {
      label: 'disablePictureInPicture',
      on: this.noPip,
      set: (v: boolean) => {
        this.noPip.set(v);
        this.reload();
      },
    },
  ];

  protected readonly flags = [
    { label: 'poster', on: this.posterOn, set: (v: boolean) => this.posterOn.set(v) },
    {
      label: 'placeholder (blurred)',
      on: this.placeholderOn,
      set: (v: boolean) => this.placeholderOn.set(v),
    },
    {
      label: 'autoplay',
      on: this.autoplay,
      set: (v: boolean) => {
        this.autoplay.set(v);
        this.reload();
      },
      // Every browser blocks an unmuted autoplay, so flag the combination.
      disabled: computed(() => this.autoplay() && !this.muted()),
    },
    { label: 'muted', on: this.muted, set: (v: boolean) => this.muted.set(v) },
    { label: 'loop', on: this.loop, set: (v: boolean) => this.loop.set(v) },
  ];

  protected readonly snippet = computed(() => {
    const p = this.preset();
    const lines = [`  src="${this.src()}"`];
    if (this.provider() !== 'auto') lines.push(`  provider="${this.provider()}"`);
    if (this.skin() !== 'video') lines.push(`  skin="${this.skin()}"`);
    if (this.skin() === 'custom' && Object.keys(this.controls()).length) {
      lines.push(`  [controls]="controls"`);
    }
    if (this.lang()) lines.push(`  lang="${this.lang()}"`);
    if (this.streamType()) lines.push(`  streamType="${this.streamType()}"`);
    if (this.posterOn() && p.poster) lines.push(`  poster="${p.poster}"`);
    if (this.posterOn() && p.posterAlt) lines.push(`  posterAlt="${p.posterAlt}"`);
    if (this.placeholderOn() && p.placeholder) lines.push(`  placeholder="${p.placeholder}"`);
    if (this.preload() !== 'metadata') lines.push(`  preload="${this.preload()}"`);
    if (this.crossOrigin()) lines.push(`  crossOrigin="${this.crossOrigin()}"`);
    for (const f of ['autoplay', 'muted', 'loop'] as const) {
      if (this[f]()) lines.push(`  ${f}`);
    }
    if (this.noPip()) lines.push('  disablePictureInPicture');
    if (this.noRemote()) lines.push('  disableRemotePlayback');
    if (this.snippetTracks().length) lines.push(`  [tracks]="tracks"`);

    return `<ngx-video-player\n${lines.join('\n')}\n/>${this.controlsSnippet()}${this.tracksSnippet()}

<style>
  ngx-video-player {
    aspect-ratio: 16 / 9;
    --media-accent-color: ${this.accent()};
    --media-accent-text-color: ${this.accentText()};
    --media-border-radius: ${this.radius()}px;
    --media-scale-unit: ${this.scaleUnit()}px;
    --media-object-fit: ${this.fit()};
    --media-object-position: ${this.objectPosition()};
    --media-poster-placeholder-blur: ${this.blur()}px;
  }
</style>`;
  });

  /** The sample subtitles are data URIs; show them as the files they stand in for. */
  private readonly snippetTracks = computed<VideoTextTrack[]>(() => [
    ...(this.captionsOn() ? SAMPLE_TRACK_SNIPPET : []),
    ...this.tracks().filter((t) => !SAMPLE_TRACKS.includes(t)),
  ]);

  /** The off switches only — the defaults are all true, so on ones are noise. */
  private readonly controlsSnippet = computed(() => {
    if (this.skin() !== 'custom') return '';
    const off = Object.entries(this.controls()).filter(([, on]) => !on);
    if (!off.length) return '';
    const rows = off.map(([key]) => `  ${key}: false,`).join('\n');
    return `\n\n// in the component\nreadonly controls: VideoControls = {\n${rows}\n};`;
  });

  private readonly tracksSnippet = computed(() => {
    const tracks = this.snippetTracks();
    if (!tracks.length) return '';
    const rows = tracks.map((t) => `  ${JSON.stringify(t)},`).join('\n');
    return `\n\n// in the component\nreadonly tracks: VideoTextTrack[] = [\n${rows}\n];`;
  });

  private readonly analytics = inject(AnalyticsService);

  /** Once per clip per page view: pausing and resuming is not a new start. */
  protected onVideo(name: 'video_start' | 'video_complete'): void {
    const source = this.preset().label || 'custom url';
    this.analytics.trackOnce(`${name}:${this.src()}`, {
      name,
      params: { package: this.analytics.currentPackage(), source },
    });
  }

  protected pick(p: Preset): void {
    this.analytics.playground('preset', p.label);
    this.preset.set(p);
    this.draft.set(p.url);
    this.src.set(p.url);
    this.reload();
  }

  /** A typed URL keeps the current preset's poster only if it is the same clip. */
  protected load(): void {
    const url = this.draft().trim();
    if (!url || url === this.src()) return;
    this.analytics.playground('load_url');
    if (url !== this.preset().url) this.preset.set(BLANK_PRESET);
    this.src.set(url);
    this.reload();
  }

  protected setProvider(p: VideoProviderInput): void {
    if (this.provider() === p) return;
    this.analytics.playground('provider', String(p));
    this.provider.set(p);
    this.reload();
  }

  protected setPreload(p: Preload): void {
    if (this.preload() === p) return;
    this.analytics.playground('preload', p);
    this.preload.set(p);
    this.reload();
  }

  protected isOn(key: keyof VideoControls): boolean {
    return this.controls()[key] ?? DEFAULT_CONTROLS[key];
  }

  /**
   * Live on the ejected skin — no remount, it is an Angular template rather
   * than a custom element. Reaching for a part on a packaged skin is a request
   * for the one that honours it, so switch rather than ignore the click.
   */
  protected setPart(key: keyof VideoControls, on: boolean): void {
    this.controls.update((current) => ({ ...current, [key]: on }));
    this.useCustomSkin();
  }

  protected allParts(on: boolean): void {
    const next: VideoControls = {};
    for (const group of CONTROL_GROUPS) for (const key of group.keys) next[key] = on;
    this.controls.set(next);
    this.useCustomSkin();
  }

  private useCustomSkin(): void {
    if (this.skin() !== 'custom') this.setSkin('custom');
  }

  protected setSkin(k: VideoSkin): void {
    if (this.skin() === k) return;
    this.analytics.playground('skin', k);
    this.skin.set(k);
    this.reload();
  }

  protected setStreamType(t: StreamType): void {
    if (this.streamType() === t) return;
    this.analytics.playground('stream_type', t);
    this.streamType.set(t);
    this.reload();
  }

  /** Endonyms where the browser has them — 'हिन्दी', not 'Hindi'. */
  protected localeName(locale: string): string {
    if (!locale) return 'follow the page';
    try {
      const name = new Intl.DisplayNames([locale], { type: 'language' }).of(locale);
      return name ? `${name} · ${locale}` : locale;
    } catch {
      return locale;
    }
  }

  protected setCrossOrigin(c: CrossOrigin): void {
    if (this.crossOrigin() === c) return;
    this.crossOrigin.set(c);
    this.reload();
  }

  protected setCaptions(on: boolean): void {
    this.captionsOn.set(on);
    this.reload();
  }

  protected setThumbs(on: boolean): void {
    this.thumbsOn.set(on);
    this.reload();
  }

  protected addTrack(): void {
    const src = this.newSrc().trim();
    if (!src) return;
    this.custom.update((list) => [
      ...list,
      {
        src,
        srclang: this.newLang().trim() || 'en',
        label: this.newLabel().trim() || src.split('/').pop() || 'Track',
      },
    ]);
    this.newLabel.set('');
    this.newLang.set('');
    this.newSrc.set('');
    this.reload();
  }

  protected removeTrack(track: VideoTextTrack): void {
    this.custom.update((list) => list.filter((t) => t !== track));
    this.reload();
  }

  /** Remount so load-time attributes are re-read from scratch. */
  protected reload(): void {
    this.mounted.set(false);
    setTimeout(() => this.mounted.set(true), 60);
  }

  protected chip(active: boolean): string {
    return active
      ? 'rounded-full bg-ivory px-4 py-2 font-body text-xs text-ink'
      : 'rounded-full border border-ivory/15 px-4 py-2 font-body text-xs text-ivory/60 hover:border-ivory/40';
  }

  protected clamp(v: number, lo: number, hi: number): number {
    return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo;
  }

  protected text(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  protected num(event: Event): number {
    return Number((event.target as HTMLInputElement).value);
  }

  protected checked(event: Event): boolean {
    return (event.target as HTMLInputElement).checked;
  }
}

/** Stands in for a pasted URL — no poster, no storyboard, nothing derived. */
const BLANK_PRESET: Preset = {
  label: 'custom',
  url: '',
  poster: '',
  placeholder: '',
  posterAlt: '',
  storyboard: '',
};
