(() => {
 const qr=qrcode(0,'M');qr.addData(new URL('general-review.html',location.href).href);qr.make();
 const svg=qr.createSvgTag({cellSize:8,margin:32,scalable:true}),url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
 document.getElementById('review-qr').src=url;document.getElementById('review-save').href=url;
 document.querySelectorAll('[data-print]').forEach(button=>button.onclick=async()=>{document.body.dataset.print=button.dataset.print;await document.fonts.ready;await Promise.all([...document.images].map(img=>img.decode().catch(()=>{})));window.print();});
 window.addEventListener('afterprint',()=>delete document.body.dataset.print);
})();
