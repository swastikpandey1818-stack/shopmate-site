(function(){
var mm=document.querySelector('.mm');
if(mm){mm.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('nav a'))mm.removeAttribute('open');});
document.addEventListener('click',function(e){if(mm.hasAttribute('open')&&!mm.contains(e.target))mm.removeAttribute('open');});
document.addEventListener('keydown',function(e){if(e.key==='Escape')mm.removeAttribute('open');});}
var w=document.getElementById('waf');
if(w&&document.body.classList.contains('home')){var t=document.getElementById('what');
function chk(){if(t&&t.getBoundingClientRect().top<window.innerHeight)w.classList.add('show');else w.classList.remove('show');}
window.addEventListener('scroll',chk,{passive:true});chk();}
})();
