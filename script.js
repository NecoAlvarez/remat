document.addEventListener("DOMContentLoaded", () => {
  // ===========================
  // Scroll-Reveal Choreography
  // ===========================
  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );

    revealEls.forEach((el, idx) => {
      el.style.transitionDelay = `${Math.min((idx % 4) * 70, 210)}ms`;
      observer.observe(el);
    });
  }

  // ===========================
  // Shared Modal Dialog
  // ===========================
  const dialog = document.getElementById("action-dialog");
  const dialogTitle = document.getElementById("dialog-title");
  const dialogBody = document.getElementById("dialog-body");
  const dialogClose = document.getElementById("dialog-close");
  const dialogOk = document.getElementById("dialog-ok");

  function openDialog(title, message) {
    if (!dialog || !dialogTitle || !dialogBody) return;
    dialogTitle.textContent = title;
    dialogBody.textContent = message;
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    }
  }

  function closeDialog() {
    if (dialog && dialog.open) {
      dialog.close();
    }
  }

  if (dialogClose) dialogClose.addEventListener("click", closeDialog);
  if (dialogOk) dialogOk.addEventListener("click", closeDialog);
  if (dialog) {
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) closeDialog();
    });
  }

  // ===========================
  // Home Page: Material Cards -> Buy Page Filter
  // ===========================
  document.querySelectorAll(".material-card").forEach((card) => {
    const button = card.querySelector(".material-card__box");
    if (!button) return;

    button.addEventListener("click", () => {
      const category = card.dataset.product || card.dataset.category;
      if (category) {
        window.location.href = `buy.html?category=${encodeURIComponent(category)}`;
      }
    });
  });

  // ===========================
  // Buy Page: Live Search, Category Filters, Pagination & Preview
  // ===========================
  const productGrid = document.getElementById("product-grid");
  if (productGrid) {
    const searchInput = document.getElementById("product-search");
    const filterButtons = Array.from(document.querySelectorAll(".filter-pill"));
    const productCards = Array.from(productGrid.querySelectorAll(".product-card"));
    let activeFilter = "All";

    function applyProductFilters() {
      const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
      productCards.forEach((card) => {
        const category = card.dataset.category || "";
        const name = (card.dataset.name || "").toLowerCase();
        const matchesFilter = activeFilter === "All" || category === activeFilter;
        const matchesQuery = !query || name.includes(query);
        card.hidden = !(matchesFilter && matchesQuery);
      });
    }

    function setActiveFilter(category) {
      activeFilter = category;
      filterButtons.forEach((btn) => {
        const isSelected = btn.dataset.filter === category;
        btn.classList.toggle("is-active", isSelected);
        btn.setAttribute("aria-pressed", String(isSelected));
      });
      applyProductFilters();
    }

    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        setActiveFilter(btn.dataset.filter || "All");
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", applyProductFilters);
    }

    const params = new URLSearchParams(window.location.search);
    const initialCategory = params.get("category");
    if (
      initialCategory &&
      filterButtons.some((btn) => btn.dataset.filter === initialCategory)
    ) {
      setActiveFilter(initialCategory);
    }

    productCards.forEach((card) => {
      const mediaBtn = card.querySelector(".product-card__media");
      if (!mediaBtn) return;
      mediaBtn.addEventListener("click", () => {
        const title = card.querySelector(".product-card__title")?.textContent || "Material";
        const price = card.querySelector(".product-card__price")?.textContent || "";
        openDialog(
          title,
          `Listing price: ${price}. Contact the seller on ReMat to reserve this surplus ${title.toLowerCase()} material.`
        );
      });
    });

    const pageButtons = Array.from(document.querySelectorAll(".page-btn"));
    let currentPage = 1;
    const maxPage = 3;

    function updatePagination(page) {
      currentPage = page;
      pageButtons.forEach((btn) => {
        if (btn.dataset.page === "next") return;
        const isCurrent = Number(btn.dataset.page) === currentPage;
        btn.classList.toggle("is-active", isCurrent);
        if (isCurrent) {
          btn.setAttribute("aria-current", "page");
        } else {
          btn.removeAttribute("aria-current");
        }
      });
    }

    pageButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.page;
        if (target === "next") {
          updatePagination(currentPage < maxPage ? currentPage + 1 : 1);
        } else {
          updatePagination(Number(target));
        }
      });
    });
  }

  // ===========================
  // Sell Page: Seller Listing Form Submission
  // ===========================
  const sellerForm = document.getElementById("seller-listing-form");
  if (sellerForm) {
    sellerForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const email = document.getElementById("seller-email")?.value.trim();
      const material = document.getElementById("seller-material")?.value.trim();
      const quantity = document.getElementById("seller-quantity")?.value.trim();
      const price = document.getElementById("seller-price")?.value.trim();
      const delivery = document.getElementById("seller-delivery")?.value.trim();

      if (!email || !material || !quantity || !price || !delivery) {
        openDialog(
          "Missing Details",
          "Please fill in all fields (Email, Material Specification, Quantity, Price, and Pickup & Delivery Options) before submitting your listing."
        );
        return;
      }

      openDialog(
        "Listing Submitted!",
        `Thanks! Your listing for "${material}" (${quantity} @ ${price}, ${delivery}) has been queued for our quick spec and quality check. Updates will be sent to ${email}.`
      );
      sellerForm.reset();
    });
  }

  // ===========================
  // Contact Us Page: Interactive Emoji Rating Boxes
  // ===========================
  const ratingBoxes = Array.from(document.querySelectorAll(".rating-box"));
  if (ratingBoxes.length > 0) {
    ratingBoxes.forEach((box) => {
      box.addEventListener("click", () => {
        const selectedRating = Number(box.dataset.rating);
        ratingBoxes.forEach((item) => {
          const itemRating = Number(item.dataset.rating);
          const isSelected = itemRating === selectedRating;
          item.classList.toggle("is-selected", isSelected);
          item.setAttribute("aria-pressed", String(isSelected));
          item.classList.remove("is-pop");
          if (isSelected) {
            void item.offsetWidth;
            item.classList.add("is-pop");
          }
        });
      });
    });
  }
});
