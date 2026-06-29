const WHATSAPP_NUMBER = "";
const MAPS_BRANCH_1 =
  "https://maps.app.goo.gl/KUhVaM5LtmDjahCU6";
const MAPS_BRANCH_2 = "https://maps.app.goo.gl/M6bZAPGoF9ozAcV96";
const DEFAULT_WHATSAPP_MESSAGE =
  "Hola, quiero consultar por los calzados disponibles en Calzados Vergara.";

const navbar = document.querySelector(".navbar");
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const whatsappLinks = document.querySelectorAll("[data-whatsapp]");
const mapLinks = document.querySelectorAll("[data-map-branch]");
const contactForm = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");
const sectionNavLinks = Array.from(
  document.querySelectorAll('.nav-link[href^="#"]:not([data-whatsapp])')
);
const pageSections = sectionNavLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);
let activeScrollTicking = false;

function buildWhatsappUrl(message = DEFAULT_WHATSAPP_MESSAGE) {
  const cleanNumber = WHATSAPP_NUMBER.replace(/\D/g, "");
  const encodedMessage = encodeURIComponent(message);
  const numberPath = cleanNumber ? `/${cleanNumber}` : "";
  return `https://wa.me${numberPath}?text=${encodedMessage}`;
}

function closeMenu() {
  if (!menuToggle || !navLinks) return;

  menuToggle.setAttribute("aria-expanded", "false");
  navLinks.classList.remove("open");
}

function updateNavbarState() {
  if (!navbar) return;

  navbar.classList.toggle("is-scrolled", window.scrollY > 12);
}

function getNavbarOffset() {
  return (navbar?.offsetHeight || 0) + 14;
}

function setActiveNav(sectionId) {
  sectionNavLinks.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === `#${sectionId}`);
  });
}

function getCurrentSectionId() {
  const checkPoint = window.scrollY + getNavbarOffset() + window.innerHeight * 0.22;
  let currentSectionId = pageSections[0]?.id || "inicio";

  pageSections.forEach((section) => {
    if (section.offsetTop <= checkPoint) {
      currentSectionId = section.id;
    }
  });

  const nearBottom =
    window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;

  if (nearBottom && pageSections.length) {
    currentSectionId = pageSections[pageSections.length - 1].id;
  }

  return currentSectionId;
}

function updateActiveNavFromScroll() {
  setActiveNav(getCurrentSectionId());
}

function handleWindowScroll() {
  updateNavbarState();

  if (activeScrollTicking) return;

  activeScrollTicking = true;
  window.requestAnimationFrame(() => {
    updateActiveNavFromScroll();
    activeScrollTicking = false;
  });
}

function scrollToSection(sectionId) {
  const section = document.getElementById(sectionId);
  if (!section) return;

  const top =
    sectionId === "inicio"
      ? 0
      : section.getBoundingClientRect().top + window.scrollY - getNavbarOffset();

  window.scrollTo({
    top: Math.max(top, 0),
    behavior: "smooth",
  });
}

updateNavbarState();
updateActiveNavFromScroll();
window.addEventListener("scroll", handleWindowScroll, { passive: true });
window.addEventListener("resize", handleWindowScroll);
window.addEventListener("load", handleWindowScroll);

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";

    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    navLinks.classList.toggle("open", !isOpen);
  });

  navLinks.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      closeMenu();
    }
  });
}

sectionNavLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    const sectionId = link.getAttribute("href").slice(1);

    event.preventDefault();
    setActiveNav(sectionId);
    closeMenu();
    scrollToSection(sectionId);
  });
});

whatsappLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();

    const message = link.dataset.message || DEFAULT_WHATSAPP_MESSAGE;
    window.open(buildWhatsappUrl(message), "_blank", "noopener,noreferrer");
  });
});

mapLinks.forEach((link) => {
  const branch = link.dataset.mapBranch;
  const url = branch === "1" ? MAPS_BRANCH_1 : MAPS_BRANCH_2;

  link.href = url || "#";
  link.target = "_blank";
  link.rel = "noopener noreferrer";
});

if (contactForm) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(contactForm);
    const name = String(formData.get("name") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const message = String(formData.get("message") || "").trim();
    const phoneText = phone ? ` Mi WhatsApp es ${phone}.` : "";

    if (!name || !message) {
      if (formStatus) {
        formStatus.textContent = "Completá tu nombre y mensaje para enviar la consulta.";
      }
      return;
    }

    if (formStatus) {
      formStatus.textContent = "";
    }

    const whatsappMessage = `Hola, soy ${name}.${phoneText} Quiero consultar: ${message}`;

    window.open(buildWhatsappUrl(whatsappMessage), "_blank", "noopener,noreferrer");
    contactForm.reset();
  });
}
