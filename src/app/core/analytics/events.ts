import type { ChapterId } from '../chapters';

type NoParams = Record<string, never>;

/**
 * Every event the site sends to GA4, with its parameters.
 *
 * This map is the catalogue: an event name or parameter that is not listed here
 * does not compile. Names follow GA4's rules (snake_case, at most 40
 * characters) and reuse GA4's recommended events where one fits
 * (`generate_lead`, `select_content`, `exception`). A parameter that should
 * appear in GA4 reports must also be registered there as a custom dimension —
 * see README → Analytics.
 */
export interface AnalyticsEvents {
  // ---------------------------------------------------------------- navigation
  /** The visitor passed the preloader gate. */
  site_enter: { audio: 'on' | 'off' };
  menu_open: NoParams;
  chapter_nav: { chapter_id: string; source: 'rail' | 'menu' };
  audio_toggle: { state: 'on' | 'off' };
  not_found: { page_path: string };

  // ---------------------------------------------------------------- home chapters
  /** A chapter reached the middle of the viewport. Once per chapter per page view. */
  chapter_view: { chapter_id: ChapterId; chapter_index: number };
  about_select: { index: number };
  journey_select: { act: number; source: 'map' | 'tab' };
  tools_filter: { filter: string };

  // ---------------------------------------------------------------- contact (key events)
  calendar_view: { mode: 'auto' | 'manual' };
  calendar_load_click: NoParams;
  calendar_open_external: NoParams;
  /** A cal.com booking completed. Carries no booking details. */
  generate_lead: { method: 'cal_booking' };
  contact_click: { method: string };

  // ---------------------------------------------------------------- projects and packages
  select_content: { content_type: 'project' | 'package'; item_id: string };
  outbound_click: { link_type: 'project_live' | 'project_source'; project_slug: string };
  package_link_click: { package: string; destination: 'npm' | 'github' };
  code_copy: { package: string; sample: string };
  playground_interact: { package: string; control: string; value: string };
  video_start: { package: string; source: string };
  video_complete: { package: string; source: string };

  // ---------------------------------------------------------------- health
  web_vitals: {
    metric_name: string;
    value: number;
    rating: string;
    metric_id: string;
  };
  exception: { description: string; fatal: boolean };
  chunk_reload: NoParams;
}

export type AnalyticsEventName = keyof AnalyticsEvents;

/** `{ name, params }`, where `params` is required unless the event has none. */
export type AnalyticsEvent = {
  [K in AnalyticsEventName]: AnalyticsEvents[K] extends NoParams
    ? { name: K; params?: NoParams }
    : { name: K; params: AnalyticsEvents[K] };
}[AnalyticsEventName];
