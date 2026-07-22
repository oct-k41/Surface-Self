// =========================
// 要素の取得
// =========================
const track = document.querySelector('.gallery-track');
const cards = document.querySelectorAll(".gallery-item"); 
const modal = document.getElementById("modal");
const filterButtons = document.querySelectorAll(".filter-btn");

let activeFilter = "all";

/* =========================
   AUTO + MANUAL HYBRID SCROLL (自動スクロール ⇔ 手動ドラッグ)
========================= */
let currentX = 0;          
let trackWidth = 0;        
let autoSpeed = 0.6;       
let isAutoPaused = false;  
let isHovering = false;    
let isDown = false;        
let isDragging = false;    
let startX = 0;            
let startCurrentX = 0;     

function updateTrackWidth() {
  if (!track) return;
  const visibleCards = Array.from(cards).filter(card => card.style.display !== 'none');
  
  if (visibleCards.length > 0) {
    const cardWidth = visibleCards[0].offsetWidth;
    const gap = 24; 
    trackWidth = (cardWidth + gap) * (visibleCards.length / 2);
  } else {
    trackWidth = track.scrollWidth / 2;
  }
}

function applyTransform() {
  track.style.transform = `translateX(${currentX}px)`;
}

function normalizeLoop() {
  if (trackWidth <= 0) return;
  while (currentX <= -trackWidth) currentX += trackWidth;
  while (currentX > 0) currentX -= trackWidth;
}

function autoScrollLoop() {
  if (track && !isAutoPaused && !isHovering && !isDown) {
    currentX -= autoSpeed;
    normalizeLoop();
    applyTransform();
  }
  requestAnimationFrame(autoScrollLoop);
}

if (track) {
  track.addEventListener("dragstart", (e) => e.preventDefault());

  updateTrackWidth();
  requestAnimationFrame(autoScrollLoop);

  window.addEventListener("resize", () => {
    updateTrackWidth();
    normalizeLoop();
  });
  
  window.addEventListener("load", () => {
    updateTrackWidth();
    normalizeLoop();
  });

  track.addEventListener("mouseenter", () => { isHovering = true; });
  track.addEventListener("mouseleave", () => { isHovering = false; });

  track.addEventListener("mousedown", (e) => {
    isDown = true;
    isDragging = false;
    startX = e.pageX;
    startCurrentX = currentX;
    track.classList.add("is-dragging");
  });

  window.addEventListener("mousemove", (e) => {
    if (!isDown) return;
    const delta = e.pageX - startX;
    if (Math.abs(delta) > 4) isDragging = true; 
    currentX = startCurrentX + delta;
    normalizeLoop();
    applyTransform();
  });

  window.addEventListener("mouseup", () => {
    if (!isDown) return;
    isDown = false;
    track.classList.remove("is-dragging");
  });

  track.addEventListener("touchstart", (e) => {
    isDown = true;
    isDragging = false;
    startX = e.touches[0].pageX;
    startCurrentX = currentX;
  }, { passive: true });

  track.addEventListener("touchmove", (e) => {
    if (!isDown) return;
    const delta = e.touches[0].pageX - startX;
    if (Math.abs(delta) > 4) isDragging = true;
    currentX = startCurrentX + delta;
    normalizeLoop();
    applyTransform();
  }, { passive: true });

  track.addEventListener("touchend", () => {
    isDown = false;
  });

  track.addEventListener("click", (e) => {
    if (isDragging) {
      e.preventDefault();
      e.stopPropagation();
    }
    isDragging = false;
  }, true); 
}

/* =========================
   FILTER FUNCTION (絞り込み処理を関数として共通化)
========================= */
function applyCategoryFilter(filterValue) {
  activeFilter = filterValue;
  const halfCount = cards.length / 2;

  // ボタンのハイライト切り替え
  filterButtons.forEach(btn => {
    if (btn.dataset.filter === filterValue) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });

  if (filterValue === "all") {
    isAutoPaused = false; 
    cards.forEach(card => {
      card.style.display = "block";
      setTimeout(() => { card.style.opacity = "1"; }, 10);
    });
    setTimeout(updateTrackWidth, 50); 
  } else {
    isAutoPaused = true;  
    cards.forEach((card, index) => {
      const pcCategory = card.dataset.category;
      if (pcCategory === filterValue && index < halfCount) {
        card.style.display = "block";
        setTimeout(() => { card.style.opacity = "1"; }, 10);
      } else {
        card.style.opacity = "0";
        setTimeout(() => { 
          if (activeFilter !== "all") {
            if (pcCategory !== activeFilter || index >= halfCount) {
              card.style.display = "none"; 
            }
          }
        }, 300);
      }
    });
    setTimeout(updateTrackWidth, 320); 
  }
}

// フィルターボタンクリックイベント
filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    applyCategoryFilter(button.dataset.filter);
  });
});

/* =========================
   MODAL DATA DISPLAY (ポップアップ表示)
========================= */
function openPCModal(dataSource) {
  if (!modal) return;
  modal.classList.add("active");

  document.getElementById("modalTitle").textContent = dataSource.dataset.name || "";
  document.getElementById("pcSubtitle").textContent = dataSource.dataset.subtitle || "";
  
  const imgElement = dataSource.querySelector("img");
  if (imgElement && imgElement.getAttribute("src")) {
    document.getElementById("modalImage").src = imgElement.getAttribute("src");
  }
  
  document.getElementById("modalCategory").textContent = dataSource.dataset.category || "";
  document.getElementById("density").textContent = dataSource.dataset.density || "";
  document.getElementById("layout").textContent = dataSource.dataset.layout || "";
  document.getElementById("color").textContent = dataSource.dataset.color || "";
  document.getElementById("motif").textContent = dataSource.dataset.motif || "";
  document.getElementById("age").textContent = dataSource.dataset.age || "";
  document.getElementById("gender").textContent = dataSource.dataset.gender || "";
  document.getElementById("years").textContent = dataSource.dataset.years || "";

  const selfTags = document.getElementById("selfTags");
  if (selfTags) {
    selfTags.innerHTML = "";
    if (dataSource.dataset.self) {
      dataSource.dataset.self.split(",").forEach(tag => {
        selfTags.innerHTML += `<span class="tag">${tag.trim()}</span>`;
      });
    }
  }

  const colorArea = document.getElementById("favoriteColor");
  if (colorArea) {
    colorArea.innerHTML = "";
    if (dataSource.dataset.favoriteColor) {
      dataSource.dataset.favoriteColor.split(",").forEach(color => {
        const cleanedColor = color.trim(); 
        if (cleanedColor) {
          colorArea.innerHTML += `<div class="color-chip" style="background: ${cleanedColor} !important;"></div>`;
        }
      });
    }
  }

  document.getElementById("favoriteSticker").textContent = dataSource.dataset.favoriteSticker || "";
  document.getElementById("commitment").textContent = dataSource.dataset.commitment || "";
  document.getElementById("analysis").textContent = dataSource.dataset.analysis || "";

  // モーダル表示時にスクロールを上部にリセット
  if (modalContent) {
    modalContent.scrollTop = 0;
    if (scrollHint) scrollHint.classList.remove("is-hidden");
  }
}

cards.forEach(card => {
  card.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    openPCModal(card);
  });
});

/* =========================
   CLOSE MODAL
========================= */
const closeBtn = document.getElementById("close");
if (closeBtn) {
  closeBtn.addEventListener("click", () => { modal.classList.remove("active"); });
}
if (modal) {
  modal.addEventListener("click", (e) => {
    if (e.target === modal) { modal.classList.remove("active"); }
  });
}

/* ==========================================
   IMAGE LIGHTBOX & SCROLL HINT (拡大表示 & スクロール誘導)
========================================== */
const modalImage = document.getElementById("modalImage");
const lightbox = document.getElementById("imageLightbox");
const lightboxImg = document.getElementById("lightboxImage");
const lightboxClose = document.getElementById("lightboxClose");
const modalContent = document.querySelector(".modal-content");

// スクロールヒント要素をモーダル内に追加
let scrollHint = document.createElement("div");
scrollHint.className = "scroll-hint";
scrollHint.innerHTML = "Scroll 🠗";
if (modalContent) {
  modalContent.appendChild(scrollHint);
}

// モーダル内の画像をクリックで拡大表示
if (modalImage && lightbox && lightboxImg) {
  modalImage.parentElement.addEventListener("click", () => {
    lightboxImg.src = modalImage.src;
    lightbox.classList.add("active");
  });
}

// ライトボックスを閉じる
function closeLightbox() {
  if (lightbox) lightbox.classList.remove("active");
}

if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
if (lightbox) {
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
}

// モーダル内のスクロール検知（スクロールしたらヒントを非表示）
if (modalContent) {
  modalContent.addEventListener("scroll", () => {
    if (modalContent.scrollTop > 40) {
      scrollHint.classList.add("is-hidden");
    } else {
      scrollHint.classList.remove("is-hidden");
    }
  });
}

/* ==========================================
   CHART.JS INITIALIZATION
========================================== */
window.addEventListener('DOMContentLoaded', () => {
  const ctx1 = document.getElementById("chart-identity")?.getContext('2d');
  if (ctx1) {
    new Chart(ctx1, {
      type: "doughnut",
      data: {
        labels: ["とてもそう思う", "ややそう思う", "全く思わない"],
        datasets: [{
          data: [41.7, 50, 8.3],
          backgroundColor: ["#ff9fc5", "#9abfff", "#e0e0e0"], 
          borderWidth: 0 
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } }
      }
    });
  }

  const ctx2 = document.getElementById("chart-color")?.getContext('2d');
  if (ctx2) {
    new Chart(ctx2, {
      type: "doughnut",
      data: {
        labels: ["はい", "どちらかというとはい", "どちらかというといいえ"],
        datasets: [{
          data: [50, 42.7, 8.3],
          backgroundColor: ["#ffdf7a", "#ffb3ba", "#baf2bb"], 
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } }
      }
    });
  }

  const ctx3 = document.getElementById("chart-layout")?.getContext('2d');
  if (ctx3) {
    new Chart(ctx3, {
      type: "doughnut",
      data: {
        labels: ["よくある", "たまにある", "あまりない", "全くない"],
        datasets: [{
          data: [33.3, 16.7, 25, 25],
          backgroundColor: ["#b2e2f2", "#f2b2e2", "#e2f2b2", "#F2C8B3" ], 
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } }
      }
    });
  }
});

/* ==========================================
   SCROLL INTERSECTION OBSERVER (ヘッダーロゴ表示切り替え)
========================================== */
const targetTitle = document.querySelector('.giant-main-title');
const headerLogo = document.querySelector('.header-logo');

if (targetTitle && headerLogo) {
  const observerOptions = {
    root: null,
    threshold: 0, 
    rootMargin: "-90px 0px 0px 0px" 
  };

  const titleObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) {
        headerLogo.classList.add('show');
      } else {
        headerLogo.classList.remove('show');
      }
    });
  }, observerOptions);

  titleObserver.observe(targetTitle);
}

/* ==========================================
   EXPLANATION CARD CLICK LINK (解説カードクリック連動)
========================================== */
const explanationCards = document.querySelectorAll(".pc-card[data-target-filter]");
const gallerySection = document.getElementById("gallery");

explanationCards.forEach(card => {
  card.addEventListener("click", () => {
    const targetFilter = card.dataset.targetFilter;
    
    if (gallerySection) {
      // ギャラリーへするするとスクロール移動
      gallerySection.scrollIntoView({ behavior: "smooth" });
    }
    
    // スクロールと同時に対応するフィルターを自動実行
    applyCategoryFilter(targetFilter);
  });
});