(function(){
const data={
'kraft-studio':{brand:'KRAFT STUDIO',eyebrow:'Independent creative studio',title:'Ideas with an edge.',lead:'We build identities, digital experiences and visual systems for people moving culture forward.',primary:'Explore selected work',work:[['Tidewater Coffee','Identity','TIDE',' #4d3d62','#d8c8f3'],['Fieldnote','Digital','FIELD','#214c43','#b7d7c9'],['Marrow & Co','Identity','M&','#602f3e','#efb9c5'],['Lumen Health','Digital','LUMEN','#29436d','#b6c9eb'],['Oak Lane Books','Identity','OAK','#54432b','#e4d09f'],['Parcel','Digital','PCL','#34323a','#d9d6e4']],steps:[['01','Listen','Understand the people, the context and the problem worth solving.'],['02','Shape','Explore directions quickly, then give the strongest idea room to grow.'],['03','Make','Craft every detail and test it in the real world.']],contact:'Have a good one in mind?',intro:'A small, focused team. A thoughtful process. Work that earns its place.'},
'green-leaf':{brand:'GREEN LEAF',eyebrow:'The neighbourhood market',title:'Fresh choices. Better days.',lead:'Seasonal produce, honest prices and good things from growers close to home.',primary:'Shop this week',products:[['Sweet tomatoes','Grown nearby','$2.20','Tomatoes','#df6e4d','#8c3c32'],['Baby spinach','Picked this morning','$1.80','Spinach','#91b86b','#315a39'],['Butternut','Hardy and sweet','$1.20','Butternut','#e5a74d','#9a5c28'],['Ripe mangoes','At their best','$3.00','Mango','#f1bb42','#d56a29'],['Green beans','Crisp and tender','$2.40','Beans','#81a85e','#2f653c'],['Sweet potatoes','From a local grower','$1.60','Sweet potato','#bb8055','#75452f']],promise:[['Local first','We work with growers close to home and tell you where your food comes from.'],['Fair prices','Good food should be good value. We keep prices clear and growers paid fairly.'],['Less waste','Seasonal boxes and imperfect produce help good food find a good home.']]},
'stay-easy':{brand:'STAY EASY',eyebrow:'A slower kind of getaway',title:'Arrive. Unwind.',lead:'Thoughtful places to stay, small local experiences and space to make the time your own.',primary:'Explore the stays',rooms:[['The Garden Room','Sleeps 2','From $95 / night','A quiet room with a private terrace, deep bath and garden views.'],['The Loft','Sleeps 4','From $140 / night','Two considered floors, a small kitchen and room to settle in.'],['The Cottage','Sleeps 6','From $210 / night','Your own cottage with a fire pit and a long table for slow evenings.']],experiences:[['Sunrise walk','A guided walk to the viewpoint, with coffee.'],['Cooking evening','Make a seasonal supper with our local chef.'],['River picnic','A packed basket and a quiet spot by the water.']]}
};
const site=document.body.dataset.site,c=data[site];if(!c)return;
const el=document.getElementById('app');
const scene=site==='kraft-studio'?'<div class="scene" data-scene><canvas class="webgl-scene" aria-hidden="true"></canvas><div class="scene-object"><div class="cube"><span>FORM</span><span>FEEL</span><span>IDEA</span><span>CRAFT</span><span>STORY</span><span>MAKE</span></div><div class="orbit-card">KRAFT / 001<small>Identity in motion</small></div></div></div>':site==='green-leaf'?'<div class="scene" data-scene><canvas class="webgl-scene" aria-hidden="true"></canvas><div class="scene-object" style="width:320px;height:320px;transform-style:preserve-3d"><div class="product-visual" style="--fruit-a:#e5b94e;--fruit-b:#6c9a55;position:absolute;inset:25px;border-radius:50%;transform:rotateY(-24deg) rotateX(12deg);box-shadow:0 35px 80px #355c3033"><span style="font:800 25px Manrope;letter-spacing:.15em;color:#fff;z-index:2;text-shadow:0 2px 12px #18351b66">FRESH</span></div><div class="orbit-card" style="right:-5px;top:25px">GROWN CLOSE<small>Picked with care</small></div></div></div>':'<div class="scene" data-scene><canvas class="webgl-scene" aria-hidden="true"></canvas><div class="scene-object" style="width:360px;height:360px"><div class="villa"><div class="villa-wall"></div><div class="villa-side"></div><div class="villa-roof"></div><div class="villa-door"></div><div class="villa-window"></div></div><div class="pool"></div><div class="orbit-card">STAY AWHILE<small>Somewhere to slow down</small></div></div></div>';
const header='<div class="concept-note">A fictional website concept by <strong>Vintage Advertising</strong> · Demonstration only</div><div class="wrap"><header class="topbar"><a class="brand" href="#top">'+c.brand+'</a><nav class="nav">'+(site==='kraft-studio'?'<a href="#work">Work</a><a href="#approach">Approach</a><a class="nav-cta" href="#contact">Start a project</a>':site==='green-leaf'?'<a href="#market">Market</a><a href="#promise">Our promise</a><a class="nav-cta" href="#market">Shop this week</a>':'<a href="#stays">Stays</a><a href="#experiences">Experiences</a><a class="nav-cta" href="#book">Plan a stay</a>')+'</nav></header><main id="top"><section class="hero"><div><span class="eyebrow">'+c.eyebrow+'</span><h1>'+c.title.replace(' with an edge.',' with an<br><em>edge.</em>').replace(' Better days.','<br><em>Better days.</em>').replace('Unwind.','<br><em>Unwind.</em>')+'</h1><p class="hero-copy">'+c.lead+'</p><div class="hero-actions"><a class="button" href="'+(site==='kraft-studio'?'#work':site==='green-leaf'?'#market':'#stays')+'">'+c.primary+'</a><a class="text-link" href="#'+(site==='kraft-studio'?'contact':site==='green-leaf'?'promise':'experiences')+'">Discover more ↗</a></div></div>'+scene+'</section>';
let body='';
if(site==='kraft-studio'){
body+='<section class="section" id="work"><div class="section-head"><div><span class="eyebrow">Selected work</span><h2>Made to mean something.</h2></div><p>A selection of fictional projects showing how a clear idea can become a distinctive world.</p></div><div class="filters" role="group" aria-label="Filter projects"><button class="filter" data-filter="all" aria-pressed="true">All work</button><button class="filter" data-filter="Identity" aria-pressed="false">Identity</button><button class="filter" data-filter="Digital" aria-pressed="false">Digital</button></div><div class="work-grid">'+c.work.map(w=>'<article class="work-card" data-kind="'+w[1]+'"><div class="work-art" style="--art-bg:'+w[3]+';--art-ink:'+w[4]+'"><span class="work-mark">'+w[2]+'</span></div><div class="card-meta"><strong>'+w[0]+'</strong><span>'+w[1]+'</span></div></article>').join('')+'</div></section><section class="section" id="approach"><div class="section-head"><div><span class="eyebrow">The approach</span><h2>Thoughtful by design.</h2></div><p>Good work is a collaboration. The process is open, focused and built around the right question.</p></div><div class="process-grid">'+c.steps.map(s=>'<article class="process"><span class="number">'+s[0]+'</span><h3>'+s[1]+'</h3><p>'+s[2]+'</p></article>').join('')+'</div></section><section class="section" id="contact"><div class="contact-panel"><div><span class="eyebrow">Start a conversation</span><h2>'+c.contact+'</h2><p>'+c.intro+'</p></div><form class="form"><label>Your email<input type="email" required placeholder="you@example.com"></label><label>What are you making?<textarea required placeholder="A few details about your project"></textarea></label><button class="button" type="submit">Send an enquiry</button><p class="success" hidden>This is a demonstration. No message was sent.</p></form></div></section>';
}else if(site==='green-leaf'){
body+='<section class="section" id="market"><div class="section-head"><div><span class="eyebrow">This week at the market</span><h2>Good things, in season.</h2></div><div class="basket" aria-live="polite">Basket · <b id="count">0</b> items</div></div><div class="product-grid">'+c.products.map((p,i)=>'<article class="product-card"><div class="product-visual" style="--fruit-a:'+p[4]+';--fruit-b:'+p[5]+'"></div><div class="product-info"><strong>'+p[0]+'</strong><p>'+p[1]+'</p><div class="buy-row"><span class="price">'+p[2]+'</span><button class="add" type="button">Add to basket</button></div></div></article>').join('')+'</div></section><section class="section" id="promise"><div class="section-head"><div><span class="eyebrow">Our promise</span><h2>Good food. Good neighbours.</h2></div><p>We believe a better market starts with small choices made well, every day.</p></div><div class="promise-grid">'+c.promise.map((p,i)=>'<article class="promise"><span class="number">0'+(i+1)+'</span><h3>'+p[0]+'</h3><p>'+p[1]+'</p></article>').join('')+'</div></section><section class="section"><div class="contact-panel"><div><span class="eyebrow">Visit the market</span><h2>See you soon.</h2><p>Open daily · 07:00–19:00<br>3 Orchard Road · Free parking</p></div><div><h3>Collect or deliver</h3><p>Order by noon for same-day collection or delivery. This is a fictional concept, so no orders are processed.</p><a class="button" href="#market">Back to the market</a></div></div></section>';
}else{
body+='<section class="section" id="stays"><div class="section-head"><div><span class="eyebrow">Find your place</span><h2>Room to be elsewhere.</h2></div><p>Three considered spaces, each with its own character and a little more room to breathe.</p></div><div class="room-grid">'+c.rooms.map((r,i)=>'<article class="room-card"><div class="room-visual"><div class="villa" style="transform:translate(-50%,-50%) rotateY('+(i*10-22)+'deg) rotateX(5deg) scale('+(1+i*.08)+')"><div class="villa-wall"></div><div class="villa-side"></div><div class="villa-roof"></div><div class="villa-door"></div><div class="villa-window"></div></div><div class="pool"></div></div><div class="room-info"><strong>'+r[0]+'</strong><p>'+r[1]+' · '+r[2]+'</p><p>'+r[3]+'</p></div></article>').join('')+'</div></section><section class="section" id="experiences"><div class="section-head"><div><span class="eyebrow">A little more</span><h2>Make a day of it.</h2></div><p>Small experiences, shared with local people and made to fit your pace.</p></div><div class="experience-grid">'+c.experiences.map((x,i)=>'<article class="experience"><span class="number">0'+(i+1)+'</span><h3>'+x[0]+'</h3><p>'+x[1]+'</p></article>').join('')+'</div></section><section class="section" id="book"><div class="contact-panel"><div><span class="eyebrow">Plan a stay</span><h2>Start with a date.</h2><p>Tell us when you would like to arrive. This demo does not check live availability or create a reservation.</p></div><form class="form"><label>Arrival date<input type="date" required></label><label>Guests<select><option>1–2 guests</option><option>3–4 guests</option><option>5–6 guests</option></select></label><label>Email address<input type="email" required placeholder="you@example.com"></label><button class="button" type="submit">Check availability</button><p class="success" hidden>This is a demonstration. No reservation was made.</p></form></div></section>';
}
el.innerHTML=header+body+'</main><footer class="footer"><span>'+c.brand+'</span><span>Fictional concept · Vintage Advertising</span><a href="#top">Back to top ↑</a></footer></div>';
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));document.querySelectorAll('.work-card').forEach(x=>x.hidden=b.dataset.filter!=='all'&&x.dataset.kind!==b.dataset.filter)}));
document.querySelectorAll('.add').forEach(b=>b.addEventListener('click',()=>{const n=document.getElementById('count');n.textContent=String(Number(n.textContent)+1);b.textContent='Added';b.disabled=true}));
document.querySelectorAll('form').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();f.querySelector('.success').hidden=false}));
const sceneEl=document.querySelector('[data-scene] .scene-object');if(sceneEl&&!matchMedia('(prefers-reduced-motion: reduce)').matches){document.querySelector('[data-scene]').addEventListener('pointermove',e=>{const r=e.currentTarget.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;sceneEl.style.transform='rotateY('+(x*13)+'deg) rotateX('+(-y*10)+'deg)'});document.querySelector('[data-scene]').addEventListener('pointerleave',()=>sceneEl.style.transform='')}

function initWebGLScene(canvas,kind){
 if(!canvas)return;
 var gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power'});
 if(!gl)return;
 var vs='attribute vec3 aPosition;attribute vec3 aColor;uniform float uTime;uniform float uAspect;varying vec3 vColor;void main(){vec3 p=aPosition;float ry=uTime*0.24;float rx=0.18+sin(uTime*0.31)*0.07;float cx=cos(ry),sx=sin(ry);p=vec3(cx*p.x-sx*p.z,p.y,sx*p.x+cx*p.z);float cy=cos(rx),sy=sin(rx);p=vec3(p.x,cy*p.y-sy*p.z,sy*p.y+cy*p.z);float depth=p.z+4.2;float scale=2.15/depth;gl_Position=vec4(p.x*scale/uAspect,p.y*scale,(depth-3.0)/5.0,1.0);vColor=aColor*(0.86+0.14*max(0.0,p.y+0.35));}';
 var fs='precision mediump float;varying vec3 vColor;void main(){gl_FragColor=vec4(vColor,0.92);}';
 function shader(type,src){var s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){gl.deleteShader(s);return null;}return s;}
 var v=shader(gl.VERTEX_SHADER,vs),f=shader(gl.FRAGMENT_SHADER,fs);if(!v||!f)return;
 var program=gl.createProgram();gl.attachShader(program,v);gl.attachShader(program,f);gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
 var verts=[];
 function tri(a,b,c,col){[a,b,c].forEach(function(p){verts.push(p[0],p[1],p[2],col[0],col[1],col[2]);});}
 function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col);}
 function box(cx,cy,cz,sx,sy,sz,colors){
  var x=sx/2,y=sy/2,z=sz/2;
  quad([cx-x,cy-y,cz+z],[cx+x,cy-y,cz+z],[cx+x,cy+y,cz+z],[cx-x,cy+y,cz+z],colors[0]);
  quad([cx+x,cy-y,cz-z],[cx-x,cy-y,cz-z],[cx-x,cy+y,cz-z],[cx+x,cy+y,cz-z],colors[1]);
  quad([cx+x,cy-y,cz+z],[cx+x,cy-y,cz-z],[cx+x,cy+y,cz-z],[cx+x,cy+y,cz+z],colors[2]);
  quad([cx-x,cy-y,cz-z],[cx-x,cy-y,cz+z],[cx-x,cy+y,cz+z],[cx-x,cy+y,cz-z],colors[3]);
  quad([cx-x,cy+y,cz+z],[cx+x,cy+y,cz+z],[cx+x,cy+y,cz-z],[cx-x,cy+y,cz-z],colors[4]);
  quad([cx-x,cy-y,cz-z],[cx+x,cy-y,cz-z],[cx+x,cy-y,cz+z],[cx-x,cy-y,cz+z],colors[5]);
 }
 if(kind==='kraft-studio'){
  box(0,0,0,1.45,1.45,1.45,[[.42,.34,.57],[.23,.19,.31],[.68,.59,.82],[.48,.39,.63],[.77,.70,.88],[.34,.27,.45]]);
  box(0,-1.05,0,2.4,.08,1.9,[[.55,.48,.66],[.38,.32,.48],[.6,.52,.7],[.4,.34,.5],[.7,.62,.78],[.3,.25,.4]]);
 }else if(kind==='green-leaf'){
  var lat=18,lon=28;
  for(var i=0;i<lat;i++)for(var j=0;j<lon;j++){
   function point(a,b){var t=Math.PI*a/lat,ph=2*Math.PI*b/lon;return [.88*Math.sin(t)*Math.cos(ph),.88*Math.cos(t),.88*Math.sin(t)*Math.sin(ph)];}
   var a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),d=point(i,j+1);
   var g=.38+.25*(1-i/lat),col=[.2+g*.22,.34+g,.16+g*.18];
   quad(a,b,c,d,col);
  }
  tri([-.05,.88,0],[-.62,1.25,.08],[.42,1.2,-.04],[.25,.52,.2]);
  tri([-.05,.88,0],[.42,1.2,-.04],[.18,1.34,.02],[.38,.66,.28]);
 }else{
  box(0,-.12,0,1.8,1.05,1.35,[[.79,.69,.55],[.57,.46,.34],[.86,.77,.64],[.66,.55,.42],[.91,.84,.73],[.54,.43,.32]]);
  quad([-1.02,.42,.78],[1.02,.42,.78],[0,1.12,.78],[0,1.12,.78],[.39,.29,.22]);
  quad([1.02,.42,-.78],[-1.02,.42,-.78],[0,1.12,-.78],[0,1.12,-.78],[.34,.25,.2]);
  quad([-1.02,.42,.78],[0,1.12,.78],[0,1.12,-.78],[-1.02,.42,-.78],[.47,.35,.27]);
  quad([1.02,.42,-.78],[0,1.12,-.78],[0,1.12,.78],[1.02,.42,.78],[.55,.41,.3]);
  quad([-1.5,-.72,1.1],[1.5,-.72,1.1],[1.5,-.72,-1.1],[-1.5,-.72,-1.1],[.36,.59,.58]);
 }
 var buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);
 gl.useProgram(program);var stride=24,pa=gl.getAttribLocation(program,'aPosition'),ca=gl.getAttribLocation(program,'aColor');
 gl.enableVertexAttribArray(pa);gl.vertexAttribPointer(pa,3,gl.FLOAT,false,stride,0);
 gl.enableVertexAttribArray(ca);gl.vertexAttribPointer(ca,3,gl.FLOAT,false,stride,12);
 var timeLoc=gl.getUniformLocation(program,'uTime'),aspectLoc=gl.getUniformLocation(program,'uAspect');
 gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 var reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches,raf=0;
 function draw(now){
  var w=canvas.clientWidth||320,h=canvas.clientHeight||320,dpr=Math.min(window.devicePixelRatio||1,1.4);
  var pw=Math.max(1,Math.round(w*dpr)),ph=Math.max(1,Math.round(h*dpr));
  if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph;}
  gl.viewport(0,0,pw,ph);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform1f(timeLoc,reduced?0:now*.00035);gl.uniform1f(aspectLoc,pw/ph);gl.drawArrays(gl.TRIANGLES,0,verts.length/6);
  if(!reduced)raf=requestAnimationFrame(draw);
 }
 draw(0);
 if(!reduced)raf=requestAnimationFrame(draw);
 canvas.addEventListener('webglcontextlost',function(e){e.preventDefault();if(raf)cancelAnimationFrame(raf);},{once:true});
}

initWebGLScene(document.querySelector('.webgl-scene'),site);
})();