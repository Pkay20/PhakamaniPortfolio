// ---------- Helpers ----------
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const MY_EMAIL = "nyawosephakamani@gmail.com";
// ---------- Footer year ----------
$("#year").textContent = new Date().getFullYear();
// ---------- Mobile menu ----------
const navLinks = $("#nav-links");
const menuBtn = $("#menu-toggle");
function setMenu(open) {
navLinks.classList.toggle("open", open);
menuBtn.classList.toggle("open", open);
menuBtn.setAttribute("aria-expanded", open);
menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
menuBtn.addEventListener("click", () => setMenu(!navLinks.classList.contains("open")));
$$(".nav-links a").forEach(a => a.addEventListener("click", () => setMenu(false)));
// ---------- Dark / light mode (remembered, defaults to device setting) ----------
const themeBtn = $("#theme-toggle");
function applyTheme(dark) {
document.body.classList.toggle("dark", dark);
// The moon/sun icons are switched with CSS; here we only update the accessible label.
themeBtn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
themeBtn.setAttribute("title", dark ? "Switch to light mode" : "Switch to dark mode");
}
let saved = null;
try { saved = localStorage.getItem("theme"); } catch (e) {}
const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
applyTheme(saved ? saved === "dark" : prefersDark);
themeBtn.addEventListener("click", () => {
const dark = !document.body.classList.contains("dark");
applyTheme(dark);
try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch (e) {}
});
// ---------- Typing effect ----------
const roles = [
"Software Developer",
"Junior .NET Developer",
"Full-Stack Web Developer",
"Database Developer",
"Fast Learner"
]; // <-- edit these to change the typing effect
const typedEl = $("#typed-role");
let roleIndex = 0, charIndex = 0, deleting = false;
function type() {
const word = roles[roleIndex];
typedEl.textContent = word.slice(0, charIndex);
if (!deleting && charIndex < word.length) {
charIndex++;
setTimeout(type, 90);
} else if (!deleting) {
deleting = true;
setTimeout(type, 1400);
} else if (charIndex > 0) {
charIndex--;
setTimeout(type, 45);
} else {
deleting = false;
roleIndex = (roleIndex + 1) % roles.length;
setTimeout(type, 300);
}
}
type();
// ---------- Scroll reveal + animated counters ----------
function animateCount(el) {
const target = +el.dataset.target;
const suffix = el.dataset.suffix || "";
const step = Math.max(1, Math.ceil(target / 50));
let current = 0;
const timer = setInterval(() => {
current += step;
if (current >= target) { current = target; clearInterval(timer); }
el.textContent = current + suffix;
}, 30);
}
const observer = new IntersectionObserver(entries => {
entries.forEach(entry => {
if (!entry.isIntersecting) return;
entry.target.classList.add("visible");
$$(".count", entry.target).forEach(animateCount);
observer.unobserve(entry.target);
});
}, { threshold: 0.15 });
$$(".reveal").forEach(sec => observer.observe(sec));
// ---------- Active nav link + back-to-top ----------
const sections = $$("main section[id]");
const backBtn = $("#back-to-top");
window.addEventListener("scroll", () => {
const pos = window.scrollY + 130;
sections.forEach(sec => {
const link = $(`.nav-links a[href="#${sec.id}"]`);
if (!link) return;
link.classList.toggle("active", pos >= sec.offsetTop && pos < sec.offsetTop + sec.offsetHeight);
});
backBtn.classList.toggle("show", window.scrollY > 400);
});
backBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
// ---------- Project filter ----------
$$(".filter").forEach(btn => {
btn.addEventListener("click", () => {
$$(".filter").forEach(b => b.classList.remove("active"));
btn.classList.add("active");
const type = btn.dataset.filter;
$$(".card").forEach(card => {
card.classList.toggle("hide", type !== "all" && card.dataset.category !== type);
});
});
});
// ---------- Help dialog ----------
const helpBtn = $("#help-btn");
const helpModal = $("#help-modal");
let lastFocus = null;
function openHelp() {
lastFocus = document.activeElement;
helpModal.hidden = false;
$("#help-close").focus();
}
function closeHelp() {
helpModal.hidden = true;
if (lastFocus) lastFocus.focus();
}
helpBtn.addEventListener("click", openHelp);
$("#help-close").addEventListener("click", closeHelp);
$("#help-ok").addEventListener("click", closeHelp);
$("#help-contact").addEventListener("click", closeHelp);
helpModal.addEventListener("click", e => { if (e.target === helpModal) closeHelp(); });
document.addEventListener("keydown", e => {
if (e.key === "Escape" && !helpModal.hidden) closeHelp();
});
// ---------- Contact form: validate, then open the visitor's email app ----------
const form = $("#contact-form");
const statusEl = $("#form-status");
form.addEventListener("submit", e => {
e.preventDefault();
const nameEl = $("#name"), emailEl = $("#email"), msgEl = $("#message");
let valid = true;
[nameEl, emailEl, msgEl].forEach(f => {
const ok = f.value.trim() !== "" &&
(f.type !== "email" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value));
f.classList.toggle("error", !ok);
if (!ok) valid = false;
});
if (!valid) {
statusEl.textContent = "Please fill in all fields correctly.";
statusEl.className = "fail";
return;
}
const subject = encodeURIComponent("Portfolio enquiry from " + nameEl.value.trim());
const body = encodeURIComponent(
msgEl.value.trim() + "\n\n" + nameEl.value.trim() + "\n" + emailEl.value.trim()
);
window.location.href = `mailto:${MY_EMAIL}?subject=${subject}&body=${body}`;
statusEl.textContent = "Opening your email app. If nothing opens, email me directly at " + MY_EMAIL + ".";
statusEl.className = "ok";
form.reset();
});