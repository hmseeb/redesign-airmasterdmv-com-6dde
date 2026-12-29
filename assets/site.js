(function(){
  var d=document,root=d.documentElement,dial=d.querySelector('.dial');
  d.addEventListener('click',function(e){d.querySelectorAll('.nav details[open],.mnav[open]').forEach(function(x){if(!x.contains(e.target)||e.target.closest('.sheet a'))x.open=false;});});
  d.addEventListener('keydown',function(e){if(e.key==='Escape')d.querySelectorAll('.nav details[open],.mnav[open]').forEach(function(x){x.open=false;x.querySelector('summary').focus();});});

  // The thermostat: 60 to 80 degrees. Below 70 the room cools into July, above 70 it warms into January.
  if(dial){
    var room=d.querySelector('.room'),inp=dial.querySelector('input'),ticks=dial.querySelectorAll('.ticks line'),num=dial.querySelector('.read b'),mode=dial.querySelector('.read span'),btns=d.querySelectorAll('.flip button'),raf=0,touched=false,cur=74;
    ticks.forEach(function(l,i){l.style.setProperty('--tc',i===20?'#10263a':i<20?'#0b5fa5':'#ee8208');});
    function paint(v){
      cur=v;var r=Math.round(v),cool=r<70;
      room.style.setProperty('--v',v);room.style.setProperty('--t',Math.max(0,Math.min(1,(v-66)/8)));room.classList.toggle('is-cool',cool);
      ticks.forEach(function(l,i){var t=60+i/2;l.classList.toggle('on',cool?t>=v&&t<=70:t<=v&&t>=70);});
      num.textContent=r+'°';mode.textContent=r===70?'Holding':cool?'Cooling':'Heating';
      inp.value=r;inp.setAttribute('aria-valuetext',r+' degrees, '+mode.textContent.toLowerCase());
      btns.forEach(function(b){b.setAttribute('aria-pressed',String((+b.dataset.v<70)===cool&&r!==70));});
    }
    function go(to,ms,then){
      cancelAnimationFrame(raf);if(matchMedia('(prefers-reduced-motion:reduce)').matches){paint(to);return;}
      var from=cur,t0=performance.now();
      raf=requestAnimationFrame(function f(n){var k=Math.min(1,(n-t0)/ms),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;paint(from+(to-from)*e);if(k<1)raf=requestAnimationFrame(f);else if(then)then();});
    }
    function at(e){var b=dial.getBoundingClientRect(),a=Math.atan2(e.clientX-b.left-b.width/2,-(e.clientY-b.top-b.height/2))*180/Math.PI;return 70+Math.max(-135,Math.min(135,a))/13.5;}
    function warm(){d.querySelectorAll('.scene img[loading]').forEach(function(i){i.loading='eager';});}
    var drag=false,knob=dial.querySelector('.knob');
    dial.addEventListener('pointerdown',function(e){touched=true;warm();if(e.pointerType!=='mouse'&&!e.target.closest('.knob'))return;drag=true;cancelAnimationFrame(raf);dial.setPointerCapture(e.pointerId);if(!e.target.closest('.knob'))go(at(e),220);e.preventDefault();});
    dial.addEventListener('pointermove',function(e){if(!drag)return;var v=at(e);if(Math.abs(v-cur)<12){cancelAnimationFrame(raf);paint(v);}});
    ['pointerup','pointercancel'].forEach(function(n){dial.addEventListener(n,function(){if(drag){drag=false;if(Math.abs(cur-Math.round(cur))>.01)go(Math.round(cur),120);}});});
    dial.addEventListener('click',function(e){if(e.target.closest('.knob')||e.detail===0||matchMedia('(hover:hover)').matches)return;go(Math.round(at(e)),350);});
    inp.addEventListener('input',function(){touched=true;warm();go(+inp.value,160);});
    btns.forEach(function(b){b.addEventListener('click',function(){touched=true;warm();go(+b.dataset.v,900);});});
    var start=root.classList.contains('july')?66:74;paint(start);
    // Once the page is quiet, the dial dips and returns by itself so people see that it turns.
    addEventListener('load',function(){setTimeout(function(){warm();setTimeout(function(){if(!touched&&scrollY<200)go(70+(start>70?-1.5:1.5),900,function(){if(!touched)go(start,1000);});},1400);},1200);});
  }

  var qs=new URLSearchParams(location.search),offers={'maintenance-79':'$79 HVAC maintenance checkup','repair-30':'$30 off any HVAC repair','system-350':'$350 off a complete A/C heating system installed','community-15':'15% off repairs: government, military, senior, student'};
  d.querySelectorAll('form.form').forEach(function(f){
    var t=f.querySelector('textarea'),o=offers[qs.get('offer')],p=qs.get('plan');
    if(!t.value){if(o)t.value='Offer: '+o+'. ';else if(p&&/^[\w ]{3,30}$/.test(p))t.value='Plan: '+p+'. ';}
    f.addEventListener('submit',function(e){
      e.preventDefault();
      var b=f.querySelector('.send'),st=f.querySelector('.status'),fd=new FormData(f);
      fd.set('_page',location.href);b.disabled=true;st.hidden=false;st.textContent='Sending…';
      function say(m){st.textContent=m;b.disabled=false;}
      var unsure='We could not confirm that your request was sent. It may have been saved. To be sure, call (202) 609-9803 or email info@airmasterdmv.com.';
      fetch(f.action,{method:'POST',body:fd,headers:{Accept:'application/json'}}).then(function(r){
        return r.json().then(function(j){say(r.ok&&j&&j.ok===true?'Thanks, your message was sent. If it cannot wait, call (202) 609-9803, 24/7.':'Your request did not send. What you typed is still here. Try again, or call (202) 609-9803.');},function(){say(unsure);});
      },function(){say(unsure);});
    });
  });
})();
