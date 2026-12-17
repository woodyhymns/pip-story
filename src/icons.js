const glyphs = {
  speaker:'<path d="M3 9h4l5-5v16l-5-5H3z" fill="currentColor"/><path d="M16 9q3 3 0 6m3-9q6 6 0 12"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  prev:'<path d="m15 5-7 7 7 7" stroke-width="3.4"/>',
  next:'<path d="m9 5 7 7-7 7" stroke-width="3.4"/>',
  check:'<path d="m4 12 5 5L20 6" stroke-width="3.2"/>',
  play:'<path fill="currentColor" stroke="none" d="M5 4.3Q5 .7 8 2.3L21 10.2Q23.7 12 21 13.8L8 21.7Q5 23.3 5 19.7Z"/>',
  pause:'<rect x="4.5" y="3" width="5.5" height="18" rx="2.3" fill="currentColor" stroke="none"/><rect x="14" y="3" width="5.5" height="18" rx="2.3" fill="currentColor" stroke="none"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  full:'<path d="M4 9V5q0-1 1-1h4m6 0h4q1 0 1 1v4m0 6v4q0 1-1 1h-4m-6 0H5q-1 0-1-1v-4"/>',
  shrink:'<path d="M4 9h5V4m6 0v5h5m-5 11v-5h5M4 15h5v5"/>',
  settings:'<path d="m10.5 2-1 2.3-2 .9-2.3-.8-2.1 3.7 1.6 1.8v3.4l-1.6 2 2.1 3.7 2.3-.6 2 1.2 1 2.3h3l1-2.3 2-1.2 2.3.6 2.1-3.7-1.6-2V9.9l1.6-1.8-2.1-3.7-2.3.8-2-.9-1-2.3z"/><circle cx="12" cy="12" r="3.2"/>',
  wonder:'<path d="M7 8a5 5 0 1 1 8.5 3.4Q12 14 12 15" stroke-width="3"/><circle cx="12" cy="20" r="1.7" fill="currentColor" stroke="none"/>',
  repeat:'<path d="M4 11a8 8 0 1 1 2 7M4 5v6h6"/>',
  bookmark:'<path fill="#ffb320" stroke="none" d="M4 4Q4 1 7 1H17Q20 1 20 4V21Q20 23 18 22L12 18L6 22Q4 23 4 21Z"/><path d="M9 7h6" stroke="white"/>',
  story:'<g stroke="none"><path d="M1 5Q5 3 11.4 6V22Q6 19 1 20Z M23 5Q19 3 12.6 6V22Q18 19 23 20Z" fill="#39864a"/><path d="M2 3Q6 2 11.4 4.8V19Q7 16.5 2 17Z M22 3Q18 2 12.6 4.8V19Q17 16.5 22 17Z" fill="#7ebb49"/></g><path d="M5 8l3 .7M5 12l3 .6m8-4 3-.7m-3 4.6 3-.5" stroke="white" stroke-width="1.4"/>',
  cards:'<g stroke="none"><rect x="2" y="3.5" width="15" height="18" rx="3" fill="#f28728" transform="rotate(-12 9 12)"/><rect x="7" y="2" width="15" height="18" rx="3" fill="#ffbf39" transform="rotate(9 14 12)"/></g><path transform="rotate(8 14 12)" d="M11 15l3-9h1l3 9m-6-2h5" stroke="white"/>',
  game:'<path d="M7 5h10q4 0 5.5 10.5Q23 23 16 16H8q-7 7-6.5-.5Q3 5 7 5Z" stroke="#8b74c5" fill="#a78ede" stroke-width="1.4"/><path d="M5.5 11h5m-2.5-2.5v5m9-4h.2m-2 3h.2" stroke="white"/>'
}
function icon(name,size=24){
  return `<svg class="i-${name}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round">${glyphs[name]}</svg>`
}
function pic(key,alt='',cls=''){
  if(key==='bug'&&book().id==='lens')key='ladybug'
  const source=smallArt[key]||art[key]||art[word(key)]
  return `<img data-art="${key}" src="${source}" draggable="false" alt="${alt}" class="${cls}">`
}
