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

  // forms: send straight to the inbox via EmailJS, with a designed email + auto-reply (falls back to the email app if that fails)
  var EJS={service:'service_pypa96s',template:'template_uzo4lzd',key:'Ea95IfzXdstEjs6ux'};
  var esc=function(t){return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/\n/g,'<br>')};
  var K='<td style="padding:12px 12px 12px 0;border-bottom:1px solid #222222;font-size:12px;letter-spacing:1px;text-transform:uppercase;color:#A8A39B;width:34%;vertical-align:top;">';
  var V='<td style="padding:12px 0;border-bottom:1px solid #222222;font-size:15px;line-height:1.55;color:#F4F1EC;vertical-align:top;">';
  document.querySelectorAll('form[data-mail]').forEach(function(f){
    var busy=false;
    f.addEventListener('submit',function(e){
      e.preventDefault();
      if(busy)return;
      var bad=null;
      f.querySelectorAll('[required]').forEach(function(el){
        var ok=el.type==='radio'?!!f.querySelector('input[name="'+el.name+'"]:checked'):el.value.trim()!=='';
        if(ok&&el.type==='email')ok=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim());
        el.classList.toggle('bad',!ok); if(!ok&&!bad)bad=el;
      });
      if(bad){bad.focus();return}
      var hp=f.querySelector('[name="_honey"]'); if(hp&&hp.value)return;
      var data={},lines=[],seen={};
      f.querySelectorAll('input,select,textarea').forEach(function(el){
        if(!el.name||el.name.charAt(0)==='_'||seen[el.name])return;
        var v=el.type==='radio'?((f.querySelector('input[name="'+el.name+'"]:checked')||{}).value||''):el.value.trim();
        if(el.type==='radio')seen[el.name]=1;
        if(v){data[el.name]=v;lines.push(el.name+': '+v)}
      });
      var subj=f.getAttribute('data-subject')||'Website enquiry';
      var s=f.querySelector('[name="Subject"]'); if(s&&s.value.trim())subj=subj+': '+s.value.trim();
      var em=f.querySelector('input[type="email"]'), mail=em?em.value.trim():'';
      var nm=data['Name']||data['Full Name']||[data['First Name'],data['Last Name']].filter(Boolean).join(' ')||mail;
      var form=f.getAttribute('data-subject')||'Website enquiry';
      var rows=Object.keys(data).map(function(k){return '<tr>'+K+esc(k)+'</td>'+V+esc(data[k])+'</td></tr>'}).join('');
      var params={subject:subj,form_name:form,form_name_lower:form.toLowerCase(),name:nm,first_name:(data['First Name']||nm).split(' ')[0],reply_to:mail,fields_html:rows};
      var btn=f.querySelector('button[type="submit"],button:not([type])'), label=btn?btn.innerHTML:'';
      var sent=f.querySelector('.sent'), err=f.querySelector('.err');
      busy=true; if(btn){btn.disabled=true;btn.querySelector('span')&&(btn.querySelector('span').textContent='Sending…')}
      if(err)err.hidden=true; if(sent)sent.hidden=true;
      var ctl=window.AbortController?new AbortController():null, tmo=setTimeout(function(){ctl&&ctl.abort()},15000);
      fetch('https://api.emailjs.com/api/v1.0/email/send',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({service_id:EJS.service,template_id:EJS.template,user_id:EJS.key,template_params:params}),signal:ctl?ctl.signal:undefined})
        .then(function(r){if(!r.ok)throw new Error('failed');return r})
        .then(function(){f.reset();if(sent)sent.hidden=false;if(btn)btn.innerHTML=label;})
        .catch(function(){
          if(btn)btn.innerHTML=label;
          if(err){err.hidden=false}
          location.href='mailto:'+f.getAttribute('data-mail')+'?subject='+encodeURIComponent(subj)+'&body='+encodeURIComponent(lines.join('\n'));
        })
        .finally(function(){clearTimeout(tmo);busy=false;if(btn)btn.disabled=false});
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

  // gear: click a pedal / DI / amp to see a large photo with its description
  var gearFigs=[].slice.call(document.querySelectorAll('.kit figure[data-desc]'));
  if(gearFigs.length){
    var gm=document.createElement('div');gm.className='gm';gm.setAttribute('role','dialog');gm.setAttribute('aria-modal','true');gm.setAttribute('aria-label','Gear details');
    gm.innerHTML='<div class="gm-box"><div class="gm-pic"><img alt=""></div><div class="gm-txt"><div class="kicker gm-type"></div><img class="gm-brand" alt=""><h3 class="gm-name"></h3><p class="gm-desc"></p></div><button class="gm-x" aria-label="Close">×</button><button class="gm-pv" aria-label="Previous">‹</button><button class="gm-nx" aria-label="Next">›</button></div>';
    document.body.appendChild(gm);
    var gi=0,gImg=gm.querySelector('.gm-pic img'),gBrand=gm.querySelector('.gm-brand');
    var gShow=function(i){
      gi=(i+gearFigs.length)%gearFigs.length;var f=gearFigs[gi],im=f.querySelector('.pic img'),cap=f.querySelector('figcaption'),br=cap.querySelector('.brand'),ty=cap.querySelector('span');
      gImg.src=im.src;gImg.alt=im.alt;
      if(br){gBrand.src=br.src;gBrand.alt=br.alt;gBrand.hidden=false;var bw=parseFloat(br.style.width),bh=parseFloat(br.style.height);if(bw&&bh){gBrand.style.width=(bw*1.3)+'px';gBrand.style.height=(bh*1.3)+'px'}else{gBrand.style.width=gBrand.style.height=''}}else{gBrand.hidden=true;gBrand.removeAttribute('src')}
      var name=[].slice.call(cap.childNodes).filter(function(n){return n.nodeType===3}).map(function(n){return n.textContent}).join('').trim();
      gm.querySelector('.gm-name').textContent=name;gm.querySelector('.gm-type').textContent=ty?ty.textContent:'';
      gm.querySelector('.gm-desc').textContent=f.getAttribute('data-desc');
      gm.classList.remove('anim');void gm.offsetWidth;gm.classList.add('anim');
    };
    var gLast=null,gOpen=function(i){gLast=document.activeElement;gShow(i);gm.classList.add('open');document.body.style.overflow='hidden';gm.querySelector('.gm-x').focus()};
    var gClose=function(){gm.classList.remove('open');document.body.style.overflow='';if(gLast&&gLast.focus)gLast.focus()};
    gearFigs.forEach(function(f,i){
      f.setAttribute('tabindex','0');f.setAttribute('role','button');
      f.addEventListener('click',function(){gOpen(i)});
      f.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();gOpen(i)}});
    });
    gm.querySelector('.gm-x').onclick=gClose;
    gm.querySelector('.gm-pv').onclick=function(){gShow(gi-1)};
    gm.querySelector('.gm-nx').onclick=function(){gShow(gi+1)};
    gm.addEventListener('click',function(e){if(e.target===gm)gClose()});
    document.addEventListener('keydown',function(e){if(!gm.classList.contains('open'))return;if(e.key==='Escape')gClose();if(e.key==='ArrowLeft')gShow(gi-1);if(e.key==='ArrowRight')gShow(gi+1)});
  }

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
