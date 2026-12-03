// Where this visit came from, as one short label for PostHog ("entry_source").
// Order: utm_source in the link > src=ns (added by the nuevasonrisa.com redirect, so
// people who type the domain from a bio still show up) > what this tab saw earlier > "direct".
// Only the source label is stored. Nothing about the visitor.
export function entrySourceFrom(search, saved) {
  const p = new URLSearchParams(search || '');
  const utm = (p.get('utm_source') || '').trim().toLowerCase().slice(0, 60);
  if (utm) return utm;
  if (p.get('src') === 'ns') return 'nuevasonrisa';
  if (saved) return saved;
  return 'direct';
}

export function rememberEntrySource(win = window) {
  let saved = null;
  try { saved = win.sessionStorage.getItem('klyros_entry_source'); } catch { /* storage blocked */ }
  const src = entrySourceFrom(win.location.search, saved);
  try { win.sessionStorage.setItem('klyros_entry_source', src); } catch { /* storage blocked */ }
  return src;
}
