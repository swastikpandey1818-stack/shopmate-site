(function(){
var d=document.documentElement,t='oldmoney';
try{var s=localStorage.getItem('sm_theme');if(s==='classic'||s==='oldmoney')t=s;}catch(e){}
function apply(n){
 var a=document.getElementById('thm-om'),b=document.getElementById('thm-cl');
 if(a)a.media=n==='classic'?'not all':'all';
 if(b)b.media=n==='classic'?'all':'not all';
 d.setAttribute('data-theme',n);
 var cs=document.querySelector('meta[name="color-scheme"]');if(cs)cs.setAttribute('content',n==='classic'?'dark':'light');
 var m=document.querySelector('meta[name="theme-color"]');
 if(m)m.setAttribute('content',n==='classic'?'#04140c':'#f3ecda');
}
apply(t);
document.addEventListener('DOMContentLoaded',function(){apply(d.getAttribute('data-theme')||t);});
window.smTheme={
 get:function(){return d.getAttribute('data-theme')||'oldmoney';},
 set:function(n){try{localStorage.setItem('sm_theme',n);}catch(e){}apply(n);}
};
})();
