// Векторные значки на панели путешественника
window.icon = (id, size=26) => {
 const symbols={
  beacon:'<path d="m8 25 2-13h8l2 13M5 25h18M9 12V6h10v6M7 12h14M8 6l6-4 6 4M2 7l4 1m16 0 4-1M9 19l10-4M9 23l10-4" fill="#286073"/><path d="M14 8v2" stroke="#fff3b0" stroke-width="3"/>',
  compass:'<circle cx="14" cy="14" r="12" fill="#234862"/><path d="m7 21 4-10 10-4-4 10Z" fill="#bc6846"/><path d="m11 11 10-4-4 10Z" fill="#ffdb86"/>',
  wave:'<path d="M2 19q3-4 6 0t6 0q3-4 6 0t6 0M2 24q3-4 6 0t6 0q3-4 6 0t6 0M3 14C11 12 12 2 18 3q8 0 7 8-1-5-5-3t2 7" stroke="#98ece7"/>',
  ticket:'<path d="M2 6h24v5a3 3 0 0 0 0 6v5H2v-5a3 3 0 0 0 0-6z" fill="#793d36"/><path d="M19 7v2m0 4v2m0 4v2M7 14h7m-4-3v6"/>',
  train:'<rect x="5" y="3" width="18" height="18" rx="5" fill="#1e5d59"/><path d="M6 12h16M14 4v8M8 21l-4 5m16-5 4 5M8 24h12M9 16h1m8 0h1"/>',
  flute:'<path d="M3 21 21 3l4 4L7 25z" fill="#99623d"/><path d="m5 19 4 4M18 6l4 4M11 17l1-1m2-2 1-1m2-2 1-1M7 4v7M4 8h6m12 9v7m-3-3h6"/>',
  close:'<path d="M7 7 21 21M21 7 7 21"/>',
  right:'<path d="m10 6 8 8-8 8"/>',
  left:'<path d="m18 6-8 8 8 8"/>',
  sound:'<path d="M3 11h5l6-6v18l-6-6H3zM18 10q4 4 0 8M21 6q8 8 0 16"/>',
  silent:'<path d="M3 11h5l6-6v18l-6-6H3zM19 11l6 6m0-6-6 6"/>',
  menu:'<path d="M5 7h18M5 14h18M5 21h18"/>',
  stars:'<path fill="#484277" d="m14 2 2.8 8.8L25 14l-8.2 3L14 26l-3-9-8-3 8-3Z"/><path d="M22 2v6m-3-3h6M6 19v5m-2.5-2.5h5"/><path stroke="#fff9d4" d="M14 11v6"/>',
  star:'<path fill="#ffe498" stroke-width="1" d="M14 1 17 11 26 14 17 17 14 27 11 17 2 14 11 11Z"/>',
  book:'<path fill="#644142" d="M2 6q6-2 12 1 6-3 12-1v17q-7-2-12 1-5-3-12-1Z"/><path fill="#704d3d" d="M14 21q-5-3-10-2V4q6-1 10 2 4-3 10-2v15q-6-1-10 2Z"/><path d="M14 6v15M7 9l4 1M7 13l4 1m6-4 4-1m-4 5 4-1"/>',
  map:'<path fill="#334854" d="M2 7 10 4 18 7 26 4V21L18 24 10 21 2 24Z"/><path d="M10 4v5m0 8v4M18 7v4m0 9v4"/><path stroke-dasharray="1 3" d="M5 18Q10 9 14 15T22 12"/><path d="m19 10 4 4m0-4-4 4"/>',
  bag:'<path fill="#825140" d="M7 15H4q-2 0-2 3v6h5m14-9h3q2 0 2 3v6h-5M10 6V3q4-2 8 0v3"/><rect fill="#744335" x="5" y="6" width="18" height="19" rx="4"/><path fill="#a3653d" d="M5 10q0-5 5-5h8q5 0 5 5v4q-8 5-18 0Z"/><path d="M9 20h10"/><rect x="12" y="13" width="4" height="5" rx="1" fill="#ffcf76"/>',
  moon:'<circle cx="14" cy="14" r="11" fill="#252241"/><path fill="#ffd37c" stroke="none" d="M15 6A8.1 8.1 0 1 0 22 18 9 9 0 0 1 15 6Z"/><path fill="#ffebbf" stroke="none" d="M19 5l1.4 5L25 11l-4.6 1L19 17l-1.3-5-5-1 5-1Z"/>',
  letter:'<path fill="#e0ae68" stroke="#ad7542" d="M2 5h24v18H2Z"/><path fill="#ffdfa0" stroke="#ac6933" d="M2 22l12-11 12 11M2 6l12 10L26 6"/><circle fill="#b34042" stroke="#702d32" cx="14" cy="15" r="4"/><path d="m14 13 1 2-1 2-1-2Z"/>',
  flask:'<path d="M9 3h10m-8 0v8L3.5 22Q2 25 6 25h16q4 0 2-3l-7-11V3" fill="#294059"/><path d="m6 22 4-6q4 2 8 0l4 6z" fill="#44dbad" stroke="#87f6d3"/><path d="M13 7v5"/>',
  leaf:'<path fill="#397868" d="M7 21C-3 12 15 7 24 3 22 16 21 27 7 21Z"/><path d="M3 26Q12 15 19 10m-9 8v-5m4 1 5 1"/>',
  telescope:'<path fill="#a06345" d="m3 14 8-4 1 6-7 3zm7-6 12-5 4 10-13 5Z"/><path d="m19 5 4 9m-9 4-6 8m6-8 6 8"/>',
  check:'<path d="m5 14 6 6L24 7" stroke-width="3"/>',
  lock:'<rect x="5" y="12" width="18" height="13" rx="3"/><path d="M9 12V8a5 5 0 0 1 10 0v4M14 17v3"/>',
  cat:'<path fill="#252846" d="M4 13 3 3l8 5h6l8-5-1 10C30 30-2 30 4 13Z"/><path stroke="#affeae" stroke-width="2.2" d="M9 14v2m10-2v2"/><path d="m13 19 1 1 1-1"/>',
 }
 return '<svg viewBox="0 0 28 28" width="'+size+'" height="'+size+'" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+symbols[id]+'</svg>'
}
