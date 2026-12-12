(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const root = document.documentElement;
  const lang = root.dataset.language;
  const t = window.tphtCopy[lang];
  const assets = new URL('.',document.currentScript.src);
  const localized = !!root.dataset.locale;
  const file = location.protocol === 'file:';
  const home = new URL(localized ? '../../' : '../', location.href);
  const language = $('#language');
  language.value = lang;
  for (const node of document.querySelectorAll('[data-copy]')) node.textContent = t[node.dataset.copy];
  for (const node of document.querySelectorAll('[data-copy-aria]')) {
    node.setAttribute('aria-label', t[node.dataset.copyAria] || language.selectedOptions[0].text);
  }
  for (const img of document.querySelectorAll('[data-copy-alt]')) img.alt = t[img.dataset.copyAlt];
  document.title = 'TPHT · ' + t.title + ' — Chongzhi Yin';
  $('[data-profile]').href = new URL(lang.toLowerCase() + '/' + (file ? 'index.html' : '') + '#featured', home);
  language.addEventListener('change', () => {
    try { localStorage.setItem('chongzhi-yin-language',language.value); } catch {}
    const next = new URL('tpht/' + language.value.toLowerCase() + '/' + (file?'index.html':''),home);
    next.hash = location.hash;
    location.assign(next);
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
    if (root.dataset.themeMode === 'system') root.dataset.theme = e.matches ? 'dark' : 'light';
  });

  const movie = $('#movie');
  const slider = $('#time');
  const play = $('#play');
  const status = $('#status');
  const counts = ['coal','rime','agg'];
  const cases = { warm:{fps:8, step:10}, cold:{fps:2, step:300} };
  let seekRequest, localSource;
  let mode, data, panel, frame, settings, charts, pendingFrame, loop;
  const total = row => row[3] + row[4] + row[5];
  const mmss = seconds => Math.floor(seconds/60) + ':' + String(seconds%60).padStart(2,'0');
  const time = i => mmss(i*settings.step);
  const cold = () => mode === 'cold';

  // Keep the horizontal scientific time axis left-to-right in every locale.
  function buildChart(svg, field) {
    const width = svg.clientWidth;
    const height = svg.clientHeight;
    const x0 = 50, x1 = width - 18, bottom = height - 26;
    const isZ = field === 0;
    const log = !isZ && cold();
    const ticks = isZ ? (cold() ? [0,5,10,15] : [0,200,400,600,800])
      : (log ? [0.1,1,10,100,1000,10000] : [0,10,20,30,40,50]);
    const unit = isZ ? (cold() ? 'km' : 'm') : 'µm';
    const x = i => x0 + (x1-x0)*i/(data.length-1);
    const y = v => bottom - (bottom-14)*(log ? (Math.log10(v)+1)/5.4 : v/ticks.at(-1));
    const value = row => row[field]/(isZ && cold() ? 1000 : 1);
    const color = row => !isZ && row[2]===10 ? 'var(--amber)' : 'var(--sea)';
    svg.setAttribute('viewBox', '0 0 '+width+' '+height);
    let parts = '';
    for(const tick of ticks) {
      const yy = y(tick);
      parts += '<path class="grid" d="M'+x0+' '+yy+' H'+x1+'"/>';
      parts += '<text x="'+(x0-8)+'" y="'+(yy+3)+'" text-anchor="end">'+tick+'</text>';
    }
    const minutes = (data.length-1)*settings.step/60;
    const every = width<370 ? 20 : 10;
    for (let m=0; m<=minutes; m+=10) {
      if (m!==minutes && m%every!==0) continue;
      parts += '<text x="'+x(m*60/settings.step)+'" y="'+(height-8)+'" text-anchor="middle">'+m+'</text>';
    }
    parts += '<text x="'+(x0-8)+'" y="'+(height-8)+'" text-anchor="end">min</text>';
    if (log) parts += '<text x="'+(x0-8)+'" y="10" text-anchor="end">µm</text>';
    // A liquid radius and an ice equivalent-volume radius are different observables.
    const groups = log ? [1,10] : [null];
    for(const phase of groups) {
      let points = '', marks = '', stroke;
      data.forEach((row,i)=>{
        if (phase && row[2]!==phase) return;
        const xx=x(i).toFixed(2), yy=y(value(row)).toFixed(2);
        stroke=color(row);
        points += (points ? 'L' : 'M') + xx + ' ' + yy;
        if (cold()) marks += '<circle cx="'+xx+'" cy="'+yy+'" r="2.8" fill="'+stroke+'"/>';
      });
      parts += '<path class="line" stroke="'+stroke+'" d="'+points+'"/>'+marks;
    }
    svg.innerHTML = parts+'<line class="guide" y1="7" y2="'+bottom+'"/><circle class="dot" r="5"/>';
    const guide=svg.querySelector('.guide'), dot=svg.querySelector('.dot');
    const pick = event => {
      const pos = event.clientX - svg.getBoundingClientRect().left;
      seek(Math.round((pos-x0)/(x1-x0)*(data.length-1)));
    };
    svg.onpointerdown = e => {
      if (e.button!==0) return;
      svg.setPointerCapture(e.pointerId);
      pick(e);
    };
    svg.onpointermove = e => { if (svg.hasPointerCapture(e.pointerId)) pick(e); };
    return i => {
      const row = data[i];
      guide.setAttribute('x1',x(i));
      guide.setAttribute('x2',x(i));
      dot.setAttribute('cx',x(i));
      dot.setAttribute('cy',y(value(row)));
      dot.setAttribute('fill',color(row));
      const label = isZ ? t.height : row[2]===10 ? t.iceRadius : t.radius;
      svg.setAttribute('aria-label',label+' ('+unit+'), '+time(i)+', '+value(row)+' '+unit);
    };
  }
  function rebuild() {
    charts=[buildChart($('#height'),0),buildChart($('#radius'),1)];
    render(frame);
  }
  function render(i) {
    frame = i;
    const row=data[i], ice=row[2]===10;
    slider.value=i;
    slider.setAttribute('aria-valuetext',time(i));
    $('#stamp').textContent=time(i);
    const seconds=i*settings.step;
    $('#now').textContent=Math.floor(seconds/60)+' min'+(seconds%60?' '+(seconds%60)+' s':'');
    $('#phase').textContent=ice ? t.ice : t.liquid;
    $('#z').textContent=cold() ? (row[0]/1000).toFixed(3)+' km' : row[0]+' m';
    $('#r').textContent=ice ? (row[1]/1000).toFixed(3)+' mm' : row[1].toFixed(1)+' µm';
    $('#radius-label').textContent=ice?t.iceRadius:t.radius;
    $('#count').textContent=total(row);
    counts.forEach((id,k)=>$('#'+id).textContent=row[k+3]);
    $('#prev').disabled=i===0;
    $('#next').disabled=i===data.length-1;
    for (const chart of charts) chart(i);
    for (const el of document.querySelectorAll('.intervals button')) {
      el.setAttribute('aria-current', String(i>+el.dataset.from && i<=+el.dataset.to));
    }
  }
  function intervals() {
    const host = $('.intervals');
    host.replaceChildren();
    const step = 300/settings.step;
    for(let end=step;end<data.length;end+=step) {
      const start=end-step;
      const count=total(data[end])-total(data[start]);
      if(!count) continue;
      const button=document.createElement('button');
      button.type='button';
      button.dataset.from=start;
      button.dataset.to=end;
      button.innerHTML=(start*settings.step/60)+'–'+(end*settings.step/60)+' min <b>+'+count+'</b>';
      button.addEventListener('click',()=>seek(end));
      host.append(button);
    }
  }

  // A host without byte-range support can report a zero-length seekable
  // interval even after buffering the MP4. Only load a blob on a real seek.
  async function bufferMovie() {
    if (seekRequest) return;
    const request = new AbortController();
    seekRequest = request;
    status.textContent = t.loading;
    status.hidden = false;
    play.disabled = true;
    try {
      const response = await fetch(movie.src, { signal:request.signal });
      if (!response.ok) throw Error('Media unavailable');
      const blob = await response.blob();
      if (request.signal.aborted) return;
      localSource = URL.createObjectURL(blob);
      movie.src = localSource;
      movie.load();
      play.disabled = false;
    } catch (error) {
      if (!request.signal.aborted) failure();
    } finally {
      if (seekRequest === request) seekRequest = null;
    }
  }
  function seek(request) {
    movie.pause();
    const i=Math.max(0,Math.min(data.length-1, request));
    render(i);
    if (movie.readyState < 1) { pendingFrame=i; return; }
    if (i>0 && !file && !localSource && (!movie.seekable.length || !movie.seekable.end(0))) {
      pendingFrame=i;
      bufferMovie();
      return;
    }
    pendingFrame=null;
    movie.currentTime=(i+.1)/settings.fps;
  }
  function sync() {
    if (!movie.seeking && pendingFrame===null && movie.readyState>=2) {
      const i=Math.min(data.length-1, Math.floor(movie.currentTime*settings.fps+1e-6));
      if(i!==frame) render(i);
    }
    if(!movie.paused) loop=requestAnimationFrame(sync);
  }
  function playback() {
    cancelAnimationFrame(loop);
    const paused=movie.paused;
    play.setAttribute('aria-label',paused?t.play:t.pause);
    play.querySelector('path').setAttribute('d',paused?'M5 2L18 10L5 18Z':'M4 2H8V18H4ZM12 2H16V18H12Z');
    if (!paused) sync();
  }
  function toggle() {
    if (movie.error) return;
    if (!movie.paused) { movie.pause(); return; }
    if (frame===data.length-1) seek(0);
    movie.play().catch(error => { if(error.name!=='AbortError') failure(); });
  }
  function failure() {
    status.textContent=t.fallback;
    status.hidden=false;
    play.disabled=true;
  }
  play.addEventListener('click',toggle);
  movie.addEventListener('click',toggle);
  movie.addEventListener('play',playback);
  movie.addEventListener('pause',playback);
  movie.addEventListener('ended',()=>render(data.length-1));
  movie.addEventListener('error',failure);
  movie.addEventListener('loadedmetadata',()=>{
    if (pendingFrame!==null) seek(pendingFrame);
  });
  movie.addEventListener('loadeddata',()=>{ if (!seekRequest) status.hidden=true; });
  slider.addEventListener('input',()=>seek(Number(slider.value)));
  $('#next').addEventListener('click',()=>seek(frame+1));
  $('#prev').addEventListener('click',()=>seek(frame-1));

  function select(target) {
    panel=target;
    data=window.tphtSeries[target];
    for(const button of document.querySelectorAll('[data-target]')) {
      button.setAttribute('aria-pressed',String(button.dataset.target===target));
    }
    slider.max=data.length-1;
    intervals();
    rebuild();
  }
  function change(next, target='a') {
    movie.pause();
    seekRequest?.abort();
    seekRequest=null;
    if (localSource) URL.revokeObjectURL(localSource);
    localSource=null;
    mode=next;
    settings=cases[mode];
    frame=0;
    pendingFrame=0;
    select(cold()?'ice':target);
    for(const button of document.querySelectorAll('[data-case]')) {
      button.setAttribute('aria-pressed',String(button.dataset.case===mode));
    }
    $('#case-title').textContent=t[mode+'Title'];
    $('#explanation').textContent=t[mode+'Text'];
    $('#note').textContent=t[mode+'Note'];
    $('#panels').hidden=cold();
    $('#warm-source').hidden=cold();
    $('#ice-id').hidden=$('#figures').hidden=$('#cold-source').hidden=!cold();
    $('#rime').parentNode.hidden=$('#agg').parentNode.hidden=!cold();
    if(cold()) {
      $('[data-zoom="atlas"] img').src=new URL('atlas.png',assets);
      $('[data-zoom="flow"] img').src=new URL('partners.png',assets);
    }
    status.textContent=t.loading;
    status.hidden=false;
    play.disabled=false;
    movie.src=new URL(mode+'.mp4',assets);
    movie.load();
    playback();
  }
  function visit() {
    const hash=location.hash.slice(1);
    if(hash==='cold') change('cold');
    else change('warm', /^5[abc]$/.test(hash)?hash[1]:'a');
  }
  function setHash(hash) {
    try { history.replaceState(null,'','#'+hash); } catch {}
  }
  for (const button of document.querySelectorAll('[data-case]')) {
    button.addEventListener('click',()=>{
      if(mode!==button.dataset.case) change(button.dataset.case);
      setHash(cold()?'cold':'5'+panel);
    });
  }
  for (const button of document.querySelectorAll('[data-target]')) {
    button.addEventListener('click',()=>{
      select(button.dataset.target);
      setHash('5'+panel);
    });
  }
  const dialog=$('dialog');
  for(const button of document.querySelectorAll('[data-zoom]')) {
    button.addEventListener('click',()=>{
      const image=button.querySelector('img');
      $('dialog a').href=$('dialog img').src=image.src;
      $('dialog img').alt=image.alt;
      dialog.showModal();
    });
  }
  dialog.addEventListener('click',e=>{if(e.target===dialog) dialog.close();});
  window.addEventListener('hashchange',visit);
  visit();
  new ResizeObserver(rebuild).observe($('#height'));
})();
