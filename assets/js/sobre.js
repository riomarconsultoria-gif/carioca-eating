(() => {
  /* formulário de contato: valida no navegador e, como ainda não há servidor, NÃO finge envio:
     diz que nada foi enviado e oferece o mesmo texto pronto num e-mail para a Vic. */
  const f = document.getElementById('cf'), $i = id => document.getElementById(id), MAIL = 'cariocaeatingrj@gmail.com';
  const cm = $i('cm'), cnt = $i('cm-c'), status = $i('cf-status');
  cm.addEventListener('input', () => { cnt.textContent = cm.value.length + '/1200'; });
  const rules = {
    cn: () => $i('cn').value.trim() ? '' : 'Diga como podemos te chamar.',
    ce: () => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test($i('ce').value.trim()) ? '' : 'Confira o e-mail: falta algo como nome@dominio.com.',
    cs: () => f.querySelector('[name=assunto]:checked') ? '' : 'Escolha um assunto.',
    cm: () => cm.value.trim().length > 9 ? '' : 'Conte um pouco mais (pelo menos 10 caracteres).'
  };
  const check = k => { const t = rules[k](), el = k === 'cs' ? f.querySelector('.csubj') : $i(k); $i(k + '-e').textContent = t; el.classList.toggle('is-bad', !!t); el.classList.toggle('is-ok', !t); if (k !== 'cs') el.setAttribute('aria-invalid', !!t); return !t; };
  ['cn', 'ce', 'cm'].forEach(k => $i(k).addEventListener('blur', () => { if ($i(k).value) check(k); }));
  ['cn', 'ce', 'cm'].forEach(k => $i(k).addEventListener('input', () => { if ($i(k).classList.contains('is-bad')) check(k); }));
  f.addEventListener('change', e => { if (e.target.name === 'assunto') check('cs'); });
  f.addEventListener('submit', e => { e.preventDefault();
    const bad = Object.keys(rules).filter(k => !check(k));
    if (bad.length) { status.hidden = true; const k = bad[0]; (k === 'cs' ? f.querySelector('[name=assunto]') : $i(k)).focus(); return; }
    const subj = f.querySelector('[name=assunto]:checked').value, body = `${cm.value.trim()}\n\n${$i('cn').value.trim()} · ${$i('ce').value.trim()}`;
    const href = `mailto:${MAIL}?subject=${encodeURIComponent('[Site] ' + subj)}&body=${encodeURIComponent(body)}`;
    const btn = f.querySelector('[type=submit]'), lbl = btn.firstChild.textContent;
    btn.disabled = true; btn.setAttribute('aria-busy', 'true'); btn.classList.add('is-loading'); btn.firstChild.textContent = 'Preparando… ';
    setTimeout(() => { btn.disabled = false; btn.removeAttribute('aria-busy'); btn.classList.remove('is-loading'); btn.firstChild.textContent = lbl;
    status.hidden = false; status.className = 'cform__status is-warn';
    status.innerHTML = `<b>Sua mensagem ainda não foi enviada.</b> Nesta prévia o formulário não está ligado a um servidor. O texto continua aqui; para mandar agora, abra no seu e-mail: <a class="btn btn--ghost" href="${href}">Abrir no e-mail</a>`;
    status.setAttribute('tabindex', '-1'); status.focus(); }, 650); });
})();
