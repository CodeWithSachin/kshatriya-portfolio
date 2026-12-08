/**
 * Build-time configuration.
 *
 * The committed values are the "no backend" defaults: with an empty
 * `supabaseUrl` the site renders entirely from the bundled seed content.
 * `scripts/write-env.mjs` overwrites this file from environment variables
 * before a deploy build (see README → Content). Only public values belong
 * here: the publishable key is safe to ship, the service-role key is not.
 * A GA4 measurement ID is public too; with it empty, analytics is fully off.
 */
export const environment = {
  siteUrl: 'https://www.sachinsingh.me',
  supabaseUrl: '',
  supabasePublishableKey: '',
  ga4MeasurementId: '',
  ga4Debug: false,
};
