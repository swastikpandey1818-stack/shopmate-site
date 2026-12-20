(function(){
var N=120, DUR=12;
var wide=window.innerWidth>window.innerHeight;
var classic=document.documentElement.getAttribute('data-theme')==='classic';
var fd=classic?'/frames7/':'/frames10/';
var dir=wide?fd+'w/':fd+'p/';
var conn=navigator.connection||{};
var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var slow=conn.saveData||/(^|-)(2g|3g)$/.test(conn.effectiveType||'');
var story=document.getElementById('story');if(!story)return;
var pin=document.getElementById('pin'),cv=document.getElementById('cv'),ctx=cv.getContext('2d');
var caps=[].slice.call(document.querySelectorAll('.cap')),bar=document.getElementById('bar'),hint=document.getElementById('hint'),intro=document.getElementById('intro');
if(calm||slow){document.body.classList.add('static');document.getElementById('still').src=(wide?'/img/still-w':'/img/still-p')+(classic?'.jpg?v=7':'-om.jpg?v=10');return;}
var imgs=new Array(N),ok=new Array(N),W=0,H=0,dpr=Math.min(window.devicePixelRatio||1,2);
var last=-1,cur=0,target=0;
function size(){var vh=window.innerHeight||pin.clientHeight;W=Math.min(pin.clientWidth,window.innerWidth||pin.clientWidth);H=Math.min(pin.clientHeight||vh,Math.ceil(vh*1.3));cv.width=W*dpr;cv.height=H*dpr;last=-1;ctx.imageSmoothingQuality='high';}
function name(i){return dir+'f'+('00'+(i+1)).slice(-3)+'.webp';}
function load(i,cb){if(imgs[i])return;var im=new Image();im.onload=function(){ok[i]=1;if(cb)cb();};im.src=name(i);imgs[i]=im;}
function draw(i){
 var k=i;while(k>=0&&!ok[k])k--; if(k<0){k=i;while(k<N&&!ok[k])k++; if(k>=N)return;}
 if(k===last)return;last=k;var im=imgs[k],iw=im.naturalWidth,ih=im.naturalHeight;
 var s=Math.max(cv.width/iw,cv.height/ih),dw=iw*s,dh=ih*s;ctx.drawImage(im,(cv.width-dw)/2,(cv.height-dh)/2,dw,dh);
}
var wins=caps.map(function(c){var a=c.getAttribute('data-t').split(',');return [parseFloat(a[0]),parseFloat(a[1])];});
function sm(x){x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);}
function update(t){
 caps.forEach(function(c,i){var w=wins[i],f=0.4,o=sm((t-w[0])/f)*(1-sm((t-(w[1]-f))/f));c.style.opacity=o.toFixed(3);c.style.transform='translateY('+((1-o)*14).toFixed(1)+'px)';c.style.visibility=o<0.01?'hidden':'visible';});
}
function prog(){var r=story.getBoundingClientRect(),tot=story.offsetHeight-pin.clientHeight;return Math.max(0,Math.min(1,-r.top/tot));}
function tick(){
 target=prog()*(N-1);cur+=(target-cur)*0.16;if(Math.abs(target-cur)<0.01)cur=target;
 var i=Math.round(cur);draw(i);var p=cur/(N-1);update(p*DUR);
 bar.style.width=(prog()*100)+'%';var top0=prog()<0.01;hint.style.opacity=top0?1:0;if(intro){intro.style.opacity=top0?1:0;intro.style.visibility=top0?'visible':'hidden';}
 requestAnimationFrame(tick);
}
size();window.addEventListener('resize',function(){var w=window.innerWidth>window.innerHeight;if(w!==wide){location.reload();return;}size();});
for(var i=0;i<12;i++)load(i,i==0?function(){draw(0)}:null);
var q=12;function more(){if(q>=N)return;load(q++);setTimeout(more,q<40?20:35);}
setTimeout(more,200);
requestAnimationFrame(tick);
})();
