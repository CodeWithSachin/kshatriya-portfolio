import { ChangeDetectionStrategy, Component } from '@angular/core';

import { ApiRow, ApiTable } from './api-table';
import { CodeBlock } from './code-block';
import { DocsShell } from './docs-shell';
import { ExampleCard } from './example-card';
import { packageByRoute } from './packages';
import { SetupSection } from './setup-section';
import { VideoPlayground } from './video-playground';

const IMPORT = `import { Component } from '@angular/core';
import { NgxVideoPlayer, type VideoTextTrack } from '@code_with_sachin/ngx-video-js';

@Component({
  selector: 'app-talk',
  imports: [NgxVideoPlayer],
  template: \`
    <ngx-video-player
      src="https://stream.mux.com/BV3…/highest.mp4"
      poster="https://image.mux.com/BV3…/thumbnail.webp"
      posterAlt="Cyclist riding past a warehouse"
      [tracks]="tracks"
    />
  \`,
})
export class Talk {
  readonly tracks: VideoTextTrack[] = [
    { src: '/captions/en.vtt', srclang: 'en', label: 'English', default: true },
    { src: '/captions/hi.vtt', srclang: 'hi', label: 'हिन्दी' },
  ];
}`;

const PROVIDERS = `<!-- provider defaults to "auto", which reads the URL:
     youtube.com / youtu.be      -> <youtube-video>   (iframe embed)
     vimeo.com                   -> <vimeo-video>     (iframe embed)
     …m3u8                       -> <hlsjs-video>
     …mpd                        -> <dash-video>
     anything else               -> <video>            -->
<ngx-video-player src="https://youtu.be/aqz-KE-bpKQ" />
<ngx-video-player src="https://stream.mux.com/lhn….m3u8" />
<ngx-video-player src="/media/talk.mp4" />

<!-- Force it when the URL carries no hint — a signed manifest, a
     content-negotiating endpoint, a proxy that strips the extension. -->
<ngx-video-player provider="hls" src="https://cdn.example.com/stream?token=…" />`;

const TRACKS = `// One array covers every kind of <track> the skin reads.
readonly tracks: VideoTextTrack[] = [
  // Subtitles and captions fill the settings menu; kind defaults to 'subtitles'.
  { src: '/captions/en.vtt', srclang: 'en', label: 'English', default: true },
  { src: '/captions/hi.vtt', srclang: 'hi', label: 'हिन्दी' },
  { src: '/captions/es.vtt', srclang: 'es', label: 'Español' },

  // Divides the time slider and names the chapter under the pointer.
  { src: '/chapters.vtt', kind: 'chapters', default: true },

  // label:"thumbnails" is the magic pair the hover preview looks for.
  { src: 'https://image.mux.com/BV3…/storyboard.vtt', kind: 'metadata', label: 'thumbnails' },
];`;

const CORS = `<!-- A .vtt on another origin is a cross-origin fetch: without this
     the browser drops the track and the captions menu stays empty. The
     server has to send Access-Control-Allow-Origin too. -->
<ngx-video-player
  crossOrigin="anonymous"
  src="https://cdn.example.com/talk.mp4"
  [tracks]="tracks"
/>`;

const MARKUP = `<!-- What the component renders. Three layers: state, packaged
     UI, media — and only the media element changes with the provider. -->
<video-player>
  <video-skin placeholdersrc="…">
    <video src="…" playsinline>
      <track src="/captions/en.vtt" kind="subtitles" srclang="en" label="English" default />
    </video>
    <img slot="poster" src="…" alt="…" />
  </video-skin>
</video-player>

<!-- provider="hls" swaps that one line for <hlsjs-video>, "dash" for
     <dash-video>, "youtube" for <youtube-video>. Nothing else moves. -->`;

const SIZING = `/* <video-player> is display:contents and <video-skin> is a
   full-width grid, so the player takes its size from the host. */
ngx-video-player {
  max-width: 60rem;
  aspect-ratio: 16 / 9;
}`;

const CUSTOM_SKIN = `import { Component } from '@angular/core';
import { NgxVideoPlayer, type VideoControls } from '@code_with_sachin/ngx-video-js';

@Component({
  imports: [NgxVideoPlayer],
  template: \`
    <ngx-video-player skin="custom" [controls]="controls" src="/media/module-3.mp4" />
  \`,
})
export class Lesson {
  // Everything defaults to true. These four are gone from the DOM — and with
  // the progress bar go every seeking shortcut, so the restriction holds.
  readonly controls: VideoControls = {
    progressBar: false,
    settingsMenu: false,
    pipButton: false,
    fullscreenButton: false,
  };
}`;

const DISABLE = `<!-- Removes AirPlay and Cast. -->
<ngx-video-player disableRemotePlayback src="/media/talk.mp4" />

<!-- Blocks the browser's own automatic picture-in-picture and its
     context-menu entry. The skin's PiP button is NOT removed by this
     in 10.0.0-beta.27 — see the note below. -->
<ngx-video-player disablePictureInPicture src="/media/talk.mp4" />`;

const LANG = `<!-- 51 packs ship with @videojs/html; only the one in use is fetched.
     Every label, tooltip, menu entry and status message follows. -->
<ngx-video-player lang="hi" src="/media/talk.mp4" />

<!-- Leave it empty and the player follows the nearest lang attribute,
     so a site that already sets <html lang> needs nothing here. -->
<ngx-video-player src="/media/talk.mp4" />`;

const LIVE = `<!-- The live controls are a separate packaged skin, not a mode of the
     on-demand one: a LIVE pill that turns red at the edge where the
     duration would be, and a DVR window on the time slider. -->
<ngx-video-player skin="live" src="https://cdn.example.com/live.m3u8" />

<!-- An endless manifest already reports itself as live, so streamType is
     only for media that cannot say so — a proxy that reports a finite
     duration, a simulated live event, a recording played as live. -->
<ngx-video-player skin="live" streamType="live" src="https://cdn.example.com/dvr.m3u8" />`;

const EXTRAS = `<!-- Children land beside the media inside the player, which is where
     Video.js expects its sibling components. Register the element
     yourself — this package only pulls in the skin and one media
     element. -->
<ngx-video-player src="/media/talk.mp4">
  <!-- import '@videojs/html/ui/hotkey' -->
  <media-hotkey keys="n" action="seekStep" value="30"></media-hotkey>
  <media-gesture type="doubletap" action="toggleMuted" region="center"></media-gesture>

  <!-- import '@videojs/html/media/google-cast' and '.../mux-data' -->
  <google-cast></google-cast>
  <mux-data env-key="..."></mux-data>
</ngx-video-player>`;

const THEME = `ngx-video-player {
  --media-accent-color: oklch(0.72 0.19 25);  /* slider fill, focus, hover */
  --media-border-radius: 0.75rem;
  --media-object-fit: cover;                  /* contain by default */
  --media-scale-unit: 18px;                   /* scales the whole control layer */
}`;

const PRELOAD_SAMPLE = `<!-- A poster plus preload="none" is the cheapest above-the-fold
     player: one image, no media request until the viewer presses play. -->
<ngx-video-player
  preload="none"
  src="https://stream.mux.com/BV3…/highest.mp4"
  poster="https://image.mux.com/BV3…/thumbnail.webp"
  placeholder="https://image.mux.com/BV3…/thumbnail.webp?width=32"
  posterAlt="Cyclist riding past a warehouse"
/>`;

const HERO_SAMPLE = `<!-- Muted, looping, cover-fit: a background clip that still
     carries the full control layer if a viewer reaches for it. -->
<ngx-video-player autoplay muted loop preload="auto" src="/media/loop.mp4" />

<style>
  ngx-video-player { height: 60vh; --media-object-fit: cover; }
</style>`;

const PRELOAD_ROUTE = `import { loadVideoJsElements } from '@code_with_sachin/ngx-video-js';

// Registration is memoised per module and a no-op without customElements, so
// this is safe under SSR and just moves the element chunk off the player's
// critical path. Name the provider to warm hls.js alongside the skin.
export const routes: Routes = [
  {
    path: 'watch/:id',
    resolve: { _elements: () => loadVideoJsElements('hls') },
    loadComponent: () => import('./watch').then((m) => m.Watch),
  },
];`;

const SSR_SAMPLE = `// app.routes.server.ts — this very page is prerendered.
export const serverRoutes: ServerRoute[] = [
  { path: 'packages/video', renderMode: RenderMode.Prerender },
];

// The component emits <video-player><video-skin><video> on the server and
// never touches customElements. The elements upgrade on hydration; until
// then the browser paints the poster <img>.
//
// The media element is chosen from the URL, so it is already the right tag
// in the prerendered HTML — no swap on hydration.`;

const INPUT_ROWS: ApiRow[] = [
  {
    name: 'src',
    type: 'string',
    notes: 'Required. Set on the inner <video>. MP4, or HLS where the browser plays it natively.',
  },
  {
    name: 'provider',
    type: "'auto' | 'video' | 'hls' | 'dash' | 'youtube' | 'vimeo'",
    default: "'auto'",
    notes:
      'Which media element plays the source. auto reads the URL — host for embeds, extension for manifests.',
  },
  {
    name: 'tracks',
    type: 'VideoTextTrack[]',
    default: '[]',
    notes: 'Subtitles, captions, chapters and thumbnails. Ignored by the iframe embeds.',
  },
  {
    name: 'skin',
    type: "'video' | 'live' | 'custom'",
    default: "'video'",
    notes: 'video and live are the packaged skins; custom is the ejected one that reads controls.',
  },
  {
    name: 'controls',
    type: 'VideoControls',
    default: '{}',
    notes: 'Which parts of the ejected skin render, each a real @if. Only skin="custom" reads it.',
  },
  {
    name: 'lang',
    type: 'string',
    default: "''",
    notes:
      'BCP-47 code for the control labels — 51 packs ship, loaded on demand. Empty follows the page.',
  },
  {
    name: 'streamType',
    type: "'' | 'on-demand' | 'live'",
    default: "''",
    notes:
      'live swaps the duration for a LIVE pill. Empty lets the player infer it from the media.',
  },
  {
    name: 'poster',
    type: 'string',
    default: "''",
    notes: 'Rendered as an <img> in the skin poster slot — you own the tag, so srcset works.',
  },
  {
    name: 'posterAlt',
    type: 'string',
    default: "''",
    notes: 'Alt text for that image. Leave empty when the poster is decorative.',
  },
  {
    name: 'placeholder',
    type: 'string',
    default: "''",
    notes: 'Tiny image blurred behind the poster while it loads. Maps to placeholdersrc.',
  },
  {
    name: 'preload',
    type: "'none' | 'metadata' | 'auto'",
    default: "'metadata'",
    notes: 'none pairs with a poster for the cheapest first paint.',
  },
  {
    name: 'crossOrigin',
    type: "'' | 'anonymous' | 'use-credentials'",
    default: "''",
    notes: "Cross-origin .vtt tracks need 'anonymous', or the browser drops them.",
  },
  {
    name: 'autoplay',
    type: 'boolean',
    default: 'false',
    notes: 'Browsers block it unless muted is set too. Read at load, so it needs a remount.',
  },
  {
    name: 'muted',
    type: 'boolean',
    default: 'false',
    notes: 'Bound as a property, so it is live.',
  },
  { name: 'loop', type: 'boolean', default: 'false', notes: '' },
  {
    name: 'disableRemotePlayback',
    type: 'boolean',
    default: 'false',
    notes:
      'Removes the AirPlay and Cast controls. Read when the media attaches, so set it before the player mounts.',
  },
  {
    name: 'disablePictureInPicture',
    type: 'boolean',
    default: 'false',
    notes:
      'Blocks the browser\u2019s own auto-PiP and context menu. Does not remove the skin\u2019s PiP button — see Removing controls.',
  },
];

const TRACK_ROWS: ApiRow[] = [
  { name: 'src', type: 'string', notes: 'Required. URL of the WebVTT file.' },
  {
    name: 'kind',
    type: "'subtitles' | 'captions' | 'descriptions' | 'chapters' | 'metadata'",
    default: "'subtitles'",
    notes: 'subtitles and captions populate the settings menu.',
  },
  {
    name: 'srclang',
    type: 'string',
    notes: 'BCP-47 code. The spec requires one on subtitles and captions.',
  },
  {
    name: 'label',
    type: 'string',
    notes: 'What the menu shows. Use the endonym — हिन्दी, not Hindi.',
  },
  {
    name: 'default',
    type: 'boolean',
    default: 'false',
    notes: 'Starts enabled. Chapters and thumbnail tracks need it to be read at all.',
  },
];

const PROVIDER_ROWS: ApiRow[] = [
  {
    name: 'video',
    type: '<video>',
    default: 'anything else',
    notes:
      'The browser\u2019s own element. MP4, WebM — and HLS on Safari, which plays it natively.',
  },
  {
    name: 'hls',
    type: '<hlsjs-video>',
    default: '…m3u8',
    notes:
      'Full hls.js, so the quality and audio-track menus fill in. Works everywhere, not just Safari.',
  },
  { name: 'dash', type: '<dash-video>', default: '…mpd', notes: 'MPEG-DASH manifests.' },
  {
    name: 'youtube',
    type: '<youtube-video>',
    default: 'youtube.com, youtu.be',
    notes: 'An iframe embed. The skin drives it, but text tracks and PiP belong to YouTube.',
  },
  {
    name: 'vimeo',
    type: '<vimeo-video>',
    default: 'vimeo.com',
    notes: 'Same iframe caveats as YouTube.',
  },
];

const ACTION_ROWS: ApiRow[] = [
  { name: 'togglePaused', type: 'hotkey · gesture', notes: 'Play or pause.' },
  { name: 'toggleMuted', type: 'hotkey · gesture', notes: '' },
  { name: 'toggleFullscreen', type: 'hotkey · gesture', notes: '' },
  {
    name: 'toggleSubtitles',
    type: 'hotkey · gesture',
    notes: 'Switches the caption track on and off.',
  },
  { name: 'togglePictureInPicture', type: 'hotkey · gesture', notes: '' },
  { name: 'toggleControls', type: 'gesture', notes: 'What a single tap does on touch.' },
  {
    name: 'seekStep',
    type: 'hotkey · gesture',
    default: 'value: seconds',
    notes: 'Negative seeks backward.',
  },
  { name: 'volumeStep', type: 'hotkey · gesture', default: 'value: 0–1', notes: '' },
  { name: 'speedUp / speedDown', type: 'hotkey · gesture', notes: 'Walks the playback-rate list.' },
  {
    name: 'seekToPercent',
    type: 'hotkey',
    default: 'value: 0–100',
    notes: 'Without a value, the digit key that fired it decides — 0–9 becomes 0–90%.',
  },
];

const CONTROL_ROWS: ApiRow[] = [
  { name: 'poster', type: 'layer', notes: 'The poster image shown until playback starts.' },
  { name: 'bufferingIndicator', type: 'layer', notes: 'The spinner shown while waiting for data.' },
  {
    name: 'errorDialog',
    type: 'layer',
    notes: 'The dialog shown when playback fails. Removing it leaves errors silent.',
  },
  { name: 'overlay', type: 'layer', notes: 'The gradient scrim behind the control bar.' },
  { name: 'controlBar', type: 'primary', notes: 'The whole bar. False removes both rows.' },
  { name: 'playButton', type: 'primary', notes: 'Also removes Space and k.' },
  { name: 'muteButton', type: 'primary', notes: 'Also removes m and the volume arrows.' },
  { name: 'volumeSlider', type: 'primary', notes: 'The popover above the mute button.' },
  { name: 'currentTime', type: 'primary', notes: '' },
  {
    name: 'progressBar',
    type: 'primary',
    notes: 'The seek bar. Also removes every seeking shortcut and the seek indicator.',
  },
  { name: 'chapters', type: 'primary', notes: 'Chapter segmentation of the seek bar.' },
  { name: 'thumbnailPreview', type: 'primary', notes: 'The thumbnail that follows the pointer.' },
  { name: 'remainingTime', type: 'primary', notes: 'Click toggles remaining and duration.' },
  { name: 'captionsButton', type: 'primary', notes: 'Also removes c, unless the submenu remains.' },
  { name: 'settingsMenu', type: 'menu', notes: 'The gear and its panels.' },
  { name: 'qualityMenu', type: 'menu', notes: '' },
  { name: 'audioMenu', type: 'menu', notes: '' },
  { name: 'speedMenu', type: 'menu', notes: 'Also removes < and >.' },
  { name: 'captionsMenu', type: 'menu', notes: '' },
  { name: 'castButton', type: 'secondary', notes: '' },
  { name: 'airplayButton', type: 'secondary', notes: '' },
  { name: 'pipButton', type: 'secondary', notes: 'Also removes i.' },
  {
    name: 'fullscreenButton',
    type: 'secondary',
    notes: 'Also removes f and the double-tap centre.',
  },
  { name: 'hotkeys', type: 'input', notes: 'All keyboard shortcuts at once.' },
  { name: 'gestures', type: 'input', notes: 'All tap and double-tap gestures at once.' },
  { name: 'tooltips', type: 'input', notes: 'Hover and focus tooltips on every button.' },
  { name: 'statusAnnouncer', type: 'input', notes: 'Screen-reader announcements. Leave this on.' },
  { name: 'volumeIndicator', type: 'input', notes: 'The bar shown while the volume changes.' },
  { name: 'statusIndicator', type: 'input', notes: 'The captions/fullscreen/PiP flash.' },
  {
    name: 'seekIndicator',
    type: 'input',
    notes: 'The chevrons shown when double-tapping to seek.',
  },
];

const API_ROWS: ApiRow[] = [
  {
    name: 'loadVideoJsElements(provider?)',
    type: '(VideoProvider) => Promise<unknown>',
    default: "('video')",
    notes:
      'Registers the skin and one media element. Memoised per module and a no-op without customElements, so a route resolver is safe under SSR.',
  },
  {
    name: 'detectProvider(src)',
    type: '(string) => VideoProvider',
    notes: 'The rule behind provider="auto". Exported so you can show or override the guess.',
  },
];

const VAR_ROWS: ApiRow[] = [
  {
    name: '--media-accent-color',
    type: '<color>',
    default: 'oklch(1 0 0)',
    notes: 'Slider fill, focus ring, hover wash.',
  },
  {
    name: '--media-border-radius',
    type: '<length>',
    default: '1.75rem',
    notes: 'Container corners. 0 squares the player off.',
  },
  {
    name: '--media-object-fit',
    type: 'contain | cover',
    default: 'contain',
    notes: 'Applies to the video and the poster together.',
  },
  {
    name: '--media-scale-unit',
    type: '<length>',
    default: '16px',
    notes: 'Base unit for the whole control layer — raise it for a chunkier player.',
  },
  {
    name: '--media-object-position',
    type: '<position>',
    default: 'center',
    notes: 'Which part survives the crop when object-fit is cover.',
  },
  {
    name: '--media-accent-text-color',
    type: '<color>',
    default: 'auto',
    notes: 'Label colour on hovered and focused controls. Derived from the accent unless set.',
  },
  {
    name: '--media-poster-placeholder',
    type: 'url()',
    default: 'none',
    notes: 'What the placeholder input sets for you.',
  },
  {
    name: '--media-poster-placeholder-blur',
    type: '<length>',
    default: '20px',
    notes: 'How hard the placeholder is blurred.',
  },
];

/** Demo + integration docs for @code_with_sachin/ngx-video-js. */
@Component({
  selector: 'app-video-docs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DocsShell, VideoPlayground, CodeBlock, ApiTable, SetupSection, ExampleCard],
  template: `
    <app-docs-shell [pkg]="pkg">
      <section class="flex flex-col gap-4">
        <h2 class="font-display text-3xl">Why</h2>
        <p class="max-w-2xl font-body text-ivory/70">
          Video.js 10 ships its player as custom elements —
          <code class="text-kesariya-300">&lt;video-player&gt;</code> holds the state,
          <code class="text-kesariya-300">&lt;video-skin&gt;</code> is the packaged UI, a plain
          <code class="text-kesariya-300">&lt;video&gt;</code> handles the media. Those elements are
          framework-agnostic and already do everything: controls, menus, hotkeys, gestures, seek and
          volume indicators, thumbnail previews, Cast, AirPlay, picture-in-picture. Rebuilding that
          as Angular components would produce the same DOM from code you then have to maintain.
        </p>
        <p class="max-w-2xl font-body text-ivory/70">
          So this package is the thin Angular layer over them, and nothing more: signal inputs
          instead of attributes, the right media element picked from the URL, no custom element
          registration on the server, and no stylesheet to remember to import.
        </p>
        <ul class="flex max-w-2xl list-disc flex-col gap-2 pl-5 font-body text-ivory/60">
          <li>SSR-safe by construction — registering elements no-ops without customElements.</li>
          <li>Skin CSS lives in the skin's own shadow root, so nothing leaks into your app.</li>
          <li>Definitions register once per document, however many players you render.</li>
        </ul>
      </section>

      <app-setup-section [pkg]="pkg" [symbols]="['NgxVideoPlayer']" />

      <section class="flex flex-col gap-3">
        <h2 class="font-display text-3xl">Quick start</h2>
        <p class="max-w-2xl font-body text-ivory/60">
          Standalone component — import it where you use it. No module, no provider, no stylesheet.
        </p>
        <app-code-block [code]="importSample" title="talk.component.ts" />
      </section>

      <section class="scroll-mt-24 flex flex-col gap-4" id="playground">
        <h2 class="font-display text-3xl">Playground</h2>
        <p class="max-w-2xl font-body text-ivory/60">
          Every input below maps to a template binding, and the three variables at the bottom are
          plain CSS custom properties that inherit into the skin's shadow root. Drive the player
          with the keyboard while you are here — the hotkeys are part of the skin, not this page.
        </p>
        <app-video-playground />
      </section>

      <section class="flex flex-col gap-3">
        <h2 class="font-display text-3xl">Inputs</h2>
        <app-api-table [rows]="inputRows" caption="&lt;NGX-VIDEO-PLAYER&gt;" />
        <p class="max-w-2xl font-body text-sm text-ivory/50">
          <code class="text-kesariya-300">playsinline</code> is always set — without it iOS Safari
          takes the video fullscreen the moment it plays.
        </p>
      </section>

      <section class="flex flex-col gap-3">
        <h2 class="font-display text-3xl">Sources</h2>
        <p class="max-w-2xl font-body text-ivory/60">
          One component, five media elements. The right one is picked from the URL, and only that
          element is downloaded — a page playing MP4 never fetches hls.js.
        </p>
        <app-code-block lang="html" [code]="providersSample" />
        <app-api-table [rows]="providerRows" caption="PROVIDER · ELEMENT · WHAT AUTO MATCHES" />
      </section>

      <section class="flex flex-col gap-3">
        <h2 class="font-display text-3xl">Captions, chapters and thumbnails</h2>
        <p class="max-w-2xl font-body text-ivory/60">
          All three are ordinary
          <code class="text-kesariya-300">&lt;track&gt;</code> elements, so they are one input. The
          skin picks each apart by <code class="text-kesariya-300">kind</code>: subtitles and
          captions become the language list in the settings menu, a chapters track divides the time
          slider, and a metadata track labelled
          <code class="text-kesariya-300">thumbnails</code> feeds the hover preview.
        </p>
        <app-code-block [code]="tracksSample" />
        <app-api-table [rows]="trackRows" caption="VIDEOTEXTTRACK" />
        <p class="max-w-2xl font-body text-sm text-ivory/50">
          Set the array once, before the media element loads, and it is exact. Adding a track to a
          player that is already running currently makes @videojs/html 10 beta enable one more of
          the existing tracks alongside it, so two languages draw over each other — reproducible
          with a plain <code class="text-kesariya-300">appendChild</code>, nothing to do with
          Angular. Until that settles, rebuild the player behind an
          <code class="text-kesariya-300">&#64;if</code> when the list has to change mid-session.
        </p>
        <app-code-block lang="html" [code]="corsSample" />
      </section>

      <section class="flex flex-col gap-3">
        <h2 class="font-display text-3xl">What it renders</h2>
        <p class="max-w-2xl font-body text-ivory/60">
          Worth knowing, because it is what you inspect when something looks wrong — and what you
          would write by hand if you dropped this wrapper.
        </p>
        <app-code-block lang="html" [code]="markupSample" />
      </section>

      <section class="flex flex-col gap-3">
        <h2 class="font-display text-3xl">Removing controls</h2>
        <p class="max-w-2xl font-body text-ivory/60">
          The skin has no per-button switches, and it does not need many: each control asks the
          media whether it can do the thing and hides itself when the answer is no. That is why the
          quality and audio menus are missing on a progressive MP4, and why AirPlay never appears
          outside Safari. The one lever you hold is telling the media it cannot.
        </p>
        <app-code-block lang="html" [code]="disableSample" />
        <p class="max-w-2xl font-body text-sm text-ivory/50">
          <code class="text-kesariya-300">disableRemotePlayback</code> genuinely removes AirPlay and
          Cast — the availability watch rejects and both buttons go
          <code class="text-kesariya-300">unsupported</code>.
          <code class="text-kesariya-300">disablePictureInPicture</code> does not currently do the
          same for PiP: 10.0.0-beta.27 derives that button's availability from the browser's
          capability alone, so the attribute stops the browser's own auto-PiP but leaves the skin's
          button in place, throwing if pressed. Both are read when the media element attaches, so
          set them before the player mounts.
        </p>
      </section>

      <section class="flex flex-col gap-3">
        <h2 class="font-display text-3xl">The custom skin</h2>
        <p class="max-w-2xl font-body text-ivory/60">
          <code class="text-kesariya-300">skin="custom"</code> renders the default video skin
          ejected into this package's own Angular template, in light DOM, with every part behind an
          <code class="text-kesariya-300">&#64;if</code>. A part you switch off is not in the
          document at all — there is no CSS rule for a viewer to override in devtools and no hidden
          button to re-enable.
        </p>
        <app-code-block [code]="customSkinSample" title="lesson.component.ts" />
        <p class="max-w-2xl font-body text-ivory/60">
          Removing a control also removes the keyboard and gesture shortcuts that do its job. Drop
          the progress bar and <kbd>&larr;</kbd>/<kbd>&rarr;</kbd>, <kbd>j</kbd>/<kbd>l</kbd>,
          <kbd>Home</kbd>/<kbd>End</kbd>, <kbd>0</kbd>–<kbd>9</kbd>, the double-tap seek and the
          seek indicator go with it — otherwise the restriction would be decoration. The same
          applies to the submenus: closing the settings menu takes <kbd>&lt;</kbd>/<kbd>&gt;</kbd>
          with it, because a shortcut whose control is unreachable is a way back in.
        </p>
        <app-api-table [rows]="controlRows" caption="VIDEOCONTROLS · ALL DEFAULT TO TRUE" />
        <p class="max-w-2xl font-body text-sm text-ivory/50">
          Containers collapse on their own: turn off all four buttons in the second row and the row
          goes, turn off every submenu and the settings trigger goes with them. Changes apply live —
          it is an Angular template, not a custom element, so nothing remounts. The trade is that
          the skin's stylesheet travels with the component rather than inside a shadow root, which
          is about 25 kB gzipped in whichever chunk imports the player, and that you no longer get
          upstream design updates for free.
        </p>
      </section>

      <section class="flex flex-col gap-3">
        <h2 class="font-display text-3xl">Language</h2>
        <p class="max-w-2xl font-body text-ivory/60">
          51 locale packs ship with <code class="text-kesariya-300">&#64;videojs/html</code>, and
          only the one in use is fetched. Setting
          <code class="text-kesariya-300">lang</code> translates every label, tooltip, menu entry
          and screen-reader announcement in the skin — there is nothing to register and no strings
          to maintain.
        </p>
        <app-code-block lang="html" [code]="langSample" />
      </section>

      <section class="flex flex-col gap-3">
        <h2 class="font-display text-3xl">Live streams</h2>
        <p class="max-w-2xl font-body text-ivory/60">
          Live is a second packaged skin —
          <code class="text-kesariya-300">&lt;live-video-player&gt;</code> and
          <code class="text-kesariya-300">&lt;live-video-skin&gt;</code> — not a switch on the
          on-demand one, which has no live controls in its template at all. Setting
          <code class="text-kesariya-300">skin="live"</code> swaps the pair and keeps the media, the
          tracks and everything projected into it.
        </p>
        <app-code-block lang="html" [code]="liveSample" />
      </section>

      <section class="flex flex-col gap-3">
        <h2 class="font-display text-3xl">Anything else</h2>
        <p class="max-w-2xl font-body text-ivory/60">
          The skin's own hotkeys and gestures are fixed — space, <kbd>k</kbd>, <kbd>m</kbd>,
          <kbd>f</kbd>, <kbd>c</kbd>, <kbd>i</kbd>, <kbd>j</kbd>/<kbd>l</kbd>, arrows,
          <kbd>0</kbd>–<kbd>9</kbd>, <kbd>&lt;</kbd>/<kbd>&gt;</kbd>, plus tap and double-tap. What
          you can do is add more, and add the sibling components Video.js expects, by projecting
          them as children. They are not inputs on this component because there is nothing to wrap:
          they are elements, and the player context already reaches them.
        </p>
        <app-code-block lang="html" [code]="extrasSample" />
        <app-api-table [rows]="actionRows" caption="ACTIONS A HOTKEY OR GESTURE CAN FIRE" />
        <p class="max-w-2xl font-body text-sm text-ivory/50">
          Bindings are additive — the skin's own are still there, so a second binding on a key it
          already uses fires twice.
        </p>
      </section>

      <section class="flex flex-col gap-3">
        <h2 class="font-display text-3xl">Sizing</h2>
        <app-code-block lang="css" [code]="sizingSample" />
      </section>

      <section class="flex flex-col gap-3">
        <h2 class="font-display text-3xl">Theming</h2>
        <p class="max-w-2xl font-body text-ivory/60">
          Custom properties inherit through shadow boundaries, so setting them on the host reaches
          the skin without any piercing selector.
        </p>
        <app-code-block lang="css" [code]="themeSample" />
        <app-api-table [rows]="varRows" caption="CUSTOM PROPERTIES" />
      </section>

      <section class="flex flex-col gap-6">
        <div class="flex flex-col gap-3">
          <h2 class="font-display text-3xl">Recipes</h2>
          <p class="max-w-2xl font-body text-ivory/60">
            Three shapes cover most of what a page needs from a video.
          </p>
        </div>

        <app-example
          title="Cheap above-the-fold player"
          tag="PRELOAD"
          note="A poster plus preload='none' means one image request on load and no media traffic until someone presses play. The blurred placeholder covers the gap while the poster itself downloads."
          [code]="preloadSample"
        />

        <app-example
          title="Background hero clip"
          tag="AUTOPLAY"
          note="Muted, looping and cover-fit. Autoplay without muted is blocked by every browser, and both are read when the media element loads — change them behind an @if so the player remounts."
          [code]="heroSample"
        />

        <app-example
          title="Start the element chunk early"
          tag="ROUTING"
          note="The component registers what it needs on its own. Calling the same function in a resolver just moves that work off the player's critical path — it is memoised per module, and a no-op on the server, so the resolver is safe either way."
          [code]="preloadRouteSample"
          lang="ts"
        />
      </section>

      <section class="flex flex-col gap-3">
        <h2 class="font-display text-3xl">Server rendering</h2>
        <app-code-block [code]="ssrSample" title="app.routes.server.ts" />
        <app-api-table [rows]="apiRows" caption="EXPORTS" />
      </section>

      <section class="flex flex-col gap-4">
        <h2 class="font-display text-3xl">Notes</h2>
        <div class="grid gap-4 md:grid-cols-2">
          @for (note of notes; track note.title) {
            <div class="rounded-xl border border-ivory/10 p-5">
              <h3 class="mb-2 font-body text-sm font-semibold text-ivory">{{ note.title }}</h3>
              <p class="font-body text-sm text-ivory/60">{{ note.body }}</p>
            </div>
          }
        </div>
      </section>
    </app-docs-shell>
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
export class VideoDocs {
  protected readonly pkg = packageByRoute('video');
  protected readonly importSample = IMPORT;
  protected readonly providersSample = PROVIDERS;
  protected readonly tracksSample = TRACKS;
  protected readonly corsSample = CORS;
  protected readonly markupSample = MARKUP;
  protected readonly sizingSample = SIZING;
  protected readonly customSkinSample = CUSTOM_SKIN;
  protected readonly disableSample = DISABLE;
  protected readonly langSample = LANG;
  protected readonly liveSample = LIVE;
  protected readonly extrasSample = EXTRAS;
  protected readonly themeSample = THEME;
  protected readonly preloadSample = PRELOAD_SAMPLE;
  protected readonly heroSample = HERO_SAMPLE;
  protected readonly preloadRouteSample = PRELOAD_ROUTE;
  protected readonly ssrSample = SSR_SAMPLE;
  protected readonly inputRows = INPUT_ROWS;
  protected readonly apiRows = API_ROWS;
  protected readonly varRows = VAR_ROWS;
  protected readonly trackRows = TRACK_ROWS;
  protected readonly providerRows = PROVIDER_ROWS;
  protected readonly actionRows = ACTION_ROWS;
  protected readonly controlRows = CONTROL_ROWS;

  protected readonly notes = [
    {
      title: 'Beta',
      body: '@videojs/html is at 10.0.0-beta.27 — "close to stable" by its own README, but the element API can still move, and adding text tracks to a running player mis-selects (see above). The peer range is pinned tight for that reason; widen it once v10 ships.',
    },
    {
      title: 'Embeds are not players',
      body: 'YouTube and Vimeo render an iframe the skin drives from outside. Playback, seeking and volume work; text tracks, picture-in-picture and AirPlay stay with the embed, and their menu entries go unavailable. Everything else here is a real media element.',
    },
    {
      title: 'Packaged, not ejected',
      body: 'You get the default skin and its CSS variables. When you need to restructure the UI rather than restyle it, eject the skin per the Video.js guide and compose the media-* elements in your own template — CUSTOM_ELEMENTS_SCHEMA is all Angular needs.',
    },
    {
      title: 'Bundle',
      body: 'The skin and the one media element you need arrive as dynamic imports, so nothing lands in your initial chunk and hls.js is only downloaded by a page that streams HLS. A page with no player pays nothing.',
    },
  ];
}
