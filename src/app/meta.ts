/**
 * Page titles and site-wide metadata. Shared by the router (in the browser)
 * and the page generator (at build time), so both give a page the same title.
 */
export const SITE_NAME = 'Aaron Roche'
export const SITE_URL = 'https://aaronroche.ie'
export const HOME_TITLE = 'Aaron Roche: Software Engineer & Researcher'

export function pageTitle(title: string, isHome: boolean): string {
  return isHome ? HOME_TITLE : `${title} · ${SITE_NAME}`
}
