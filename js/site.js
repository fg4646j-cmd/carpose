(() => {
  const V = window.CARPOSE;
  const K = V.konseptler;
  const $ = (s, el = document) => el.querySelector(s);
  const tl = n => n.toLocaleString("tr-TR");
  const plaka = (n, on = "") => `<span class="plaka"><b>TR</b><i>${on}${tl(n)}<small>TL</small></i></span>`;
  const wpLink = metin => `https://wa.me/${V.whatsapp}?text=${encodeURIComponent(metin)}`;
  const liste = [...K.filter(k => k.grup === "kampanya"), ...K.filter(k => k.grup !== "kampanya").sort((a, b) => a.fiyat - b.fiyat)];
  
  /* üst çubuk */
  const ust = $(".ust");
  const ustGuncelle = () => ust.classList.toggle("dolu", scrollY > 40);
  addEventListener("scroll", ustGuncelle, { passive: true }); ustGuncelle();

  /* şerit */
  const kelimeler = ["Sadece fotoğraf gönder", "24 saatte teslim", ...K.filter(k => !k.ornek).slice(0, 9).map(k => k.ad)];
  const tek = kelimeler.map(w => `<span>${w}</span><i>✦</i>`).join("");
  $("#serit").innerHTML = tek + tek;

  /* kart */
  function kart(k, i) {
    const et = k.grup === "kampanya" ? '<span class="etiket k">Kampanya</span>'
      : k.yeni ? '<span class="etiket">Yeni</span>' : "";
    const orn = k.ornek ? '<span class="etiket o" style="top:auto;bottom:auto;top:42px">Örnek görsel</span>' : "";
    return `<a class="kart${k.vitrin ? " vitrin" : ""}${k.ornek ? " ornekk" : ""}" href="#k/${k.id}" data-id="${k.id}" aria-label="${k.ad}, ${k.fiyat} TL">
      <video muted loop playsinline preload="none" poster="v/${k.id}.jpg" data-oto data-src="v/${k.id}_k.mp4"></video>
      ${i === undefined ? "" : `<span class="kno">${String(i + 1).padStart(2, "0")}</span>`}${et}${orn}
      <div class="kalt"><h3>${k.ad}</h3>${k.vitrin ? `<p>${k.kisa}</p>` : ""}${plaka(k.fiyat)}</div>
      <span class="oynat" aria-hidden="true"></span></a>`;
  }
  $("#kampanya").innerHTML = K.filter(k => k.grup === "kampanya").sort((a, b) => (b.vitrin ? 1 : 0) - (a.vitrin ? 1 : 0)).map(k => kart(k)).join("");

  const filtreler = [["hepsi", "Tümü"], ["yeni", "Yeni"], ["suren", "Sürüş"], ["duran", "Manzara"], ["ozel", "Özel efekt"]];
  $("#filtre").innerHTML = filtreler.map(([id, ad], i) => `<button role="tab" data-f="${id}" aria-selected="${i === 0}">${ad}</button>`).join("");
  let aktifFiltre = "hepsi";
  const gorunen = () => liste.filter(k => k.grup !== "kampanya" &&
    (aktifFiltre === "hepsi" || (aktifFiltre === "yeni" ? k.yeni : k.tur === aktifFiltre)));
  function izgaraCiz() { $("#izgara").innerHTML = gorunen().map((k, i) => kart(k, i)).join(""); otoBagla(); }
  $("#filtre").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    aktifFiltre = b.dataset.f;
    document.querySelectorAll("#filtre button").forEach(x => x.setAttribute("aria-selected", x === b));
    izgaraCiz();
  });
  $("#eklenti").innerHTML = `<div><h3>+ Eklenti paketi</h3><p>${V.eklenti.maddeler.join(" · ")}. Her pakete eklenebilir.</p></div>${plaka(V.eklenti.fiyat, "+")}`;

  /* görünen videoları oynat */
  const oto = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) {
      if (!v.src && v.dataset.src) v.src = v.dataset.src;
      v.play().catch(() => {});
    } else v.pause();
  }), { threshold: 0.35 });
  function otoBagla() { document.querySelectorAll("video[data-oto]:not([data-bagli])").forEach(v => { v.dataset.bagli = 1; oto.observe(v); }); }
  izgaraCiz(); otoBagla();

  document.querySelectorAll("[data-ses]").forEach(b => b.addEventListener("click", () => {
    const v = b.parentElement.querySelector("video"); v.muted = !v.muted; b.textContent = v.muted ? "🔇" : "🔊"; v.play();
  }));

  /* izleme ekranı */
  const izle = $("#izle"), akis = $("#izleAkis"), sesBtn = $("#izleSes");
  // sesTercih: kullanıcı düğmeyle sesi kapattıysa false, o ziyarette sessiz kalır
  let sesAcik = false, sesTercih = null, izleListe = [], aktifSlayt = null;
  const sesGoster = () => {
    sesBtn.innerHTML = sesAcik ? "🔊 <span>Sesi kapat</span>" : "🔇 <span>Sesi aç</span>";
    sesBtn.classList.toggle("kapali", !sesAcik);
    sesBtn.setAttribute("aria-label", sesAcik ? "Sesi kapat" : "Sesi aç");
  };
  // sesli oynatmayı dener; tarayıcı izin vermezse sessiz oynatır ve düğmeyi "Sesi aç"a çevirir
  function oynat(v) {
    v.muted = !sesAcik;
    v.play().catch(err => {
      if (err.name !== "NotAllowedError") return; // kaydırırken kesilen oynatma: ses tercihi değişmesin
      v.muted = true; sesAcik = false; sesGoster(); v.play().catch(() => {});
    });
  }

  function slayt(k, i) {
    return `<section class="slayt" data-i="${i}" data-id="${k.id}">
      <div class="slayt-zemin" style="background-image:url(v/${k.id}.jpg)"></div>
      <div class="slayt-video" data-tam>
        <video playsinline loop muted preload="none" poster="v/${k.id}.jpg" data-src="v/${k.id}.mp4"></video>
        ${k.ornek ? '<span class="ornek">Örnek görsel · video yakında</span>' : ""}
        <span class="tam">⤢ Tam ekran izle</span><span class="ilerleme"><i></i></span>
      </div>
      <div class="slayt-bilgi">
        <div class="metin"><h3>${k.ad}</h3><p>${k.kisa}</p></div>
        <div class="sag">${plaka(k.fiyat)}<button class="istiyorum" data-istiyorum="${k.id}">Bunu istiyorum</button></div>
      </div></section>`;
  }

  const slaytGozcu = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) aktifYap(e.target); }), { root: akis, threshold: 0.6 });

  function yukle(el) { const v = el && $("video", el); if (v && !v.src) { v.src = v.dataset.src; v.preload = "auto"; } }
  function aktifYap(el) {
    if (aktifSlayt === el) return;
    aktifSlayt = el;
    akis.querySelectorAll("video").forEach(v => { if (!el.contains(v)) v.pause(); });
    yukle(el); yukle(el.nextElementSibling); yukle(el.previousElementSibling);
    const v = $("video", el); if (!v.dataset.basladi) v.currentTime = 0; delete v.dataset.basladi; oynat(v);
    history.replaceState(null, "", "#k/" + el.dataset.id);
  }

  function izleAc(id, gecmis = true, dokunus = false) {
    const k = K.find(x => x.id === id); if (!k) return;
    if (dokunus && sesTercih !== false) sesAcik = true;
    izleListe = liste;
    akis.innerHTML = izleListe.map(slayt).join("");
    akis.querySelectorAll(".slayt").forEach(s => {
      slaytGozcu.observe(s);
      const v = $("video", s), bar = $(".ilerleme i", s);
      v.addEventListener("timeupdate", () => { if (v.duration) bar.style.width = (v.currentTime / v.duration * 100) + "%"; });
    });
    if (!localStorage.getItem("cp_ipucu")) {
      akis.firstElementChild && akis.children[izleListe.indexOf(k)].insertAdjacentHTML("beforeend", '<span class="ipucu">↑ Kaydır, diğer konseptleri gör</span>');
      localStorage.setItem("cp_ipucu", "1");
    }
    izle.hidden = false; document.body.classList.add("kilit");
    document.querySelectorAll("video[data-oto]").forEach(v => v.pause());
    const hedef = akis.children[izleListe.indexOf(k)];
    aktifSlayt = null;
    sesGoster();
    if (dokunus) { // dokunuşun içinde başlat ki tarayıcı sese izin versin
      yukle(hedef); const hv = $("video", hedef); hv.dataset.basladi = "1"; oynat(hv);
    }
    requestAnimationFrame(() => { akis.scrollTop = hedef.offsetTop; aktifYap(hedef); });
    if (gecmis) history.pushState({ izle: 1 }, "", "#k/" + id);
    sesGoster();
  }
  function izleKapat(gecmis = true) {
    if (izle.hidden) return;
    akis.querySelectorAll("video").forEach(v => { v.pause(); v.removeAttribute("src"); v.load(); });
    akis.innerHTML = ""; aktifSlayt = null;
    izle.hidden = true; document.body.classList.remove("kilit");
    if (gecmis) { if (history.state && history.state.izle) history.back(); else history.replaceState(null, "", location.pathname); }
    otoBagla(); document.querySelectorAll("video[data-oto]").forEach(v => { oto.unobserve(v); oto.observe(v); });
  }
  $("#izleKapat").addEventListener("click", () => izleKapat());
  function komsu(yon) {
    if (!aktifSlayt) return;
    const h = yon > 0 ? aktifSlayt.nextElementSibling : aktifSlayt.previousElementSibling;
    if (h) akis.scrollTo({ top: h.offsetTop, behavior: "smooth" });
  }
  $("#izleYukari").addEventListener("click", () => komsu(-1));
  $("#izleAsagi").addEventListener("click", () => komsu(1));
  let tekerKilit = 0;
  akis.addEventListener("wheel", e => {
    if (Math.abs(e.deltaY) < 8) return;
    e.preventDefault();
    const simdi = Date.now(); if (simdi < tekerKilit) return;
    tekerKilit = simdi + 650; komsu(e.deltaY > 0 ? 1 : -1);
  }, { passive: false });
  sesBtn.addEventListener("click", () => {
    sesAcik = !sesAcik; sesTercih = sesAcik; sesGoster();
    if (aktifSlayt) oynat($("video", aktifSlayt));
  });

  akis.addEventListener("click", e => {
    const ist = e.target.closest("[data-istiyorum]");
    if (ist) { panelAc(ist.dataset.istiyorum); return; }
    const kutu = e.target.closest("[data-tam]"); if (!kutu) return;
    const v = $("video", kutu); if (!v.src) yukle(kutu.parentElement);
    sesAcik = true; sesTercih = true; sesGoster(); v.muted = false; v.play().catch(() => {});
    if (v.requestFullscreen) v.requestFullscreen().catch(() => {});
    else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
  });
  document.addEventListener("fullscreenchange", () => {
    if (!document.fullscreenElement && aktifSlayt) { const v = $("video", aktifSlayt); v.muted = !sesAcik; }
  });

  /* kartlara tıklama */
  document.addEventListener("click", e => {
    const a = e.target.closest("a.kart"); if (!a) return;
    e.preventDefault(); izleAc(a.dataset.id, true, true);
  });

  /* geçmiş ve reklam bağlantıları: site/#petrol veya #k/petrol */
  function hashOku() {
    const h = decodeURIComponent(location.hash.replace(/^#(k\/)?/, ""));
    if (K.some(k => k.id === h)) izleAc(h, false);
    else izleKapat(false);
  }
  addEventListener("popstate", () => { panelKapat(); hashOku(); });
  if (location.hash) hashOku();

  /* sipariş paneli */
  const panel = $("#panel"), arka = $("#panelArka"), ekSec = $("#ekSec");
  let secili = null;
  function mesaj() {
    const ek = ekSec.checked && !secili.eklentiDahil, top = secili.fiyat + (ek ? V.eklenti.fiyat : 0);
    return { top, metin:
      `Merhaba Carpose! 👋\n\n*${secili.ad}* konseptini istiyorum.\n` +
      `Fiyat: ${tl(top)} TL${ek ? " (eklenti dahil: ekstra 4 farklı açıdan çekim)" : secili.eklentiDahil ? " (4 farklı açıdan çekim dahil)" : ""}\n\n` +
      (secili.id === "manzara" ? "İstediğim manzara: \n\n" : secili.id === "film" ? "İstediğim sahne: \n\n" : "") +
      `Aracımın fotoğraflarını bu mesajın ardından gönderiyorum:\n📸 Önden\n📸 Yandan\n📸 Çapraz açıdan\n💡 Farlar açık (varsa)` };
  }
  function panelGuncelle() {
    const m = mesaj();
    $("#panelFiyat").outerHTML = plaka(m.top).replace('class="plaka"', 'class="plaka" id="panelFiyat"');
    $("#wpGonder").href = wpLink(m.metin);
  }
  function panelAc(id) {
    secili = K.find(k => k.id === id); if (!secili) return;
    $("#panelBaslik").textContent = secili.ad;
    $("#panelFiyat").outerHTML = plaka(secili.fiyat).replace('class="plaka"', 'class="plaka" id="panelFiyat"');
    $("#panelKapak").src = `v/${secili.id}.jpg`;
    ekSec.checked = false;
    $("#ekKutu").hidden = !!secili.eklentiDahil; $("#ekDahil").hidden = !secili.eklentiDahil;
    panelGuncelle();
    arka.hidden = false; panel.hidden = false;
  }
  function panelKapat() { panel.hidden = true; arka.hidden = true; }
  ekSec.addEventListener("change", panelGuncelle);
  arka.addEventListener("click", panelKapat);
  addEventListener("keydown", e => {
    if (e.key === "Escape") { if (!panel.hidden) panelKapat(); else izleKapat(); }
    if (!izle.hidden && panel.hidden && (e.key === "ArrowDown" || e.key === "ArrowUp")) { e.preventDefault(); komsu(e.key === "ArrowDown" ? 1 : -1); }
  });
  let dokunY = null;
  panel.addEventListener("touchstart", e => { if (panel.scrollTop <= 0) dokunY = e.touches[0].clientY; }, { passive: true });
  panel.addEventListener("touchend", e => { if (dokunY !== null && e.changedTouches[0].clientY - dokunY > 90) panelKapat(); dokunY = null; });

  /* genel WhatsApp bağlantıları */
  const ozel = wpLink("Merhaba Carpose! 👋\n\nGördüğüm bir videonun aynısını kendi aracımla istiyorum. Videoyu ve aracımın fotoğraflarını (önden, yandan, çapraz, varsa farlar açık) gönderiyorum.");
  $("#ozelIstek").href = ozel; $("#ozelIstek").target = "_blank"; $("#ozelIstek").rel = "noopener";
  $("#altWp").href = wpLink("Merhaba Carpose! 👋 Video konseptleri hakkında bilgi almak istiyorum."); $("#altWp").target = "_blank";
})();
