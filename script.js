const STORAGE_KEY_THEME = "intro_theme_v1";

function $(sel, parent = document) {
  return parent.querySelector(sel);
}

function $all(sel, parent = document) {
  return Array.from(parent.querySelectorAll(sel));
}

function setTheme(theme) {
  const root = document.documentElement;
  if (theme === "light") root.setAttribute("data-theme", "light");
  else root.removeAttribute("data-theme");
  localStorage.setItem(STORAGE_KEY_THEME, theme);
  const btn = $("#themeToggle");
  if (btn) btn.setAttribute("aria-pressed", theme === "light" ? "true" : "false");
}

function getPreferredTheme() {
  const saved = localStorage.getItem(STORAGE_KEY_THEME);
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia?.("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

let toastTimer = null;
function showToast(message) {
  const toast = $("#toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 1800);
}

function buildSummaryText() {
  const lines = [
    "김민수 | 자기소개 요약",
    "",
    "- 한 줄: 사용자에게 가치 있는 서비스를 만들고 싶은 소프트웨어 개발자",
    "- 배경: 컴퓨터공학 전공, 스타트업 2년 웹 개발",
    "- 강점: 꾸준한 학습, 협업·소통, 문제 해결 지향",
    "- 단점/보완: 완벽주의 → 우선순위·완료 기준으로 균형",
    '- 생활신조: "기술은 사람을 위해 존재한다"',
    "- 경험: 교내 해커톤(지역 상권 활성화 앱) 우수상, 학회 멘토링",
    "- 포부: 문화·컨벤션 적응 → 도메인 이해·협업 성장 → 클라우드·MSA 전문성/기술 리더",
  ];
  return lines.join("\n");
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // fallback
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "true");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  }
}

function setupAccordionSingleOpen() {
  const accRoot = document.querySelector("[data-accordion]");
  if (!accRoot) return;
  const allDetails = $all("details", accRoot);
  allDetails.forEach((d) => {
    d.addEventListener("toggle", () => {
      if (!d.open) return;
      allDetails.forEach((other) => {
        if (other !== d) other.open = false;
      });
    });
  });
}

function setupActiveNav() {
  const links = $all('.nav__link[href^="#"]');
  if (links.length === 0) return;

  const idToLink = new Map(
    links
      .map((a) => {
        const id = a.getAttribute("href")?.slice(1);
        return id ? [id, a] : null;
      })
      .filter(Boolean),
  );

  const sections = Array.from(idToLink.keys())
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const setActive = (id) => {
    links.forEach((a) => a.classList.remove("is-active"));
    const link = idToLink.get(id);
    if (link) link.classList.add("is-active");
  };

  const obs = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible?.target?.id) setActive(visible.target.id);
    },
    { root: null, threshold: [0.2, 0.35, 0.5], rootMargin: "-10% 0px -70% 0px" },
  );

  sections.forEach((s) => obs.observe(s));
}

function main() {
  $("#year").textContent = String(new Date().getFullYear());

  setTheme(getPreferredTheme());

  document.addEventListener(
    "pointermove",
    (e) => {
      const x = Math.round((e.clientX / window.innerWidth) * 1000) / 10;
      const y = Math.round((e.clientY / window.innerHeight) * 1000) / 10;
      document.body.style.setProperty("--mx", `${x}%`);
      document.body.style.setProperty("--my", `${y}%`);
    },
    { passive: true },
  );

  $("#themeToggle")?.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    const next = current === "light" ? "dark" : "light";
    setTheme(next);
    showToast(next === "light" ? "라이트 테마로 전환" : "다크 테마로 전환");
  });

  $("#copySummary")?.addEventListener("click", async () => {
    const ok = await copyText(buildSummaryText());
    showToast(ok ? "요약을 복사했습니다" : "복사에 실패했습니다");
  });

  setupAccordionSingleOpen();
  setupActiveNav();
}

document.addEventListener("DOMContentLoaded", main);
