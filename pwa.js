// Installation only: no offline caching of daily device prices or tariff data.
(() => {
  const button = document.getElementById('install-app');
  const dialog = document.getElementById('install-guide');
  const installNow = document.getElementById('install-now');
  const status = document.getElementById('install-status');
  if (!button || !dialog || !installNow || !status) return;
  let pendingPrompt = null;
  const standalone = window.matchMedia('(display-mode: standalone)');
  const update = () => {
    const installed = standalone.matches || navigator.standalone === true;
    button.hidden = installed;
    installNow.hidden = installed || !pendingPrompt;
  };
  const promptInstall = async () => {
    if (!pendingPrompt) return;
    const prompt = pendingPrompt;
    pendingPrompt = null;
    update();
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      status.textContent = choice.outcome === 'accepted'
        ? '설치를 요청했습니다. 완료되면 홈화면의 마징가견적 아이콘을 눌러 주세요.'
        : '설치가 취소되었습니다. 아래 브라우저 메뉴에서도 설치할 수 있습니다.';
    } catch {
      status.textContent = '아래 브라우저 메뉴에서 홈화면에 추가해 주세요.';
    }
  };
  button.addEventListener('click', () => {
    status.textContent = '';
    update();
    if (!dialog.open) dialog.showModal();
  });
  installNow.addEventListener('click', promptInstall);
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    pendingPrompt = event;
    update();
  });
  window.addEventListener('appinstalled', () => {
    pendingPrompt = null;
    status.textContent = '설치가 완료되었습니다. 홈화면에서 마징가견적을 열어 주세요.';
    button.hidden = true;
    installNow.hidden = true;
  });
  standalone.addEventListener?.('change', update);
  update();
})();
