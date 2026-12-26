/** The theme this recording keeps, whatever the components on screen switch the page to. */
export const FILM_THEME =
  new URLSearchParams(location.search).get('theme') === 'light' ? 'light' : 'dark';
