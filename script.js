/* =========================================================
   HER SPACE GYM – skrypty strony
   ========================================================= */

document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', () => {
  const header = document.querySelector('.header');
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  const toTop = document.querySelector('.to-top');

  /* ---------- 1. Menu mobilne ---------- */
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Zamknij menu' : 'Otwórz menu');
  });

  // zamknij menu po kliknięciu w link
  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });

  /* ---------- 2. Cień nagłówka i przycisk "do góry" przy przewijaniu ---------- */
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 10);
    toTop.classList.toggle('is-visible', y > 600);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 3. Podświetlanie aktywnej sekcji w menu ---------- */
  const links = [...nav.querySelectorAll('a[href^="#"]:not(.btn)')];
  const sections = links
    .map(link => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        links.forEach(l => l.classList.toggle('is-active', l.getAttribute('href') === '#' + entry.target.id));
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => sectionObserver.observe(s));

  /* ---------- 4. Animacja pojawiania się kart ---------- */
  const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach((el, i) => {
    el.style.transitionDelay = (i % 3) * 90 + 'ms';
    revealObserver.observe(el);
  });

  /* ---------- 5. FAQ – rozwijane odpowiedzi ---------- */
  document.querySelectorAll('.faq__question').forEach(btn => {
    btn.addEventListener('click', () => {
      const answer = btn.nextElementSibling;
      const open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', !open);
      answer.style.maxHeight = open ? null : answer.scrollHeight + 'px';
    });
  });

  /* ---------- 6. Przycisk "Wybieram" w cenniku ustawia karnet w formularzu ---------- */
  const planSelect = document.getElementById('plan');
  document.querySelectorAll('[data-plan]').forEach(btn => {
    btn.addEventListener('click', () => { planSelect.value = btn.dataset.plan; });
  });

  /* ---------- 7. Formularz – walidacja ---------- */
  const form = document.getElementById('signup-form');
  const success = form.querySelector('.form__success');

  const setError = (input, message) => {
    const error = input.closest('.form__row').querySelector('.form__error');
    error.textContent = message;
    input.classList.toggle('is-invalid', Boolean(message));
    return !message;
  };

  const validate = () => {
    const name = form.name;
    const email = form.email;
    const consent = form.consent;
    let ok = true;
    ok = setError(name, name.value.trim().length < 2 ? 'Wpisz swoje imię.' : '') && ok;
    ok = setError(email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ? '' : 'Wpisz poprawny adres e-mail.') && ok;
    ok = setError(consent, consent.checked ? '' : 'Zaznacz zgodę, żebyśmy mogły się z Tobą skontaktować.') && ok;
    return ok;
  };

  form.addEventListener('submit', event => {
    event.preventDefault();
    success.hidden = true;
    if (!validate()) return;

    /*
      Strona jest statyczna – formularz nie wysyła jeszcze danych na serwer.
      Żeby zbierać zgłoszenia, podłącz go np. do Formspree (formspree.io):
      ustaw <form action="https://formspree.io/f/TWOJ_ID" method="POST">
      i usuń z tego miejsca event.preventDefault().
    */
    const name = form.name.value.trim();
    success.textContent = `Dziękujemy, ${name}! To wersja demonstracyjna — po podłączeniu formularza zgłoszenie trafi do klubu.`;
    success.hidden = false;
    form.reset();
  });

  /* ---------- 8. Galeria – powiększanie zdjęć (lightbox) ---------- */
  const items = [...document.querySelectorAll('.gallery__item')];
  const lightbox = document.querySelector('.lightbox');
  const lbImg = lightbox.querySelector('.lightbox__img');
  const lbCaption = lightbox.querySelector('.lightbox__caption');
  let current = 0;
  let lastFocus = null;

  const show = index => {
    current = (index + items.length) % items.length; // zawijanie: po ostatnim pierwsze
    const img = items[current].querySelector('img');
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lbCaption.textContent = `${img.alt} (${current + 1}/${items.length})`;
  };

  const openLightbox = index => {
    lastFocus = document.activeElement;
    show(index);
    lightbox.hidden = false;
    document.body.classList.add('no-scroll');
    lightbox.querySelector('.lightbox__close').focus();
  };

  const closeLightbox = () => {
    lightbox.hidden = true;
    document.body.classList.remove('no-scroll');
    if (lastFocus) lastFocus.focus();
  };

  items.forEach((item, i) => item.addEventListener('click', () => openLightbox(i)));
  lightbox.querySelector('.lightbox__close').addEventListener('click', closeLightbox);
  lightbox.querySelector('.lightbox__nav--prev').addEventListener('click', () => show(current - 1));
  lightbox.querySelector('.lightbox__nav--next').addEventListener('click', () => show(current + 1));
  lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });

  document.addEventListener('keydown', e => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });


  /* ---------- 10. Uzupełnianie cen z atrybutów data-price ---------- */
  document.querySelectorAll('.price__value[data-price]').forEach(el => {
    if (el.dataset.price) el.textContent = el.dataset.price;
  });

  /* ---------- 11. Okna modalne (Regulamin i Polityka prywatności) ---------- */
  const openModal = modal => {
    if (!modal) return;
    modal.hidden = false;
    document.body.classList.add('no-scroll');
    const closeBtn = modal.querySelector('[data-close-modal]');
    if (closeBtn) closeBtn.focus();
  };

  const closeAllModals = () => {
    document.querySelectorAll('.modal:not([hidden])').forEach(m => { m.hidden = true; });
    if (lightbox.hidden) document.body.classList.remove('no-scroll');
  };

  document.querySelectorAll('[data-open-modal]').forEach(trigger => {
    trigger.addEventListener('click', e => {
      e.preventDefault();
      openModal(document.getElementById(trigger.dataset.openModal));
    });
  });

  document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', e => {
      if (e.target === modal || e.target.closest('[data-close-modal]')) closeAllModals();
    });
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeAllModals();
  });


  /* ---------- 12. Pasek postępu czytania ---------- */
  const progressBar = document.getElementById('reading-progress-bar');
  if (progressBar) {
    const updateProgress = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
      progressBar.style.width = pct + '%';
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }

  /* ---------- 13. Szybki dobór karnetu (Quiz) ---------- */
  const quizFreq = document.getElementById('quiz-freq');
  const quizStatus = document.getElementById('quiz-status');
  const quizTitle = document.getElementById('quiz-rec-title');
  const quizDesc = document.getElementById('quiz-rec-desc');
  const quizBtn = document.getElementById('quiz-apply-btn');

  if (quizFreq && quizStatus && quizTitle && quizDesc && quizBtn) {
    const updateRecommendation = () => {
      const freq = quizFreq.value;
      const status = quizStatus.value;

      if (status === 'pt') {
        quizTitle.textContent = 'Rekomendacja: Trening personalny + karnet OPEN';
        quizDesc.textContent = 'Indywidualny plan z trenerką (150 zł / h lub pakiet 5 treningów za 700 zł) i pełny dostęp do stref.';
        quizBtn.dataset.plan = 'Trening personalny';
      } else if (status === 'student') {
        quizTitle.textContent = 'Rekomendacja: Karnet Studencki (199 zł / mies.)';
        quizDesc.textContent = 'Wejścia bez limitu z ważną legitymacją studencką oraz bezpłatne wprowadzenie z trenerką.';
        quizBtn.dataset.plan = 'Studencki';
      } else if (freq === '2') {
        quizTitle.textContent = 'Rekomendacja: Karnet 8 wejść (179 zł / 30 dni)';
        quizDesc.textContent = 'Idealny przy 1–2 wizytach w tygodniu — pełny dostęp do strefy siłowej, cardio i funkcjonalnej.';
        quizBtn.dataset.plan = '8 wejść';
      } else {
        quizTitle.textContent = 'Rekomendacja: Karnet OPEN (229 zł / mies.)';
        quizDesc.textContent = 'Wejścia bez limitu do wszystkich stref oraz bezpłatne wprowadzenie z trenerką na start.';
        quizBtn.dataset.plan = 'OPEN';
      }
    };

    quizFreq.addEventListener('change', updateRecommendation);
    quizStatus.addEventListener('change', updateRecommendation);
    updateRecommendation();
  }

  /* ---------- 9. Aktualny rok w stopce ---------- */
  document.getElementById('year').textContent = new Date().getFullYear();
});
