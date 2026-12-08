(()=>{
 const drawer=document.getElementById('comparison-drawer');
 const open=()=>{drawer.open=true;};
 document.querySelectorAll('a[href="#switch-comparison"]').forEach(link=>link.addEventListener('click',open));
 window.addEventListener('hashchange',()=>{if(location.hash==='#switch-comparison')open();});
 if(location.hash==='#switch-comparison')open();
})();
