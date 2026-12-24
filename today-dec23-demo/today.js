/* County Live • interactive Today cover. Runs after the county app.
   Everything outside Today keeps its own layout and routing. */
(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const hero = document.querySelector('header.hero');
  const inner = hero?.querySelector('.hero-inner');
  const spots = inner?.querySelector('.hero-status');
  const bay = !!el('sticky-bay');
  const place = bay ? 'Tillamook' : 'Columbia';
  const zone = 'America/Los_Angeles';
  const tide = el('glance-river-val');
  const track = el('ev-scroll-track');
  if (typeof evcalByKey==="undefined" || !spots || !tide || !track || !el('finder-card') || !el('hero-title-today') || hero.classList.contains('cl-cover')) return;
  const paths = {
    mail:'M3 5h18v14H3z M3 6l9 7 9-7',
    right:'M4 12h16m-6-6 6 6-6 6',
    close:'M6 6l12 12M6 18 18 6',
    chevron:'M9 5l7 7-7 7',
    bridge:'M2 16h20M6 5v14M18 5v14M2 12l4-6c4 8 8 8 12 0l4 6M9 11v5m3-4v4m3-5v5',
    road:'M8 4 3 20M16 4l5 16M12 4v2m0 5v2m0 4v3',
    weather:'M6 19a4.5 4.5 0 1 1 .8-8.9A6 6 0 0 1 18 12a3.5 3.5 0 0 1 .5 7H6zM15 5a3 3 0 0 1 4 4M19 2l.5-1M22 5l1-.3M22 9l1 .5',
    bay:'M3 12s1-2 3-2 2 4 6 4 3-4 6-4c2 0 3 2 3 2M2 17c4-4 6 2 10 2s6-6 10-2M8 9V5h8v4M12 5V2M5 10l7-3 7 3',
    waves:'M2 7q2.5-3 5 0t5 0 5 0 5 0M2 12q2.5-3 5 0t5 0 5 0 5 0M2 17q2.5-3 5 0t5 0 5 0 5 0',
    date:'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2M3 10h18M8 3v4M16 3v4M8 15h3',
    search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0zm-2 5 6 6'
  };
  function icon(name) {
    return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>';
  }
  const make = (tag, cls, html) => {
    const n = document.createElement(tag);
    n.className = cls;
    if (html) n.innerHTML = html;
    return n;
  };
  const es = () => document.documentElement.lang === 'es';
  const tr = (en,esp) => es() ? esp : en;
  const localDate = (d, opts) => new Intl.DateTimeFormat(tr('en-US','es-US'), {timeZone:zone,...opts}).format(d);
  const mast = make('div','cl-mast',
    '<div class="cl-headline"><i></i><strong></strong></div>');
  const tagline = el('hero-title-today');
  const sub = make('div','cl-intro');
  mast.firstElementChild.setAttribute('role','heading');
  mast.firstElementChild.setAttribute('aria-level','1');
  tagline.setAttribute('role','presentation');
  const opener = make('button','cl-action', icon('mail')+'<span></span>'+icon('right'));
  opener.type='button';
  opener.setAttribute('aria-haspopup','dialog');
  const panel = make('section','cl-panel',
    '<div class="cl-time"><b></b><time></time></div>');
  const row = (name) => make('button','cl-row',icon(name)+'<span><small></small><strong></strong></span>'+icon('chevron'));
  const water = row('waves'), next = row('date');
  water.type=next.type='button';
  water.addEventListener('click',()=>tide.closest('a').click());
  const nextEl = el('glance-events-val');
  const fallbackEvent = () => cclRouteAnchor({getAttribute:()=> '#events-card',attrs:{href:'#events-card'}});
  const finder = el('finder-card');
  finder.querySelector('.finder-box').insertAdjacentHTML('afterbegin',icon('search'));
  finder.querySelector('.finder-box svg').classList.add('cl-search');
  inner.append(mast,panel);
  mast.append(sub,opener);
  sub.append(tagline);
  panel.append(spots,water,next);
  const statuses = [...spots.querySelectorAll('a')];
  const symbols = bay ? ['weather','road','bay'] : ['bridge','weather','road'];
  // The two county apps write directly to the anchor's textContent and class.
  // Keep those anchors intact so live alerts and their handlers always win.
  statuses.forEach((a,i)=>{
    if (a.textContent.endsWith(',')) a.textContent=a.textContent.replace(/,$/,'…');
    const slot=make('div','cl-spot',icon(symbols[i]));
    a.before(slot);slot.append(a);
    slot.querySelector('svg').addEventListener('click',()=>a.click());
  });
  const sheet = make('dialog','cl-week',`
    <div class="cl-paper">
      <button type="button" class="cl-close" autofocus>${icon('close')}</button>
      <p class="cl-kicker"></p><h2 id="cl-letter-title"></h2>
      <p class="cl-summary"></p>
      <div class="cl-agenda"><h3></h3><div class="cl-list"></div></div>
      <a class="cl-action cl-sign"><span></span>${icon('right')}</a>
      <p class="cl-note"></p>
    </div>`);
  sheet.setAttribute('aria-labelledby','cl-letter-title');
  document.body.append(sheet);
  const find = s => sheet.querySelector(s);
  const sign = find('.cl-sign');
  const agenda = find('.cl-agenda');
  const list = find('.cl-list');
  const close = find('.cl-close');
  const selector = bay ? 'a[data-goatcounter-click="newsletter-waitlist-tillamook"][href^="mailto:"]'
    : 'a[data-goatcounter-click="newsletter-signup"][href^="https://countyliveweekly.beehiiv.com/subscribe"]';
  const destination = document.querySelector('.newsletter-card '+selector);
  // Reuse the site's county-specific destination. If it disappears, never
  // substitute a different county or a guessed signup address.
  if (destination) {
    sign.href=destination.href;
    if(!bay){ sign.target='_blank';sign.rel='noopener noreferrer'; }
  } else { opener.hidden=true; }
  function stamp() {
    const now = new Date();
    panel.querySelector('b').textContent = localDate(now,{weekday:'short',month:'short',day:'numeric'});
    const time = panel.querySelector('time');
    time.dateTime=now.toISOString();
    time.textContent=localDate(now,{hour:'numeric',minute:'2-digit',hour12:true})+' PT';
  }
  function words() {
    mast.querySelector('i').textContent=tr('Today in','Hoy en');
    mast.querySelector('strong').textContent=tr(place+' County','Condado de '+place);
    opener.querySelector('span').textContent=bay?tr('Free newsletter waitlist','Lista de espera del boletín'):tr('Free Monday newsletter','Boletín gratis de los lunes');
    panel.setAttribute('aria-label',tr('County conditions and events','Condiciones y eventos del condado'));
    water.querySelector('small').textContent=bay?tr('Tillamook Bay tides','Mareas en Tillamook'):tr('Columbia River tides','Mareas del río Columbia');
    close.setAttribute('aria-label',tr('Close preview','Cerrar vista previa'));
    find('.cl-kicker').textContent=place+' County Live Weekly';
    find('h2').textContent=tr('Your week in '+place+' County','Tu semana en el condado de '+place);
    find('.cl-summary').textContent=bay?
      tr('Our free Monday newsletter is coming to Tillamook County. Join the waitlist for local stories, a full events calendar and reader perks.',
      'Pronto llegará nuestro boletín gratuito de los lunes. Apúntate para recibir noticias locales, un calendario de eventos y beneficios para lectores.'):
      tr('Every Monday, get the editor’s pick, local news and a full week of events. Read it all in one free newsletter, right in your inbox.',
      'Cada lunes, recibe la selección del editor, noticias locales y toda la agenda semanal en un boletín gratuito. Léelo todo en tu correo.');
    find('h3').textContent=tr('Calendar preview','Vista previa del calendario');
    sign.querySelector('span').textContent=bay?tr('Join the free waitlist','Apuntarme gratis'):tr('Sign up free','Suscribirme gratis');
    find('.cl-note').textContent=bay?
      tr('Opens your email app. Send the request to join the Tillamook list.','Se abrirá tu correo. Envía la solicitud para unirte a la lista de Tillamook.'):
      tr('One newsletter a week. Unsubscribe anytime.','Un boletín por semana. Cancela cuando quieras.');
    stamp();
  }
  function entries() {
    if(typeof evcalByKey==='undefined')return [];
    const today=todayStrPT();
    return [...track.querySelectorAll('.evs-card[data-evkey]')].flatMap(card=>{
      const key=card.dataset.evkey;
      const ev=evcalByKey[key];
      if (!ev || !ev.date || !ev.time || evsIsNonEvent(ev) || (bay ? !evNextEligible(ev,today) : evEnded(ev,today))) return [];
      const title=card.querySelector('.evs-title')?.textContent.trim();
      const venue=card.querySelector('.evs-loc')?.textContent.trim();
      if (!title || !venue) return [];
      return [{key, title, venue, date:new Date(ev.date+'T12:00:00-08:00'),time:ev.time}];
    });
  }
  let nextKey;
  next.addEventListener('click',()=>{
    if(nextKey)evsOpenEvent(nextKey);
    else fallbackEvent();
  });
  function paintRows() {
    const tideText=tide.textContent.trim();
    const empty=!tideText || /checking|comprobando|consultando/i.test(tideText);
    water.querySelector('strong').textContent=empty?tr('View tide chart','Ver mareas'):tideText;
    const items=entries();
    const current=nextEl.textContent.trim();
    // The live Next event also includes calendar entries with no approved
    // photo. Preserve that choice, including the reader's town preference.
    const today=todayStrPT();
    const match=Object.entries(evcalByKey).filter(([,ev])=>{
      const title=String(ev.title||'').replace(/\*+/g,'').trim();
      return ev.date && title===current && !evsIsNonEvent(ev)
        && (bay ? evNextEligible(ev,today) : !evEnded(ev,today));
    }).sort((a,b)=>a[1].date.localeCompare(b[1].date) ||
      parseTimeToMinutes(a[1].time)-parseTimeToMinutes(b[1].time))[0];
    const first=match?{key:match[0],title:current,time:match[1].time||'',
      date:new Date(match[1].date+'T12:00:00-08:00')}:null;
    nextKey=first?.key;
    const when= first?'  ·  '+localDate(first.date,{weekday:'short',month:'short',day:'numeric'})+(first.time?'  ·  '+first.time:''):'';
    next.querySelector('small').textContent=(first?tr('Next event','Próximo evento'):tr('Events','Eventos'))+when;
    next.querySelector('strong').textContent=first?.title || tr('See the calendar','Ver el calendario');
    return items;
  }
  function calendar(items) {
    list.replaceChildren();
    agenda.hidden=!items.length;
    items.slice(0,3).forEach(item=>{
      const button=make('button','cl-pick','<span class="cl-day"><small></small><b></b></span><span class="cl-info"><strong></strong><span></span></span>'+icon('chevron'));
      button.type='button';
      button.querySelector('small').textContent=localDate(item.date,{month:'short'});
      button.querySelector('b').textContent=localDate(item.date,{day:'numeric'});
      button.querySelector('strong').textContent=item.title;
      button.querySelector('.cl-info span').textContent=item.time+' · '+item.venue;
      button.addEventListener('click',()=>{sheet.close();evsOpenEvent(item.key);});
      list.append(button);
    });
  }
  opener.addEventListener('click',()=>{calendar(paintRows());sheet.showModal();sheet.scrollTop=0;});
  close.addEventListener('click',()=>sheet.close());
  sheet.addEventListener('click',e=>{if(e.target===sheet)sheet.close();});
  // If the warning would extend behind the fixed bottom navigation,
  // place the original banner first. Never duplicate or synthesize warnings.
  const banner=el('alert-banner'), nav=el('tabbar');
  function placeWarning() {
    const short = innerWidth < 900 && hero.offsetHeight + banner.offsetHeight +
      nav.offsetHeight + 34 > innerHeight;
    const above = short && !banner.hidden && hero.dataset.view==='today';
    if (above && hero.previousElementSibling!==banner) hero.before(banner);
    if (!above && nav.nextElementSibling!==banner) nav.after(banner);
  }
  if (banner && nav && 'ResizeObserver' in window) {
    const watch=new ResizeObserver(placeWarning);
    [banner,hero,nav].forEach(node=>watch.observe(node));
    window.addEventListener('resize',placeWarning);
    new MutationObserver(placeWarning).observe(hero,{attributes:true,attributeFilter:['data-view']});
  }
  // The stock router tries to scroll 30 ms into a view swap, while its
  // destination is still hidden. Complete only jumps from this cover when
  // the original slide finishes. Leave the calendar's day selection alone.
  function finishJump(e) {
    const target=e.target;
    if (hero.dataset.view!=='today' || (e.type==='keydown' && e.key!=='Enter'))return;
    if(e.type==='click' && target.closest('.cl-spot svg'))return;
    const a=target.closest('.hero-status a');
    const id=a ? a.hash.slice(1) : water.contains(target) ? 'tidechart-card' : '';
    if (!id && !finder.contains(target) && !target.closest(".finder-result")) return;
    // Cancel at the first sign of reader input. Asynchronous forecast and
    // map panels above the target can grow after the slide has finished.
    const route=new AbortController();
    const cancel=()=>route.abort();
    for(const type of ['pointerdown','touchstart','wheel','keydown','pagehide','resize']){
      window.addEventListener(type,cancel,{capture:true,passive:true,signal:route.signal});
    }
    function land() {
      if(route.signal.aborted || document.body.classList.contains('view-anim'))return;
      const dest=id ? el(id) : document.querySelector('.view-active .finder-flash-row,.view-active .finder-flash');
      if(!dest?.getClientRects().length)return;
      function align(first) {
        if(route.signal.aborted || !dest.isConnected || !dest.getClientRects().length)return;
        const drift=dest.getBoundingClientRect().top-42;
        if(first || Math.abs(drift)>60)window.scrollBy({top:drift,behavior:'instant'});
      }
      align(true);
      // A short settling window handles images, live data and the page's
      // first-load scroll reset without changing normal scrolling behavior.
      const settling=setInterval(()=>align(false),220);
      route.signal.addEventListener('abort',()=>clearInterval(settling),{once:true});
    }
    setTimeout(cancel,6500);
    queueMicrotask(()=>{
      if(!document.body.classList.contains('view-anim')){
        if(id)setTimeout(land,100);
        return;
      }
      const watcher=new MutationObserver(()=>{
        if(document.body.classList.contains('view-anim'))return;
        watcher.disconnect();
        setTimeout(land,140);
      });
      watcher.observe(document.body,{attributes:true,attributeFilter:['class']});
      route.signal.addEventListener('abort',()=>watcher.disconnect(),{once:true});
    });
  }
  hero.addEventListener('click',finishJump);
  finder.addEventListener('keydown',finishJump);
  const appUpdates=new MutationObserver(()=>{const items=paintRows();if(sheet.open && !list.children.length) calendar(items);});
  [track,tide,nextEl].forEach(node=>appUpdates.observe(node,{childList:true,characterData:true,subtree:true}));
  new MutationObserver(()=>{words();paintRows()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  words();paintRows();
  setInterval(()=>{stamp();paintRows()},60000);
  hero.classList.add('cl-cover');
  document.body.classList.add('cl-today');
})();
