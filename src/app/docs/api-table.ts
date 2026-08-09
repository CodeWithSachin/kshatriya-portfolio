import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export interface ApiRow {
  /** Input / method / property name. */
  name: string;
  type: string;
  /** Omit for methods and required inputs. */
  default?: string;
  notes: string;
}

/** Reference table for a directive's or component's public surface. */
@Component({
  selector: 'app-api-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (caption()) {
      <p class="mb-2 font-body text-[10px] tracking-[0.3em] text-ivory/40">{{ caption() }}</p>
    }
    <div class="overflow-x-auto rounded-xl border border-ivory/10">
      <table class="w-full min-w-[34rem] border-collapse text-left font-body text-sm">
        <thead>
          <tr class="border-b border-ivory/10 text-[10px] tracking-[0.25em] text-ivory/40">
            <th class="px-4 py-3 font-normal">NAME</th>
            <th class="px-4 py-3 font-normal">TYPE</th>
            <th class="px-4 py-3 font-normal">DEFAULT</th>
            <th class="px-4 py-3 font-normal">NOTES</th>
          </tr>
        </thead>
        <tbody>
          @for (row of rows(); track row.name) {
            <tr class="border-b border-ivory/5 align-top last:border-0">
              <td class="px-4 py-3 font-mono text-[13px] text-kesariya-300">{{ row.name }}</td>
              <td class="px-4 py-3 font-mono text-[12px] text-ivory/60">{{ row.type }}</td>
              <td class="px-4 py-3 font-mono text-[12px] text-ivory/45">
                {{ row.default || '—' }}
              </td>
              <td class="px-4 py-3 text-ivory/70">{{ row.notes }}</td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
  styles: ':where(:host){display:block}',
})
export class ApiTable {
  readonly rows = input.required<ApiRow[]>();
  readonly caption = input('');
}
