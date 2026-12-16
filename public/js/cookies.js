const NOTICE_KEY = 'gymshirt-notice-accepted';

function showCookieNotice() {
  if (localStorage.getItem(NOTICE_KEY) === '1') return;
  const bar = document.createElement('aside');
  bar.className = 'cookie';
  bar.setAttribute('role', 'dialog');
  bar.setAttribute('aria-label', 'Informace o úložišti prohlížeče');
  bar.innerHTML = `
    <p>V objednávce zpracováváme jméno, e-mail, telefon a dodací adresu, abychom ji mohli vyřídit. Košík a potvrzení této informace držíme v prohlížeči. Reklamní cookies nepoužíváme.</p>
    <button class="btn btn--light" type="button">Rozumím</button>
  `;
  bar.querySelector('button').addEventListener('click', () => {
    localStorage.setItem(NOTICE_KEY, '1');
    bar.remove();
  });
  document.body.append(bar);
}

document.addEventListener('DOMContentLoaded', showCookieNotice);
