/**
 * Content models. Field names match the database columns one to one, so a row
 * from the API is already a model and nothing needs mapping in between.
 */
import type { PackageInfo } from '../docs/packages';

export type { PackageInfo };

export interface ProjectResult {
  value: string;
  label: string;
}

export interface ProjectImage {
  src: string;
  alt: string;
  caption?: string;
}

export interface Project {
  /** URL segment: /projects/<slug> */
  slug: string;
  /** Devanagari kicker. */
  dev: string;
  title: string;
  /** Short status line shown on the card, e.g. "LIVE" or "COMING SOON". */
  status: string;
  /** Public URL. Empty while the project is not live. */
  url: string;
  /** One-paragraph summary for the card and the page intro. */
  blurb: string;
  tags: string[];
  /** What I did on it. */
  role: string;
  period: string;
  /** Case-study sections. Paragraphs are separated by a blank line. */
  problem: string;
  approach: string;
  results: ProjectResult[];
  stack: string[];
  gallery: ProjectImage[];
  /** The write-up is a first draft and says so on the page. */
  draft: boolean;
  sort: number;
}

export interface Experience {
  id: string;
  company: string;
  /** Role or focus of this stretch. */
  role: string;
  city: string;
  period: string;
  summary: string;
  highlights: string[];
  /** Tool names, matching `Tool.name`. */
  tools: string[];
  sort: number;
}

export const TOOL_CATEGORIES = ['Framework', 'Language', 'Motion', 'Backend', 'Tooling'] as const;
export type ToolCategory = (typeof TOOL_CATEGORIES)[number];

export interface Tool {
  name: string;
  category: ToolCategory;
  /** One line on how I use it. */
  note: string;
  sort: number;
}

export interface SpecRow {
  label: string;
  value: string;
  /** Optional Devanagari suffix. */
  sa: string;
  /** Draws the red status dot. */
  dot: boolean;
}

export interface NumberStat {
  /** Counted up when numeric; shown as-is otherwise (e.g. "∞"). */
  value: string;
  suffix: string;
  label: string;
  note: string;
}

export interface ContactLink {
  label: string;
  href: string;
  note: string;
}

/** One movement of the journey chapter. */
export interface JourneyAct {
  /** Devanagari kicker. */
  dev: string;
  kicker: string;
  name: string;
  tag: string;
  body: string;
}

/** Free-form site copy, stored as one keyed JSON document per block. */
export interface SiteContent {
  about: {
    /** Wrap a phrase in *asterisks* to accent it. */
    bio: string[];
    specs: SpecRow[];
  };
  numbers: NumberStat[];
  /** Exactly three: Mumbai, Bengaluru, and the audience served from there. */
  journey: JourneyAct[];
  contact: {
    email: string;
    /** cal.com link, e.g. "devil-oper/15min". */
    calLink: string;
    links: ContactLink[];
  };
}
