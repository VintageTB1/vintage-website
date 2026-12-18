/* Six fictional concept websites. They are demonstrations of what Vintage Advertising can build, not client projects.
   Each one has its own layout and a few working sample interactions (tabs, filters, a basket, a booking form). */
(function(){
 var modal=document.createElement('div');modal.className='va-demo';modal.id='va-demo';modal.setAttribute('aria-hidden','true');modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-label','Concept project preview');
 modal.innerHTML='<div class="va-demo-shell"><button class="va-demo-close" type="button" aria-label="Close preview">Close</button><div class="va-demo-banner"><span>Concept project: a fictional demonstration created by Vintage Advertising. Not a real client.</span><span class="va-plan" id="va-demo-plan"></span></div><div class="va-demo-site" id="va-demo-site"></div></div>';
 document.body.appendChild(modal);
 var site=document.getElementById('va-demo-site'),close=modal.querySelector('.va-demo-close'),lastFocus=null;

 /* small helpers */
 function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
 function tabs(id,names){return '<div class="vd-tabs" role="tablist" data-tabs="'+id+'">'+names.map(function(n,i){return '<button type="button" role="tab" aria-selected="'+(i===0)+'" data-tab="'+i+'">'+n+'</button>'}).join('')+'</div>'}
 function panels(id,list){return list.map(function(html,i){return '<div class="vd-panel" data-panel="'+id+'" data-i="'+i+'"'+(i?' hidden':'')+'>'+html+'</div>'}).join('')}
 function sec(cls,kicker,title,body){return '<section class="va-demo-section vd-sec '+cls+'"><span class="va-demo-kicker">'+kicker+'</span><h3>'+title+'</h3>'+body+'</section>'}
 function foot(brand,line){return '<footer class="vd-foot"><strong>'+brand+'</strong><span>'+line+'</span><span>A fictional concept by Vintage Advertising</span></footer>'}
 function form(id,fields,btn,done){return '<form class="vd-form" data-form="'+id+'" novalidate>'+fields.map(function(f){return '<label>'+f[0]+(f[1]==='select'?'<select>'+f[2].map(function(o){return '<option>'+o+'</option>'}).join('')+'</select>':'<input type="'+f[1]+'" value="'+(f[2]||'')+'">')+'</label>'}).join('')+'<button class="vd-btn" type="submit">'+btn+'</button><p class="vd-done" hidden>'+done+'</p></form>'}

 var concepts=[
 /* 0 Restaurant */
 {frame:'/concepts/harbour-and-hearth/',brand:'HARBOUR &amp; HEARTH',nav:['Our story','Menu','Find us'],kicker:'A place to slow down',title:'Good food.<br><em>Long evenings.</em>',desc:'A warm, editorial restaurant experience built around seasonal plates, thoughtful details and the pleasure of gathering.',cta:'Reserve a table',accent:'#b56a45',deep:'#472d2b',bg:'#f2e9dd',tile:'#e8d8c6',ink:'#30231e',
  body:function(){
   var menu=[
    [['Charred corn soup','Smoked butter, chilli oil, toasted seeds','8'],['Market salad','Seasonal leaves, soft cheese, honey dressing','9'],['Warm flatbread','Whipped garlic butter, herbs','6']],
    [['Slow-cooked lamb','Rosemary jus, roasted roots, greens','24'],['Line fish of the day','Lemon butter, grilled vegetables','22'],['Wild mushroom risotto','Parmesan, thyme, crisp onions','18']],
    [['Burnt honey tart','Cultured cream, orange zest','8'],['Dark chocolate pot','Sea salt, olive oil','7'],['Poached pear','Vanilla, almond crumb','7']]];
   var rows=menu.map(function(m){return '<ul class="vd-menu">'+m.map(function(d){return '<li><div><strong>'+d[0]+'</strong><span>'+d[1]+'</span></div><b>$'+d[2]+'</b></li>'}).join('')+'</ul>'});
   return sec('','Our story','Cooked slowly, shared generously','<div class="vd-two"><p class="vd-lead">We began with one idea: a table where nobody is hurried. The kitchen follows the market, the room is lit low, and the evening is yours.</p><blockquote class="vd-quote">&ldquo;We cook what is good this week, and we keep the bread warm.&rdquo;<cite>The kitchen team</cite></blockquote></div>')+
    sec('vd-alt','The menu','A short menu that changes often',tabs('menu',['Starters','Mains','Desserts'])+panels('menu',rows)+'<p class="vd-note">Please tell us about any allergies when you book. Sample menu for a concept project.</p>')+
    sec('','Reserve','Book your evening',form('book',[['Date','date','2027-02-12'],['Guests','select',['2 guests','3 guests','4 guests','6 guests','8 guests']],['Time','select',['18:00','18:30','19:00','19:30','20:00']]],'Request a table','Thank you. This is a concept, so no booking was made. In a real site this would confirm by email.'))+
    sec('vd-alt','Find us','Open for dinner, Tuesday to Sunday','<div class="vd-cols"><div><strong>Hours</strong><p>Tue to Thu 17:30 to 22:00<br>Fri to Sun 12:00 to 23:00<br>Monday closed</p></div><div><strong>Address</strong><p>12 Quayside Lane<br>Harbour Point</p></div><div><strong>Private dining</strong><p>A table for up to 14 guests, set for your occasion.</p></div></div>');
  },foot:'HARBOUR &amp; HEARTH'},
 /* 1 Gym */
 {frame:'/concepts/northfield-fitness/',brand:'NORTHFIELD FITNESS',nav:['Timetable','Coaches','Membership'],kicker:'Move with intention',title:'Stronger every<br><em>single day.</em>',desc:'A bold fitness studio concept with clear class discovery, coach profiles and a focused membership journey.',cta:'Explore classes',accent:'#d3ff55',deep:'#243d32',bg:'#101a18',tile:'#1e2d28',ink:'#f2f4eb',
  body:function(){
   var days=[['Mon',[['06:00','Strength Base','Tendai','4 spots'],['12:15','Conditioning 45','Rudo','9 spots'],['18:00','Strength Base','Tendai','2 spots']]],['Tue',[['06:30','Mobility Flow','Anesu','8 spots'],['17:30','Engine Room','Rudo','5 spots'],['19:00','Boxing Fundamentals','Kuda','Full']]],['Wed',[['06:00','Strength Base','Tendai','6 spots'],['12:15','Conditioning 45','Rudo','7 spots'],['18:00','Open Gym','Coach on floor','12 spots']]],['Thu',[['06:30','Mobility Flow','Anesu','10 spots'],['17:30','Engine Room','Rudo','3 spots'],['19:00','Boxing Fundamentals','Kuda','6 spots']]],['Fri',[['06:00','Strength Base','Tendai','5 spots'],['12:15','Conditioning 45','Rudo','8 spots'],['17:00','Friday Finisher','Whole team','10 spots']]]];
   var tt=days.map(function(d){return '<ul class="vd-class">'+d[1].map(function(c){return '<li><time>'+c[0]+'</time><div><strong>'+c[1]+'</strong><span>with '+c[2]+'</span></div><em class="'+(c[3]==='Full'?'is-full':'')+'">'+c[3]+'</em></li>'}).join('')+'</ul>'});
   var coaches=[['Tendai','Strength','Eight years coaching lifters from first rep to first competition.'],['Rudo','Conditioning','Builds sessions that feel hard in the moment and brilliant afterwards.'],['Kuda','Boxing','Technique first, always. No experience needed.']];
   var plans=[['Drop in','$12','per class','Try us without commitment.'],['Monthly','$59','per month','Unlimited classes, cancel any time.'],['Annual','$549','per year','Two months free, plus a guest pass each month.']];
   return '<div class="vd-stats"><div><b>14</b><span>classes a week</span></div><div><b>12</b><span>people per class, at most</span></div><div><b>6am</b><span>first class of the day</span></div></div>'+
    sec('','Timetable','Find your class',tabs('days',days.map(function(d){return d[0]}))+panels('days',tt))+
    sec('vd-alt','Coaches','People who actually coach','<div class="vd-cards">'+coaches.map(function(c){return '<article class="vd-card"><div class="vd-avatar">'+c[0].charAt(0)+'</div><strong>'+c[0]+'</strong><em>'+c[1]+'</em><p>'+c[2]+'</p></article>'}).join('')+'</div>')+
    sec('','Membership','Simple plans, no joining fee','<div class="vd-cards">'+plans.map(function(p,i){return '<article class="vd-card vd-plan'+(i===1?' is-hot':'')+'">'+(i===1?'<span class="vd-flag">Most chosen</span>':'')+'<strong>'+p[0]+'</strong><b class="vd-price">'+p[1]+'<small> '+p[2]+'</small></b><p>'+p[3]+'</p><button class="vd-btn" type="button" data-say="This is a concept, so nothing was purchased.">Choose</button><p class="vd-done" hidden></p></article>'}).join('')+'</div>');
  },foot:'NORTHFIELD'},
 /* 2 Dental */
 {frame:'/concepts/dental-dial/',brand:'DENTAL DIAL',nav:['Treatments','First visit','The team'],kicker:'Care that feels different',title:'A brighter smile<br><em>starts here.</em>',desc:'A calm, modern dental practice website with approachable service information and frictionless appointment booking.',cta:'Book a visit',accent:'#67b7bd',deep:'#183b49',bg:'#edf7f5',tile:'#d9eeeb',ink:'#18333a',
  body:function(){
   var t=[['Check-up and clean','45 min','from $60','A thorough check, a gentle clean and a clear plan, with nothing you did not ask for.'],['Whitening','60 min','from $180','Brighten your smile in one visit, with comfort-first protection for your gums.'],['Fillings and repairs','30 to 60 min','from $90','Natural-looking repairs done carefully, with plenty of time to ask questions.'],['Children and families','30 min','from $45','Friendly first visits that help little ones feel at ease.']];
   var list=t.map(function(x,i){return '<details class="vd-acc"'+(i===0?' open':'')+'><summary><strong>'+x[0]+'</strong><span>'+x[1]+' &middot; '+x[2]+'</span></summary><p>'+x[3]+'</p></details>'}).join('');
   var steps=[['Tell us what you need','Choose a time online, or send a message. We reply the same day.'],['Meet the team','A calm chat first, so you know what will happen before it does.'],['Leave with a plan','A written summary and clear costs before any treatment.']];
   var team=[['Dr Maya Okafor','Principal dentist'],['Dr Samuel Reid','Family dentistry'],['Lina Moyo','Hygienist']];
   return sec('','Treatments','Clear information, honest prices',list)+
    sec('vd-alt','First visit','What to expect','<ol class="vd-steps">'+steps.map(function(s,i){return '<li><b>'+(i+1)+'</b><div><strong>'+s[0]+'</strong><span>'+s[1]+'</span></div></li>'}).join('')+'</ol>')+
    sec('','Appointments','Book a visit',form('book',[['Your name','text',''],['Treatment','select',['Check-up and clean','Whitening','Fillings and repairs','Children and families']],['Preferred day','select',['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday morning']]],'Request an appointment','Thank you. This is a concept, so no appointment was made.'))+
    sec('vd-alt','The team','Meet your dentists','<div class="vd-cards">'+team.map(function(m){return '<article class="vd-card"><div class="vd-avatar">'+m[0].replace('Dr ','').charAt(0)+'</div><strong>'+m[0]+'</strong><em>'+m[1]+'</em></article>'}).join('')+'</div>');
  },foot:'DENTAL DIAL'},
 /* 3 Design studio */
 {frame:'/concepts/kraft-studio/',brand:'KRAFT STUDIO',nav:['Selected work','Approach','Contact'],kicker:'Independent creative studio',title:'Ideas with<br><em>an edge.</em>',desc:'A refined portfolio concept for a design studio, using expressive typography, generous space and a tactile visual language.',cta:'View selected work',accent:'#b6a2df',deep:'#40335c',bg:'#f0edf7',tile:'#e1daf0',ink:'#272039',
  body:function(){
   var work=[['Tidewater Coffee','Identity','#40335c','#b6a2df'],['Fieldnote','Digital','#1f3d3a','#a8d8cf'],['Marrow &amp; Co','Identity','#5a2c3a','#f0b8c4'],['Lumen Health','Digital','#27406b','#a9c6f2'],['Oak Lane Books','Identity','#4a3a24','#e6cf9a'],['Parcel','Digital','#2d2d34','#d9d9e8']];
   var grid='<div class="vd-works">'+work.map(function(w){return '<article class="vd-work" data-kind="'+w[1]+'" style="--a:'+w[2]+';--b:'+w[3]+'"><div class="vd-art"><span>'+w[0].charAt(0)+'</span></div><strong>'+w[0]+'</strong><em>'+w[1]+'</em></article>'}).join('')+'</div>';
   var proc=[['Listen','We start by understanding the people and the problem.'],['Shape','Rough ideas, quickly, so we can find the one worth refining.'],['Make','Careful craft, tested in the real world.'],['Hand over','Everything you need to carry it on without us.']];
   return sec('','Selected work','Recent projects (all fictional)','<div class="vd-filters" data-filter="work"><button type="button" aria-pressed="true" data-f="All">All</button><button type="button" aria-pressed="false" data-f="Identity">Identity</button><button type="button" aria-pressed="false" data-f="Digital">Digital</button></div>'+grid)+
    sec('vd-alt','Approach','How we work','<div class="vd-proc">'+proc.map(function(p,i){return '<div><b>0'+(i+1)+'</b><strong>'+p[0]+'</strong><span>'+p[1]+'</span></div>'}).join('')+'</div>')+
    sec('vd-cta','Contact','Have something in mind?','<p class="vd-lead">Tell us a little about it. We reply within two working days.</p>'+form('msg',[['Your email','email',''],['What are you making?','text','']],'Send message','Thank you. This is a concept, so no message was sent.'));
  },foot:'KRAFT STUDIO'},
 /* 4 Grocer */
 {frame:'/concepts/green-leaf/',brand:'GREEN LEAF',nav:['This week','Our promise','Visit'],kicker:'Good things grow here',title:'Fresh choices.<br><em>Better days.</em>',desc:'A bright grocery brand concept that brings seasonal produce, local sourcing and everyday inspiration to the foreground.',cta:'Explore the market',accent:'#8dbb69',deep:'#294b35',bg:'#f2f4e9',tile:'#e0e9d2',ink:'#263b2b',
  body:function(){
   var fresh=[['Sweet tomatoes','Grown 40 km away','2.20','per kg'],['Baby spinach','Picked this morning','1.80','per bunch'],['Butternut','Hardy and sweet','1.20','per kg'],['Ripe mangoes','At their best','3.00','per 6'],['Green beans','Crisp and tender','2.40','per 500 g'],['Sweet potatoes','Local grower','1.60','per kg']];
   var pantry=[['Stone-ground maize meal','Local mill','2.50','per 2 kg'],['Wildflower honey','Small-batch','5.80','per jar'],['Roasted peanut butter','Just peanuts and salt','3.90','per jar'],['Dried hibiscus','For a cold drink','2.90','per pack']];
   function cards(list){return '<div class="vd-shop">'+list.map(function(p){return '<article class="vd-prod"><div class="vd-swatch"></div><strong>'+p[0]+'</strong><span>'+p[1]+'</span><div class="vd-buy"><b>$'+p[2]+'<small> '+p[3]+'</small></b><button type="button" class="vd-btn small" data-add>Add</button></div></article>'}).join('')+'</div>'}
   return '<div class="vd-basket" aria-live="polite">Basket: <b id="vd-count">0</b> items</div>'+
    sec('','This week','Fresh in the market',tabs('shop',['Fresh produce','Pantry'])+panels('shop',[cards(fresh),cards(pantry)])+'<p class="vd-note">Sample products and prices for a concept project.</p>')+
    sec('vd-alt','Our promise','Three things we stick to','<div class="vd-cols"><div><strong>Local first</strong><p>We buy from growers close to home whenever we can, and we tell you where it came from.</p></div><div><strong>Fair prices</strong><p>Growers are paid fairly and shoppers pay honest prices.</p></div><div><strong>Less waste</strong><p>Wonky produce is sold at a lower price, not thrown away.</p></div></div>')+
    sec('','Visit','Come and see us','<div class="vd-cols"><div><strong>Open daily</strong><p>07:00 to 19:00<br>Sunday 08:00 to 16:00</p></div><div><strong>Collect or deliver</strong><p>Order by noon for same-day collection or delivery.</p></div><div><strong>Find the market</strong><p>3 Orchard Road<br>Free parking</p></div></div>');
  },foot:'GREEN LEAF'},
 /* 5 Boutique stays */
 {frame:'/concepts/stay-easy/',brand:'STAY EASY',nav:['Stays','Experiences','Arrive'],kicker:'Your next escape',title:'Arrive.<br><em>Unwind.</em>',desc:'A boutique hospitality concept designed to make discovering a stay, exploring experiences and booking feel effortless.',cta:'Find your stay',accent:'#d2ad72',deep:'#4b3a2b',bg:'#f3eee5',tile:'#e6dac8',ink:'#30281f',
  body:function(){
   var stays=[['The Garden Room','Sleeps 2','$95','Private terrace, deep bath and a garden view.'],['The Loft','Sleeps 4','$140','Two floors, a small kitchen and room to spread out.'],['The Cottage','Sleeps 6','$210','Your own cottage with a fire pit and a long table.']];
   var xp=[['Sunrise walk','A guided walk to the viewpoint, with coffee.','Daily'],['Cooking evening','Cook a local supper with our chef.','Thu and Sat'],['River picnic','A packed basket and a quiet spot by the water.','On request'],['Stargazing','Lie back, look up and learn a few constellations.','Fri']];
   return sec('vd-search','Search','Find your stay',form('stay',[['Arrive','date','2027-03-05'],['Nights','select',['2 nights','3 nights','4 nights','7 nights']],['Guests','select',['1 to 2 guests','3 to 4 guests','5 to 6 guests']]],'Check availability','Good news: this is a concept, so the rooms are always free. A real site would show live availability.'))+
    sec('','Stays','Three places to stay','<div class="vd-cards">'+stays.map(function(s){return '<article class="vd-card vd-stay"><div class="vd-photo"></div><strong>'+s[0]+'</strong><em>'+s[1]+' &middot; from '+s[2]+' a night</em><p>'+s[3]+'</p></article>'}).join('')+'</div>')+
    sec('vd-alt','Experiences','Beyond the room','<ul class="vd-xp">'+xp.map(function(x){return '<li><div><strong>'+x[0]+'</strong><span>'+x[1]+'</span></div><em>'+x[2]+'</em></li>'}).join('')+'</ul>')+
    sec('','Arrive','An easy arrival','<ol class="vd-steps">'+[['Before you come','We send directions, parking details and a checklist.'],['When you arrive','Check in from 14:00. Someone will meet you with a welcome drink.'],['When you leave','Check out by 11:00, with a late option if the room is free.']].map(function(s,i){return '<li><b>'+(i+1)+'</b><div><strong>'+s[0]+'</strong><span>'+s[1]+'</span></div></li>'}).join('')+'</ol>');
  },foot:'STAY EASY'}
 ];

 var base=(document.currentScript&&document.currentScript.src||'/assets/js/concepts.js').replace(/js\/concepts\.js.*$/,'concepts/');
 var heroPhotos=[0,1,2,3,4,5].map(function(i){return base+'hero-'+i+'.jpg'});
 var plans=[['Starter','$1,500'],['Growth','$3,000'],['Starter','$1,500'],['Starter','$1,500'],['Premium','$5,500'],['Growth','$3,000']];

 function openConcept(i){var c=concepts[i];if(!c)return;lastFocus=document.activeElement;
  site.style.setProperty('--demo-hero-image','url("'+heroPhotos[i]+'")');
  site.style.setProperty('--demo-accent',c.accent);site.style.setProperty('--demo-deep',c.deep);site.style.setProperty('--demo-tile',c.tile);site.style.color=c.ink;site.style.background=c.bg;
  site.setAttribute('data-cidx',String(i));var pl=document.getElementById('va-demo-plan');if(pl)pl.innerHTML='Shows what the '+plans[i][0]+' website package ('+plans[i][1]+' one-time) can build. <a href="'+base.replace('assets/concepts/','pricing/')+'">See the packages</a>';
  if(c.frame){site.innerHTML='<iframe class="va-demo-frame" src="'+c.frame+'" title="'+esc(c.brand)+' concept website preview"></iframe>';modal.classList.add('is-open');modal.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';modal.scrollTop=0;close.focus();return}
  site.innerHTML='<nav class="va-demo-nav" id="va-demo-top"><div class="va-demo-brand">'+c.brand+'</div><div class="va-demo-navlinks">'+c.nav.map(function(n){return '<a href="#va-demo-details">'+n+'</a>'}).join('')+'<a class="va-demo-cta" href="#va-demo-details">'+c.cta+'</a></div></nav>'+
   '<header class="va-demo-hero"><span class="va-demo-kicker">'+c.kicker+'</span><h2>'+c.title+'</h2><p>'+c.desc+'</p><a class="va-demo-cta vd-herobtn" href="#va-demo-details">'+c.cta+' &rarr;</a></header>'+
   '<div id="va-demo-details">'+c.body()+'</div>'+foot(c.foot,'Concept website');
  modal.classList.add('is-open');modal.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';modal.scrollTop=0;close.focus();
 }
 function closeConcept(){modal.classList.remove('is-open');modal.setAttribute('aria-hidden','true');document.body.style.overflow='';if(lastFocus&&lastFocus.focus)lastFocus.focus()}

 site.addEventListener('click',function(e){
  var t=e.target;if(!t.closest)return;
  var a=t.closest('a[href^="#va-demo"]');if(a){e.preventDefault();var el=document.getElementById(a.getAttribute('href').slice(1));if(el&&el.scrollIntoView)el.scrollIntoView({behavior:'smooth',block:'start'});return}
  var tab=t.closest('[data-tab]');if(tab){var bar=tab.parentNode,id=bar.getAttribute('data-tabs'),n=tab.getAttribute('data-tab');
   Array.prototype.forEach.call(bar.children,function(b){b.setAttribute('aria-selected',String(b===tab))});
   Array.prototype.forEach.call(site.querySelectorAll('[data-panel="'+id+'"]'),function(p){p.hidden=p.getAttribute('data-i')!==n});return}
  var f=t.closest('[data-f]');if(f){var kind=f.getAttribute('data-f');
   Array.prototype.forEach.call(f.parentNode.children,function(b){b.setAttribute('aria-pressed',String(b===f))});
   Array.prototype.forEach.call(site.querySelectorAll('.vd-work'),function(w){w.hidden=kind!=='All'&&w.getAttribute('data-kind')!==kind});return}
  var add=t.closest('[data-add]');if(add){var cnt=document.getElementById('vd-count');cnt.textContent=String(Number(cnt.textContent)+1);add.textContent='Added';setTimeout(function(){add.textContent='Add'},900);return}
  var say=t.closest('[data-say]');if(say){var d=say.parentNode.querySelector('.vd-done');d.textContent=say.getAttribute('data-say');d.hidden=false;return}
 });
 site.addEventListener('submit',function(e){var f=e.target.closest&&e.target.closest('.vd-form');if(!f)return;e.preventDefault();var d=f.querySelector('.vd-done');d.hidden=false});
 close.addEventListener('click',closeConcept);
 modal.addEventListener('click',function(e){if(e.target===modal)closeConcept()});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&modal.classList.contains('is-open'))closeConcept()});
 document.querySelectorAll('[data-concept]').forEach(function(b){b.addEventListener('click',function(){openConcept(Number(b.getAttribute('data-concept')))})});
})();
