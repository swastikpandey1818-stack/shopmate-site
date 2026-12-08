(function(){
var mm=document.querySelector('.mm');
if(mm){mm.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('nav a'))mm.removeAttribute('open');});
document.addEventListener('click',function(e){if(mm.hasAttribute('open')&&!mm.contains(e.target))mm.removeAttribute('open');});
document.addEventListener('keydown',function(e){if(e.key==='Escape')mm.removeAttribute('open');});}

var hd=document.querySelector('header.top');
if(hd&&window.smTheme){
 var b=document.createElement('button');b.type='button';b.className='tm';
 b.innerHTML='<span class="tm-i" aria-hidden="true"></span><span class="tm-t"></span>';
 function lab(){var c=window.smTheme.get()==='classic';
  b.querySelector('.tm-t').textContent=c?'Old Money look':'Original look';
  b.setAttribute('aria-label',c?'Switch to the Old Money look':'Switch to the Original look');b.title=b.getAttribute('aria-label');}
 lab();
 b.addEventListener('click',function(){
  window.smTheme.set(window.smTheme.get()==='classic'?'oldmoney':'classic');lab();
  if(document.body.classList.contains('home'))location.reload();});
 var cta=hd.querySelector('.btn.sm');if(cta&&cta.nextSibling)hd.insertBefore(b,cta.nextSibling);else hd.appendChild(b);
}
var w=document.getElementById('waf');
if(w&&document.body.classList.contains('home')){var t=document.getElementById('what');
function chk(){if(t&&t.getBoundingClientRect().top<window.innerHeight)w.classList.add('show');else w.classList.remove('show');}
window.addEventListener('scroll',chk,{passive:true});chk();}
})();
