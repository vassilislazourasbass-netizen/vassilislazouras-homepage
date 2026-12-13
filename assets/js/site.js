(function(){
  // fade in on scroll
  if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    var sel='main section > h2, main section > .sub, main section > p, main section > .prose, main section > .cols2 > *, main section > .thead, .step, .li, .rel, main .row, .release, .bass, .kit figure, .quotes figure, .vid, .duo article, .card, .gal a, .about .txt, .about .ph, .kind > *, .contact > *, .bc > *';
    var all=[].slice.call(document.querySelectorAll(sel)).filter(function(el){return !el.closest('.phero,.hero')});
    var els=all.filter(function(el){for(var p=el.parentElement;p;p=p.parentElement){if(all.indexOf(p)>-1)return false}return true});
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(!e.isIntersecting)return;
        var el=e.target,sib=[].slice.call(el.parentElement.children).filter(function(c){return c.classList.contains('rv')}),i=sib.indexOf(el);
        el.style.transitionDelay=Math.min(i%6,5)*70+'ms';
        el.classList.add('in');io.unobserve(el);
        setTimeout(function(){el.style.transitionDelay=''},1200);
      });
    },{rootMargin:'0px 0px -40px 0px'});
    els.forEach(function(el){el.classList.add('rv');io.observe(el)});
    document.documentElement.classList.add('rv-on');
  }

  // phone menu
  var m=document.getElementById('menu'),b=document.querySelector('.menu-btn');
  if(m&&b){
    var set=function(o){m.classList.toggle('open',o);b.setAttribute('aria-expanded',o);document.body.style.overflow=o?'hidden':''};
    b.addEventListener('click',function(){set(true)});
    m.querySelector('.close').addEventListener('click',function(){set(false)});
    m.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){set(false)})});
    document.addEventListener('keydown',function(e){if(e.key==='Escape')set(false)});
  }

  // forms: open the visitor's email app with the filled-in details
  document.querySelectorAll('form[data-mail]').forEach(function(f){
    f.addEventListener('submit',function(e){
      e.preventDefault();
      var bad=null;
      f.querySelectorAll('[required]').forEach(function(el){
        var ok=el.type==='radio'?!!f.querySelector('input[name="'+el.name+'"]:checked'):el.value.trim()!=='';
        el.classList.toggle('bad',!ok); if(!ok&&!bad)bad=el;
      });
      if(bad){bad.focus();return}
      var lines=[],seen={};
      f.querySelectorAll('input,select,textarea').forEach(function(el){
        if(!el.name||seen[el.name])return;
        var v=el.type==='radio'?((f.querySelector('input[name="'+el.name+'"]:checked')||{}).value||''):el.value.trim();
        if(el.type==='radio')seen[el.name]=1;
        if(v)lines.push(el.name+': '+v);
      });
      var subj=f.getAttribute('data-subject')||'Website enquiry';
      var s=f.querySelector('[name="Subject"]'); if(s&&s.value.trim())subj=s.value.trim();
      location.href='mailto:'+f.getAttribute('data-mail')+'?subject='+encodeURIComponent(subj)+'&body='+encodeURIComponent(lines.join('\n'));
      var n=f.querySelector('.sent'); if(n)n.hidden=false;
    });
    f.querySelectorAll('[required]').forEach(function(el){el.addEventListener('input',function(){el.classList.remove('bad')})});
  });

  // YouTube: load the player only when clicked
  document.querySelectorAll('.yt[data-yt]').forEach(function(y){
    y.addEventListener('click',function(){
      var i=document.createElement('iframe');
      i.src='https://www.youtube-nocookie.com/embed/'+y.getAttribute('data-yt')+'?autoplay=1&rel=0';
      i.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';i.allowFullscreen=true;i.title=y.getAttribute('aria-label')||'Video';
      y.innerHTML='';y.appendChild(i);y.style.cursor='default';
    },{once:true});
  });

  // gear pedals: a small LED on each pedal's own status light (data-led = its spot in the image); tap or hover to light it
  document.querySelectorAll('.board').forEach(function(board){
    var figs=[].slice.call(board.querySelectorAll('figure'));
    figs.forEach(function(f){
      var img=f.querySelector('.pic img');
      if(img.hasAttribute('data-led')){var led=document.createElement('span');led.className='led';f.querySelector('.pic').appendChild(led)}
      if(img.hasAttribute('data-screen')){var sc=document.createElement('span');sc.className='scr';f.querySelector('.pic').appendChild(sc)}
      f.setAttribute('tabindex','0');
      f.addEventListener('click',function(){f.classList.toggle('on')});
      f.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();f.classList.toggle('on')}});
    });
    var place=function(){
      figs.forEach(function(f){
        var img=f.querySelector('.pic img'),pic=f.querySelector('.pic'),led=pic.querySelector('.led'),scr=pic.querySelector('.scr');if(!led&&!scr)return;
        var r=img.getBoundingClientRect(),pr=pic.getBoundingClientRect(),nw=img.naturalWidth||1,nh=img.naturalHeight||1,sc=Math.min(r.width/nw,r.height/nh),w=nw*sc,h=nh*sc,ox=r.left-pr.left+(r.width-w)/2,oy=r.top-pr.top+(r.height-h)/2;
        if(led){var k=img.getAttribute('data-led').split(' ').map(Number),z=Math.max(3,w*(k[2]||.012));led.style.left=(ox+w*k[0])+'px';led.style.top=(oy+h*k[1])+'px';led.style.width=led.style.height=led.style.fontSize=z+'px';led.style.marginLeft=led.style.marginTop=(-z/2)+'px'}
        if(scr){var q=img.getAttribute('data-screen').split(' ').map(Number);scr.style.left=(ox+w*q[0])+'px';scr.style.top=(oy+h*q[1])+'px';scr.style.width=(w*(q[2]-q[0]))+'px';scr.style.height=(h*(q[3]-q[1]))+'px'}
      });
    };
    var t;var later=function(){clearTimeout(t);t=setTimeout(place,60)};
    figs.forEach(function(f){var im=f.querySelector('img');if(!im.complete)im.addEventListener('load',later)});
    window.addEventListener('resize',later);window.addEventListener('load',place);place();
  });

  // gallery lightbox
  var gal=[].slice.call(document.querySelectorAll('.gal a'));
  if(gal.length){
    var lb=document.createElement('div');lb.className='lb';lb.setAttribute('role','dialog');lb.setAttribute('aria-label','Photo viewer');
    lb.innerHTML='<img alt=""><button class="x" aria-label="Close">×</button><button class="pv" aria-label="Previous">‹</button><button class="nx" aria-label="Next">›</button><div class="cnt"></div>';
    document.body.appendChild(lb);
    var im=lb.querySelector('img'),cnt=lb.querySelector('.cnt'),cur=0;
    var show=function(i){cur=(i+gal.length)%gal.length;im.src=gal[cur].href;im.alt=gal[cur].querySelector('img').alt;cnt.textContent=(cur+1)+' / '+gal.length};
    var close=function(){lb.classList.remove('open');document.body.style.overflow=''};
    gal.forEach(function(a,i){a.addEventListener('click',function(e){e.preventDefault();show(i);lb.classList.add('open');document.body.style.overflow='hidden'})});
    lb.querySelector('.x').onclick=close;
    lb.querySelector('.pv').onclick=function(){show(cur-1)};
    lb.querySelector('.nx').onclick=function(){show(cur+1)};
    lb.addEventListener('click',function(e){if(e.target===lb)close()});
    document.addEventListener('keydown',function(e){if(!lb.classList.contains('open'))return;if(e.key==='Escape')close();if(e.key==='ArrowLeft')show(cur-1);if(e.key==='ArrowRight')show(cur+1)});
  }

  // music player
  var trks=[].slice.call(document.querySelectorAll('.trk'));
  if(trks.length){
    var au=new Audio(),pl=document.querySelector('.player'),idx=-1;
    au.preload='none';
    var pc=pl.querySelector('img'),pt=pl.querySelector('.meta b'),pa=pl.querySelector('.meta span'),pp=pl.querySelector('.pp'),rg=pl.querySelector('input'),tc=pl.querySelector('.tc'),td=pl.querySelector('.td');
    var fmt=function(s){s=Math.floor(s||0);return Math.floor(s/60)+':'+('0'+s%60).slice(-2)};
    var ui=function(){
      trks.forEach(function(t,i){t.classList.toggle('playing',i===idx);t.classList.toggle('on',i===idx&&!au.paused)});
      pp.innerHTML=au.paused?'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>':'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>';
      pp.setAttribute('aria-label',au.paused?'Play':'Pause');
    };
    var play=function(i){
      if(i===idx){au.paused?au.play():au.pause();return}
      idx=(i+trks.length)%trks.length;var t=trks[idx];
      au.src=t.getAttribute('data-src');au.play();
      pc.src=t.getAttribute('data-cover');pt.textContent=t.getAttribute('data-title');pa.textContent=t.getAttribute('data-artist');
      pl.classList.add('show');document.body.classList.add('has-player');
    };
    trks.forEach(function(t,i){t.addEventListener('click',function(){play(i)})});
    pp.onclick=function(){if(idx<0)play(0);else au.paused?au.play():au.pause()};
    pl.querySelector('.pr').onclick=function(){play(idx-1)};
    pl.querySelector('.nx').onclick=function(){play(idx+1)};
    au.addEventListener('play',ui);au.addEventListener('pause',ui);
    au.addEventListener('ended',function(){play(idx+1)});
    au.addEventListener('timeupdate',function(){if(au.duration){rg.value=au.currentTime/au.duration*1000;tc.textContent=fmt(au.currentTime);td.textContent=fmt(au.duration)}});
    rg.addEventListener('input',function(){if(au.duration)au.currentTime=rg.value/1000*au.duration});
  }
})();
