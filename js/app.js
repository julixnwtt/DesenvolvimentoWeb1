// Utils
const qs = (obj)=> new URLSearchParams(obj).toString();
const getParams = ()=> Object.fromEntries(new URLSearchParams(location.search).entries());
let lastScrollY = 0;

// Header: shadow + hide on scroll
(function headerEffects(){
  const nav = document.getElementById('siteNav');
  if(!nav) return;
  const onScroll = ()=>{
    const y = window.scrollY || document.documentElement.scrollTop;
    nav.classList.toggle('shadow-sm', y > 8);
    if(Math.abs(y - lastScrollY) > 10){
      if(y > lastScrollY && y > 80) nav.classList.add('nav-hidden');
      else nav.classList.remove('nav-hidden');
      lastScrollY = y;
    }
  };
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();
})();

// Smooth scroll for in-page anchors
(function smoothAnchors(){
  document.addEventListener('click', (e)=>{
    const a = e.target.closest('a[href^="#"]');
    if(!a) return;
    const id = a.getAttribute('href');
    const el = document.querySelector(id);
    if(el){ e.preventDefault(); el.scrollIntoView({behavior:'smooth',block:'start'}); }
  });
})();

// Back-to-top button
(function backToTop(){
  const btn = document.getElementById('btnTop');
  if(!btn) return;
  const toggle = ()=> btn.classList.toggle('show', window.scrollY > 300);
  window.addEventListener('scroll', toggle, {passive:true});
  toggle();
  btn.addEventListener('click', ()=> window.scrollTo({top:0,behavior:'smooth'}));
})();

// Reveal on scroll (Intersection Observer)
(function revealOnScroll(){
  const els = document.querySelectorAll('.reveal, .reveal-delay-1, .reveal-delay-2');
  if(!('IntersectionObserver' in window)){ els.forEach(el=>el.classList.add('reveal-visible')); return; }
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(({isIntersecting,target})=>{
      if(isIntersecting){ target.classList.add('reveal-visible'); io.unobserve(target); }
    });
  },{threshold:0.16});
  els.forEach(el=> io.observe(el));
})();

// Toast helper
function showToast(msg, theme='primary', id='toastGeneric'){
  let toastEl = document.getElementById(id);
  if(!toastEl){
    // fallback: create one
    const cont = document.createElement('div');
    cont.className = 'toast-container position-fixed bottom-0 end-0 p-3';
    document.body.appendChild(cont);
    cont.innerHTML = `<div id="${id}" class="toast align-items-center text-bg-${theme} border-0" role="status" aria-live="polite" aria-atomic="true"><div class="d-flex"><div class="toast-body"></div><button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button></div></div>`;
    toastEl = document.getElementById(id);
  }
  toastEl.classList.remove('text-bg-primary','text-bg-success','text-bg-warning','text-bg-danger');
  toastEl.classList.add(`text-bg-${theme}`);
  toastEl.querySelector('.toast-body').textContent = msg;
  new bootstrap.Toast(toastEl,{delay:2000}).show();
}

// Home: welcome toast
if(document.getElementById('toastInfo')){
  setTimeout(()=>{ new bootstrap.Toast(document.getElementById('toastInfo'),{delay:2500}).show(); }, 600);
}

// Home -> redireciona busca para resultados
const formIndex = document.getElementById('form-busca-index');
if(formIndex){
  formIndex.addEventListener('submit', e=>{
    e.preventDefault();
    const cat = document.getElementById('cat-index').value;
    const cidade = document.getElementById('cidade-index').value;
    const url = 'resultados.html' + ((cat||cidade)? ('?'+qs({cat,cidade})):'');
    location.href = url;
  });
}

// Resultados -> filtros com skeleton + toast
const formRes = document.getElementById('form-busca-resultados');
if(formRes){
  const params = getParams();
  const sel = document.getElementById('cat-res');
  const cid = document.getElementById('cidade-res');
  const grid = document.getElementById('lista-pros');
  const skeleton = document.getElementById('skeleton');
  if(params.cat) sel.value = params.cat;
  if(params.cidade) cid.value = params.cidade;

  const applyFilter = ()=>{
    const cat = (sel.value||'').toLowerCase();
    const cidade = (cid.value||'').toLowerCase();
    const cards = grid.querySelectorAll('.pro-card');
    let count = 0;
    // show skeleton
    grid.classList.add('d-none');
    skeleton.classList.remove('d-none');
    setTimeout(()=>{
      cards.forEach(c=>{
        const ccat = (c.getAttribute('data-categoria')||'').toLowerCase();
        const ccid = (c.getAttribute('data-cidade')||'').toLowerCase();
        const show = (!cat || ccat.includes(cat)) && (!cidade || ccid.includes(cidade));
        if(show){ c.classList.remove('hide'); c.style.display=''; count++; }
        else { c.classList.add('hide'); setTimeout(()=>{ c.style.display='none'; }, 180); }
      });
      document.getElementById('resultado-msg').textContent = `${count} resultado(s) encontrado(s)`;
      skeleton.classList.add('d-none');
      grid.classList.remove('d-none');
      showToast('Filtros aplicados', 'success', 'toastFiltro');
    }, 600);
  };
  applyFilter();
  formRes.addEventListener('submit', e=>{ e.preventDefault(); applyFilter(); history.replaceState(null,'','resultados.html?'+qs({cat:sel.value,cidade:cid.value}))});
}

// Cadastro -> abre aba de acordo com hash (#prestador ou #cliente)
if(location.hash && document.querySelector('#tabsCadastro')){
  const target = location.hash === '#cliente' ? '#pane-cliente' : '#pane-prestador';
  const tabTriggerEl = document.querySelector(`[data-bs-target="${target}"]`);
  if(tabTriggerEl){ new bootstrap.Tab(tabTriggerEl).show(); }
}

// Contato: botão limpar
const btnLimpar = document.getElementById('btnLimpar');
if(btnLimpar){
  btnLimpar.addEventListener('click', ()=>{
    const form = document.getElementById('form-contato');
    form.reset();
    showToast('Formulário limpo');
  });
}

// Contadores (Sobre)
(function counters(){
  const els = document.querySelectorAll('[data-count]');
  if(!els.length) return;
  const run = (el)=>{
    const target = parseFloat(el.dataset.count || '0');
    const decimals = parseInt(el.dataset.decimals||'0',10);
    const suffix = el.dataset.suffix||'';
    const dur = 1200; const start = performance.now();
    const from = 0;
    const step = (now)=>{
      const t = Math.min(1, (now - start)/dur);
      const val = from + (target - from)*t;
      el.textContent = val.toFixed(decimals) + (suffix||'');
      if(t<1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if(!('IntersectionObserver' in window)){ els.forEach(run); return; }
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(({isIntersecting,target})=>{ if(isIntersecting){ run(target); io.unobserve(target); } });
  },{threshold:0.4});
  els.forEach(el=> io.observe(el));
})();
