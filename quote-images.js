// Render the same measured, customer-safe A4 sheets used for printing.
(() => {
  const dialog = document.createElement('dialog');
  dialog.id = 'quote-images';
  dialog.setAttribute('aria-labelledby', 'quote-images-title');
  dialog.innerHTML = '<div class="image-dialog-head"><div><h2 id="quote-images-title">카톡으로 보낼 안내서</h2><p>복사한 뒤 카카오톡 대화창에서 Ctrl+V로 붙여넣으세요. 여러 쪽은 한 쪽씩 복사해 보내주세요.</p></div><button type="button" class="outline" id="quote-images-close">닫기</button></div><p class="image-progress" role="status"></p><p class="image-feedback" role="status"></p><div class="quote-image-pages"></div>';
  document.body.append(dialog);
  const pages = dialog.querySelector('.quote-image-pages');
  const progress = dialog.querySelector('.image-progress');
  const feedback = dialog.querySelector('.image-feedback');
  let urls = [], generation = 0, loading = false;
  dialog.querySelector('#quote-images-close').onclick = () => dialog.close();
  const release = () => { urls.forEach(url => URL.revokeObjectURL(url)); urls = []; pages.replaceChildren(); };
  dialog.addEventListener('close', () => { generation++; release(); });
  const date = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
  async function copy(blob, page) {
    if (!navigator.clipboard?.write || typeof ClipboardItem === 'undefined') {
      feedback.textContent = '이 브라우저에서는 이미지 복사를 지원하지 않습니다. ‘이미지 저장’ 또는 ‘공유’를 이용해 주세요.';
      return false;
    }
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      feedback.textContent = page + '쪽 이미지 복사 완료 · 카카오톡에서 Ctrl+V로 붙여넣으세요.';
      return true;
    } catch {
      feedback.textContent = '이미지를 만들었습니다. 아래 ‘이 쪽 복사’를 다시 누르거나 ‘이미지 저장’을 이용해 주세요.';
      return false;
    }
  }
  async function open(mode) {
    if (loading) return;
    loading = true;
    const task = ++generation;
    release();
    feedback.textContent = '';
    progress.textContent = '내용이 잘리지 않도록 페이지를 편집하고 있습니다…';
    dialog.querySelector('#quote-images-title').textContent = (mode === 'comparison' ? '비교안내서' : mode === 'proposal' ? '제안서' : '고객안내서') + ' 이미지';
    dialog.showModal();
    try {
      const frame = await window.prepareQuotePrint(mode);
      const imageStyle = frame.contentDocument.createElement('style');
      imageStyle.textContent = '.print-sheet,.print-sheet *{letter-spacing:normal!important;font-kerning:normal!important;font-variant-numeric:normal!important;font-family:Arial,"Malgun Gothic","Apple SD Gothic Neo",sans-serif!important}.print-sheet strong,.print-sheet b{font-weight:700!important}';
      frame.contentDocument.head.append(imageStyle);
      const sheets = [...frame.contentDocument.querySelectorAll('.print-sheet')];
      // CSS zoom used to fit paper causes canvas text metrics to overlap.
      // Images keep natural text size and grow vertically instead of shrinking type.
      for (const sheet of sheets) {
        const inner = sheet.querySelector('.print-sheet-inner');
        inner.style.zoom = '1';
        const height = Math.ceil(inner.getBoundingClientRect().height + 36);
        sheet.style.setProperty('height', Math.max(1017, height) + 'px', 'important');
      }
      await frame.contentDocument.fonts.ready;
      for (let i = 0; i < sheets.length; i++) {
        if (task !== generation) break;
        progress.textContent = `${sheets.length}쪽 중 ${i + 1}쪽 이미지 생성 중…`;
        // foreignObject capture clips later sheets when they remain below earlier pages.
        // Capture every page at the document origin, keeping detached pages in this array.
        const sheetRoot = frame.contentDocument.getElementById(mode === 'comparison' ? 'switch-paper' : mode === 'proposal' ? 'proposal-paper' : 'paper');
        sheetRoot.replaceChildren(sheets[i]);
        await frame.contentDocument.fonts.ready;
        const canvas = await html2canvas(sheets[i], {
          backgroundColor: '#ffffff', scale: 3, logging: false, useCORS: true, foreignObjectRendering: true,
          scrollX: 0, scrollY: 0, windowWidth: 794, windowHeight: 1123
        });
        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
        canvas.width = 0; canvas.height = 0;
        if (!blob) throw new Error('이미지를 만들지 못했습니다.');
        if (task !== generation) break;
        const url = URL.createObjectURL(blob); urls.push(url);
        const filename = `마징가텔레콤_${mode === 'comparison' ? '비교안내서' : mode === 'proposal' ? '제안서' : '고객안내서'}_${date()}_${i + 1}쪽.png`;
        const card = document.createElement('article');
        card.className = 'quote-image-card';
        const title = document.createElement('h3'); title.textContent = `${i + 1}쪽 / ${sheets.length}쪽`;
        const image = document.createElement('img'); image.src = url; image.alt = `${i + 1}쪽 안내서 이미지`; image.width = 704; image.height = 1017;
        const actions = document.createElement('div'); actions.className = 'actions';
        const copyButton = document.createElement('button'); copyButton.type = 'button'; copyButton.textContent = '이 쪽 복사';
        copyButton.onclick = () => copy(blob, i + 1);
        const save = document.createElement('a'); save.className = 'outline'; save.href = url; save.download = filename; save.textContent = '이미지 저장';
        actions.append(copyButton, save);
        const file = new File([blob], filename, { type: 'image/png' });
        if (navigator.canShare?.({ files: [file] })) {
          const share = document.createElement('button'); share.type = 'button'; share.className = 'outline'; share.textContent = '공유';
          share.onclick = async () => {
            try { await navigator.share({ files: [file], title: '마징가텔레콤 안내서' }); }
            catch (error) { if (error.name !== 'AbortError') feedback.textContent = '공유할 수 없습니다. 이미지를 저장한 뒤 카톡에 첨부해 주세요.'; }
          };
          actions.append(share);
        }
        card.append(title, actions, image); pages.append(card);
        if (i === 0) await copy(blob, 1);
      }
      if (task === generation) progress.textContent = `${sheets.length}쪽 준비 완료 · 성함·전화번호·생년월일은 제외됩니다. 고객 안내서에는 입력한 송금계좌가 표시되니 전송 전 확인해 주세요.`;
    } catch (error) {
      if (task === generation) progress.textContent = '이미지 생성에 실패했습니다. 다시 시도해 주세요. ' + (error.message || '');
    } finally { loading = false; }
  }
  document.getElementById('image-copy-proposal').onclick = () => open('proposal');
  document.getElementById('image-copy-customer').onclick = () => open('customer');
  document.getElementById('image-copy-comparison').onclick = () => open('comparison');
})();
