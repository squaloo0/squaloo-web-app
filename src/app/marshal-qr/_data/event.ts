/**
 * The event strip under the headline (MQ-2). The page is evergreen; when the
 * board goes to an event, fill this in and the strip appears. Ships empty.
 *
 * Example:
 *   export const EVENT: EventStrip | null = {
 *     name: "Meridian",
 *     date: "Saturday, November 14, 2026",
 *     line: "Thanks for stopping by the table.",
 *   };
 */
export type EventStrip = { name: string; date: string; line: string };

export const EVENT: EventStrip | null = null;

/**
 * The Site Baseline link in the feedback section (MQ-4). Off until
 * /solomon/baseline is live; flip to true in the same change that ships it.
 */
export const BASELINE_LIVE = false;

/**
 * The date the page's story was last revised, shown in the footer so a
 * visitor can tell it is current. Change it when the copy changes.
 */
export const PAGE_UPDATED = "December 6, 2026";
