// Porte che si aprono, respiro guidato e contatore visite anonimo. Nessun cookie.
document.documentElement.classList.add("js");

// Porte: una aperta alla volta, il percorso compare sotto
var porte = document.querySelectorAll(".porta");
porte.forEach(function (porta) {
  porta.addEventListener("click", function () {
    var giaAperta = porta.getAttribute("aria-expanded") === "true";
    porte.forEach(function (p) {
      p.setAttribute("aria-expanded", "false");
      document.getElementById(p.getAttribute("aria-controls")).classList.remove("aperto");
    });
    if (!giaAperta) {
      porta.setAttribute("aria-expanded", "true");
      var pannello = document.getElementById(porta.getAttribute("aria-controls"));
      pannello.classList.add("aperto");
      setTimeout(function () { pannello.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, 350);
    }
  });
});

// Respiro: 4 secondi dentro, 6 fuori, per un minuto
var avvio = document.getElementById("respira-avvio");
var cerchio = document.getElementById("cerchio");
if (avvio && cerchio) {
  var timer = null, fine = null;
  function fase(dentro) {
    cerchio.style.transitionDuration = dentro ? "4s" : "6s";
    cerchio.classList.toggle("dentro-aria", dentro);
    cerchio.textContent = dentro ? "inspira" : "espira";
    timer = setTimeout(function () { fase(!dentro); }, dentro ? 4000 : 6000);
  }
  function ferma() {
    clearTimeout(timer); clearTimeout(fine); timer = null;
    cerchio.classList.remove("dentro-aria");
    cerchio.textContent = "quando vuoi";
    avvio.textContent = "Respira con me per un minuto";
  }
  avvio.addEventListener("click", function () {
    if (timer) { ferma(); return; }
    avvio.textContent = "Ferma";
    fase(true);
    fine = setTimeout(ferma, 60000);
  });
}

// Comparsa degli elementi allo scorrere. I gruppi con classe "scaglia" entrano uno dopo l'altro.
document.querySelectorAll(".scaglia").forEach(function (gruppo) {
  Array.prototype.forEach.call(gruppo.children, function (figlio, i) {
    if (!figlio.hasAttribute("data-anim")) figlio.setAttribute("data-anim", "");
    figlio.style.transitionDelay = (i * 140) + "ms";
  });
});
var animati = document.querySelectorAll("[data-anim]");
if ("IntersectionObserver" in window) {
  var oss = new IntersectionObserver(function (voci) {
    voci.forEach(function (v) {
      if (v.isIntersecting) { v.target.classList.add("visto"); oss.unobserve(v.target); }
    });
  }, { threshold: 0.1 });
  animati.forEach(function (el) { oss.observe(el); });
} else {
  animati.forEach(function (el) { el.classList.add("visto"); });
}

// Rete di sicurezza: dopo 2,5 secondi mostra comunque cio' che e' gia' nello schermo
setTimeout(function () {
  animati.forEach(function (el) {
    if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("visto");
  });
}, 2500);

/* carosello foto */
(function () {
  document.querySelectorAll('.carosello').forEach(function (c) {
    var pista = c.querySelector('.pista'), conta = c.querySelector('.conta');
    var n = pista.children.length;
    function indice() { return Math.round(pista.scrollLeft / pista.clientWidth); }
    function vai(i) { i = (i + n) % n; pista.scrollTo({ left: i * pista.clientWidth }); }
    c.querySelector('.prec').addEventListener('click', function () { vai(indice() - 1); });
    c.querySelector('.succ').addEventListener('click', function () { vai(indice() + 1); });
    pista.addEventListener('scroll', function () { conta.textContent = (indice() + 1) + ' / ' + n; });
    pista.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); vai(indice() + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); vai(indice() - 1); }
    });
  });
})();

// Contatore visite anonimo: conta solo la pagina vista, senza cookie e senza dati personali.
// Chi apre il sito con #non-contarmi alla fine dell'indirizzo non viene piu' contato su quel browser.
(function () {
  try {
    if (location.hash === "#non-contarmi") localStorage.setItem("nonContare", "1");
    if (location.hash === "#contami") localStorage.removeItem("nonContare");
    if (localStorage.getItem("nonContare") || navigator.webdriver || document.body.hasAttribute("data-non-contare")) return;
    var interna = document.referrer && document.referrer.indexOf(location.origin + "/") === 0;
    var dati = JSON.stringify({ p: location.pathname, n: interna ? 0 : 1 });
    if (navigator.sendBeacon) navigator.sendBeacon("/api/visite", new Blob([dati], { type: "text/plain" }));
    else fetch("/api/visite", { method: "POST", body: dati, keepalive: true });
  } catch (e) {}
})();
