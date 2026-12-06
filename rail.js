(function(){var r=document.getElementById('rail'),p=document.getElementById('prev'),n=document.getElementById('next');if(!r)return;
function by(d){r.scrollBy({left:d*Math.min(r.clientWidth*0.8,540),behavior:'smooth'});}
if(p)p.addEventListener('click',function(){by(-1)});if(n)n.addEventListener('click',function(){by(1)});})();
