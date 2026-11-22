/**
 * Build-time configuration.
 *
 * The committed values are the "no backend" defaults: with an empty
 * `supabaseUrl` the site renders entirely from the bundled seed content.
 * `scripts/write-env.mjs` overwrites this file from environment variables
 * before a deploy build (see README → Content). Only public values belong
 * here: the publishable key is safe to ship, the service-role key is not.
 */
export const environment = {
  siteUrl: 'https://www.sachinsingh.me',
  supabaseUrl: '',
  supabasePublishableKey: '',
};
