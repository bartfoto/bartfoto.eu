document.addEventListener("DOMContentLoaded", () => {
  // 1. Menu mobilne
  const toggleBtn = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");

  if (toggleBtn && navLinks) {
    toggleBtn.addEventListener("click", () => {
      navLinks.classList.toggle("open");
    });
  }

  // 2. Lightbox (70% ekranu + blur tła)
  const galleryImages = document.querySelectorAll(".gallery-item img");
  if (!galleryImages.length) return;

  const lightbox = document.createElement("div");
  lightbox.className = "lightbox";
  lightbox.innerHTML = `
    <button class="lightbox-close" aria-label="Zamknij podgląd">&times;</button>
    <img class="lightbox-img" src="" alt="">
    <p class="lightbox-caption"></p>
  `;
  document.body.appendChild(lightbox);

  const lbImg = lightbox.querySelector(".lightbox-img");
  const lbCaption = lightbox.querySelector(".lightbox-caption");
  const closeBtn = lightbox.querySelector(".lightbox-close");

  const openLightbox = (src, alt) => {
    lbImg.src = src;
    lbImg.alt = alt || "";
    lbCaption.textContent = alt || "";
    lightbox.classList.add("active");
    document.body.style.overflow = "hidden";
  };

  const closeLightbox = () => {
    lightbox.classList.remove("active");
    document.body.style.overflow = "";
  };

  galleryImages.forEach((img) => {
    img.addEventListener("click", () => {
      // Jeśli dodasz atrybut data-full="zdjecia/duze.jpg", otworzy pełną rozdzielczość
      const fullSrc = img.dataset.full || img.src;
      openLightbox(fullSrc, img.alt);
    });
  });

  closeBtn.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });
});