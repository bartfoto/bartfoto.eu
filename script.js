document.addEventListener("DOMContentLoaded", () => {
  // === 1. MENU MOBILNE ===
  const toggleBtn = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");

  if (toggleBtn && navLinks) {
    toggleBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = navLinks.classList.toggle("open");
      toggleBtn.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        toggleBtn.setAttribute("aria-expanded", "false");
      });
    });

    document.addEventListener("click", (e) => {
      if (!navLinks.contains(e.target) && !toggleBtn.contains(e.target)) {
        navLinks.classList.remove("open");
        toggleBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  // === 2. PŁYNNE POJAWIANIE SIĘ ELEMENTÓW PODCZAS PRZEWIJANIA ===
  const revealElements = document.querySelectorAll(".reveal");
  if (revealElements.length) {
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("visible");
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
      );
      revealElements.forEach((el) => observer.observe(el));
    } else {
      revealElements.forEach((el) => el.classList.add("visible"));
    }
  }

  // === 3. GALERIA + ULEPSZONY LIGHTBOX (STRZAŁKI, SWIPE, ZAMÓW WYDRUK) ===
  const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));
  if (galleryItems.length) {
    const photos = galleryItems.map((item) => {
      const img = item.querySelector("img");
      const captionText = img ? img.alt || "" : "";

      // Dodaj subtelny podpis na kafelku po najechaniu myszą
      if (captionText && !item.querySelector(".gallery-caption")) {
        const overlay = document.createElement("span");
        overlay.className = "gallery-caption";
        overlay.textContent = captionText;
        item.appendChild(overlay);
      }

      item.setAttribute("tabindex", "0");
      item.setAttribute("role", "button");
      item.setAttribute("aria-label", `Powiększ zdjęcie: ${captionText}`);

      return {
        src: img ? img.dataset.full || img.src : "",
        alt: captionText,
      };
    });

    const lightbox = document.createElement("div");
    lightbox.className = "lightbox";
    lightbox.setAttribute("role", "dialog");
    lightbox.setAttribute("aria-modal", "true");
    lightbox.setAttribute("aria-label", "Podgląd zdjęcia");
    lightbox.innerHTML = `
      <button class="lightbox-close" aria-label="Zamknij podgląd">&times;</button>
      <button class="lightbox-nav lightbox-prev" aria-label="Poprzednie zdjęcie">&#8249;</button>
      <div class="lightbox-stage">
        <img class="lightbox-img" src="" alt="">
      </div>
      <button class="lightbox-nav lightbox-next" aria-label="Następne zdjęcie">&#8250;</button>
      <div class="lightbox-meta">
        <span class="lightbox-counter"></span>
        <p class="lightbox-caption"></p>
        <a href="wydruki.html" class="lightbox-order-btn">Zamów ten kadr jako wydruk &rarr;</a>
      </div>
    `;
    document.body.appendChild(lightbox);

    const lbImg = lightbox.querySelector(".lightbox-img");
    const lbCaption = lightbox.querySelector(".lightbox-caption");
    const lbCounter = lightbox.querySelector(".lightbox-counter");
    const lbOrderBtn = lightbox.querySelector(".lightbox-order-btn");
    const closeBtn = lightbox.querySelector(".lightbox-close");
    const prevBtn = lightbox.querySelector(".lightbox-prev");
    const nextBtn = lightbox.querySelector(".lightbox-next");

    let currentIndex = 0;
    let touchStartX = 0;

    const showPhoto = (index) => {
      currentIndex = (index + photos.length) % photos.length;
      const photo = photos[currentIndex];
      lbImg.src = photo.src;
      lbImg.alt = photo.alt;
      lbCaption.textContent = photo.alt;
      lbCounter.textContent = `${currentIndex + 1} / ${photos.length}`;
      lbOrderBtn.href = `wydruki.html?kadr=${encodeURIComponent(photo.alt)}#zamowienie`;
    };

    const openLightbox = (index) => {
      showPhoto(index);
      lightbox.classList.add("active");
      document.body.style.overflow = "hidden";
    };

    const closeLightbox = () => {
      lightbox.classList.remove("active");
      document.body.style.overflow = "";
    };

    galleryItems.forEach((item, index) => {
      item.addEventListener("click", () => openLightbox(index));
      item.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openLightbox(index);
        }
      });
    });

    closeBtn.addEventListener("click", closeLightbox);
    prevBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      showPhoto(currentIndex - 1);
    });
    nextBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      showPhoto(currentIndex + 1);
    });

    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener("keydown", (e) => {
      if (!lightbox.classList.contains("active")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showPhoto(currentIndex - 1);
      if (e.key === "ArrowRight") showPhoto(currentIndex + 1);
    });

    // Obsługa gestów przesuwania palcem (swipe) na smartfonach
    lightbox.addEventListener(
      "touchstart",
      (e) => {
        touchStartX = e.changedTouches[0].screenX;
      },
      { passive: true }
    );

    lightbox.addEventListener(
      "touchend",
      (e) => {
        const diff = e.changedTouches[0].screenX - touchStartX;
        if (Math.abs(diff) > 50) {
          if (diff > 0) showPhoto(currentIndex - 1);
          else showPhoto(currentIndex + 1);
        }
      },
      { passive: true }
    );
  }

  // === 4. PODSTRONA WYDRUKI – AUTOMATYCZNE WYPEŁNIENIE KADRU I FORMULARZ WEB3FORMS ===
  const orderForm = document.getElementById("order-form");
  const detailsField = document.getElementById("details");
  const frameNotice = document.getElementById("selected-frame-notice");

  const params = new URLSearchParams(window.location.search);
  const selectedFrame = params.get("kadr");

  if (selectedFrame && detailsField) {
    if (!detailsField.value.trim()) {
      detailsField.value = `Wybrany kadr: ${selectedFrame}\nInteresujący mnie rozmiar / wykończenie: `;
    }
    if (frameNotice) {
      frameNotice.innerHTML = `Wybrano kadr z portfolio: <strong>${selectedFrame.replace(/</g, "&lt;")}</strong>. Dopisz poniżej orientacyjny rozmiar lub liczbę sztuk.`;
      frameNotice.classList.add("visible");
    }
  }

  if (orderForm) {
    const statusBox = document.getElementById("form-status");
    const submitBtn = orderForm.querySelector('button[type="submit"]');

    orderForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const formData = new FormData(orderForm);
      const accessKey = formData.get("access_key");

      if (!accessKey || accessKey === "TWOJ_KLUCZ_WEB3FORMS") {
        statusBox.className = "form-status error";
        statusBox.textContent =
          "Formularz wymaga wklejenia darmowego klucza Web3Forms w pliku wydruki.html. Tymczasowo napisz bezpośrednio na bartosztyszko.fotografia@gmail.com lub na Instagramie (@bartfotoeu).";
        return;
      }

      const originalBtnText = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = "Wysyłanie...";
      statusBox.className = "form-status";

      try {
        const response = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          body: formData,
        });
        const result = await response.json();

        if (result.success) {
          statusBox.className = "form-status success";
          statusBox.textContent =
            "Dziękuję! Twoje zapytanie zostało wysłane. Wrócę z wyceną i propozycją realizacji najszybciej jak to możliwe.";
          orderForm.reset();
          if (frameNotice) frameNotice.classList.remove("visible");
        } else {
          throw new Error(result.message || "Błąd wysyłki");
        }
      } catch (err) {
        statusBox.className = "form-status error";
        statusBox.textContent =
          "Nie udało się wysłać formularza. Napisz proszę bezpośrednio na bartosztyszko.fotografia@gmail.com lub wiadomość prywatną na @bartfotoeu.";
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
      }
    });
  }
});