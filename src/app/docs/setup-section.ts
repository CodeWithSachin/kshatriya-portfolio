import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { ApiRow, ApiTable } from './api-table';
import { CodeBlock } from './code-block';
import { PackageInfo } from './packages';

/**
 * Exact versions this workspace builds and tests against.
 *
 * The peer ranges in each package.json are deliberately wider; these are the
 * versions the demos on this site actually run, so "works on my machine" has a
 * concrete meaning.
 */
export const VERSIONS = {
  angular: '22.0.5',
  typescript: '6.0.3',
  node: '24.15.0',
  gsap: '3.15.0',
  lenis: '1.3.25',
  motion: '12.42.2',
  '@videojs/html': '10.0.0-beta.27',
} as const;

/**
 * Requirements table, `app.config.ts` wiring, and the NgModule equivalent —
 * identical in shape across all three packages, so it lives in one component.
 */
@Component({
  selector: 'app-setup-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CodeBlock, ApiTable],
  template: `
    <section class="flex flex-col gap-4">
      <h2 class="font-display text-3xl">Requirements</h2>
      <app-api-table [rows]="requirementRows()" caption="TESTED AGAINST" />
      <p class="max-w-2xl font-body text-sm text-ivory/50">
        Peer ranges are wider than this — the table lists the exact versions the demos on this page
        are running, so you have a known-good combination to fall back on.
      </p>
    </section>

    <section class="flex flex-col gap-3">
      <h2 class="font-display text-3xl">Providers</h2>
      @if (provider()) {
        <p class="max-w-2xl font-body text-ivory/60">
          {{ providerRequired() ? 'Required' : 'Optional' }} —
          <code class="text-kesariya-300">{{ provider() }}</code> goes in your application config.
          {{ providerNote() }}
        </p>
        <app-code-block [code]="configSample()" title="app.config.ts" />
      } @else {
        <p class="max-w-2xl font-body text-ivory/60">
          <strong class="text-ivory">Nothing to register.</strong> This package exposes no provider
          function and reads no injection token — import the component where you use it and you are
          done. Your <code class="text-kesariya-300">app.config.ts</code>
          needs no change.
        </p>
      }
    </section>

    <section class="flex flex-col gap-3">
      <h2 class="font-display text-3xl">Using NgModules</h2>
      <p class="max-w-2xl font-body text-ivory/60">
        Everything here is standalone, but standalone components and directives are importable from
        an <code class="text-kesariya-300">&#64;NgModule</code> — put them in the module's
        <code class="text-kesariya-300">imports</code>, not
        <code class="text-kesariya-300">declarations</code>. No
        <code class="text-kesariya-300">importProvidersFrom</code> is needed:
        <code class="text-kesariya-300">&#64;NgModule.providers</code> is typed
        <code class="text-kesariya-300">Array&lt;Provider | EnvironmentProviders&gt;</code>, so the
        <code class="text-kesariya-300">provide*()</code> functions drop straight in.
      </p>
      <app-code-block [code]="moduleSample()" title="app.module.ts" />
    </section>
  `,
  styles: ':where(:host){display:contents}',
})
export class SetupSection {
  readonly pkg = input.required<PackageInfo>();
  /** e.g. 'provideGsap()'. Empty when the package needs no provider. */
  readonly provider = input('');
  readonly providerRequired = input(false);
  readonly providerNote = input('');
  /** Symbols to import in the NgModule sample. */
  readonly symbols = input.required<string[]>();

  protected readonly requirementRows = computed(() => {
    const rows: ApiRow[] = [
      {
        name: '@angular/core',
        type: '^22.0.0',
        default: VERSIONS.angular,
        notes: 'Standalone APIs, signal inputs and afterNextRender are all required.',
      },
      {
        name: 'typescript',
        type: '~6.0.0',
        default: VERSIONS.typescript,
        notes: 'Whatever your Angular version supports.',
      },
      { name: 'node', type: '>=20', default: VERSIONS.node, notes: 'Build and SSR only.' },
    ];
    for (const peer of this.pkg().peers) {
      rows.push({
        name: peer,
        type: PEER_RANGE[peer] ?? '',
        default: (VERSIONS as Record<string, string>)[peer] ?? '',
        notes: PEER_NOTE[peer] ?? '',
      });
    }
    return rows;
  });

  protected readonly configSample = computed(() => {
    const name = this.provider().replace(/\(.*\)$/, '');
    return `import { ApplicationConfig } from '@angular/core';
import { ${name} } from '${this.pkg().npm}';

export const appConfig: ApplicationConfig = {
  providers: [
    ${this.provider()},
  ],
};

// main.ts
// bootstrapApplication(App, appConfig);`;
  });

  protected readonly moduleSample = computed(() => {
    const imported = [
      ...this.symbols(),
      ...(this.provider() ? [providerName(this.provider())] : []),
    ];
    const providerLine = this.provider() ? `\n  providers: [${this.provider()}],` : '';
    return `import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { ${imported.join(', ')} } from '${this.pkg().npm}';

import { AppComponent } from './app.component';

@NgModule({
  declarations: [AppComponent],
  // Standalone components and directives go in \`imports\`.
  imports: [
    BrowserModule,
    ${this.symbols().join(',\n    ')},
  ],${providerLine}
  bootstrap: [AppComponent],
})
export class AppModule {}`;
  });
}

const PEER_RANGE: Record<string, string> = {
  gsap: '^3.13.0',
  lenis: '^1.3.0',
  motion: '^12.0.0',
  '@videojs/html': '^10.0.0-beta.27',
};

const PEER_NOTE: Record<string, string> = {
  gsap: 'SplitText became free in 3.13, which is why the range starts there.',
  lenis: 'Only used by ScrollService; the directives work without smooth scroll.',
  motion: 'The animation runtime. Every directive proxies through it.',
  '@videojs/html':
    'The custom elements the player wraps. Still beta, so the range is pinned tight.',
};

function providerName(call: string): string {
  return call.replace(/\(.*\)$/, '');
}
