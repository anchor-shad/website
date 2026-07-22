const demoPopup = document.querySelector("#demoPopup");
const checkoutBtn = document.querySelector("#checkoutBtn");
const closePopup = document.querySelector("#closePopup");

const popupViews = [...document.querySelectorAll(".popup-view")];
const popupMain = document.querySelector("#popupMain");
const popupSimilar = document.querySelector("#popupSimilar");
const popupFriction = document.querySelector("#popupFriction");
const popupSuccess = document.querySelector("#popupSuccess");

const holdButton = document.querySelector("#holdButton");
const holdProgress = document.querySelector("#holdProgress");
const holdHint = document.querySelector("#holdHint");

let holdTimer = null;

function showView(view) {
  popupViews.forEach((item) => {
    item.classList.remove("active-view");
  });

  view.classList.add("active-view");
}

function openAnchor() {
  showView(popupMain);

  demoPopup.classList.add("open");
  demoPopup.setAttribute("aria-hidden", "false");

  setTimeout(() => {
    closePopup.focus();
  }, 220);
}

function closeAnchor() {
  demoPopup.classList.remove("open");
  demoPopup.setAttribute("aria-hidden", "true");

  checkoutBtn.focus();
}

function showSuccess(title, text) {
  document.querySelector("#successTitle").textContent = title;
  document.querySelector("#successText").textContent = text;

  showView(popupSuccess);
}

checkoutBtn.addEventListener("click", openAnchor);

closePopup.addEventListener("click", closeAnchor);

document.querySelector("#similarBtn").addEventListener("click", () => {
  showView(popupSimilar);
});

document.querySelector("#continuePurchase").addEventListener("click", () => {
  showView(popupFriction);
});

document.querySelector("#pausePurchase").addEventListener("click", () => {
  showSuccess(
    "Anchored for 24 hours.",
    "The hoodie is saved to your Anchor list. We’ll check in tomorrow."
  );
});

document.querySelector("#useMine").addEventListener("click", () => {
  showSuccess(
    "You chose what you own.",
    "Anchor closed the checkout and brought an older hoodie back into rotation."
  );
});

document.querySelectorAll("[data-back]").forEach((button) => {
  button.addEventListener("click", () => {
    showView(popupMain);
  });
});

document.querySelector("#resetDemo").addEventListener("click", () => {
  showView(popupMain);
});

function startHold(event) {
  event.preventDefault();

  if (holdTimer) {
    return;
  }

  holdButton.classList.add("holding");
  holdHint.textContent = "Keep holding…";

  holdTimer = window.setTimeout(() => {
    holdButton.classList.remove("holding");
    holdProgress.style.width = "100%";
    holdHint.textContent = "Purchase continued intentionally";

    holdTimer = null;

    window.setTimeout(() => {
      holdProgress.style.width = "";

      showSuccess(
        "Choice confirmed.",
        "You completed the pause and chose to continue with the purchase."
      );
    }, 350);
  }, 3000);
}

function cancelHold() {
  if (!holdTimer) {
    return;
  }

  window.clearTimeout(holdTimer);
  holdTimer = null;

  holdButton.classList.remove("holding");
  holdProgress.style.width = "";
  holdHint.textContent = "Hold for 3 seconds";
}

["pointerdown", "keydown"].forEach((eventName) => {
  holdButton.addEventListener(eventName, (event) => {
    if (
      eventName === "keydown" &&
      !["Enter", " "].includes(event.key)
    ) {
      return;
    }

    startHold(event);
  });
});

[
  "pointerup",
  "pointerleave",
  "pointercancel",
  "keyup",
  "blur"
].forEach((eventName) => {
  holdButton.addEventListener(eventName, cancelHold);
});

document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    demoPopup.classList.contains("open")
  ) {
    closeAnchor();
  }
});

document.querySelectorAll("[data-open-anchor]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector("#demo").scrollIntoView({
      behavior: "smooth"
    });

    window.setTimeout(openAnchor, 650);
  });
});

document.querySelectorAll("[data-scroll-demo]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector("#demo").scrollIntoView({
      behavior: "smooth"
    });

    window.setTimeout(openAnchor, 650);
  });
});

/* Scroll-controlled How It Works section */

const howSteps = [
  ...document.querySelectorAll(".how-scroll-step")
];

const howPanels = [
  ...document.querySelectorAll(".how-panel")
];

const howActiveLine = document.querySelector(
  ".how-scroll-line-active"
);

let activeHowIndex = 0;
let howTicking = false;

function setHowStep(index) {
  if (!howSteps.length) {
    return;
  }

  const safeIndex = Math.max(
    0,
    Math.min(index, howSteps.length - 1)
  );

  activeHowIndex = safeIndex;

  howSteps.forEach((step, stepIndex) => {
    step.classList.toggle(
      "is-active",
      stepIndex === safeIndex
    );
  });

  howPanels.forEach((panel, panelIndex) => {
    panel.classList.toggle(
      "is-active",
      panelIndex === safeIndex
    );
  });

  const activeStep = howSteps[safeIndex];
  const activeInner = activeStep.querySelector(
    ".how-scroll-step-inner"
  );

  if (howActiveLine && activeInner) {
    howActiveLine.style.top = `${activeStep.offsetTop}px`;
    howActiveLine.style.height =
      `${activeInner.offsetHeight}px`;
  }
}

function updateHowFromScroll() {
  if (!howSteps.length) {
    return;
  }

  const targetY = window.innerHeight * 0.46;

  let closestIndex = 0;
  let closestDistance = Number.POSITIVE_INFINITY;

  howSteps.forEach((step, index) => {
    const rect = step.getBoundingClientRect();

    const stepCenter =
      rect.top + Math.min(rect.height * 0.35, 90);

    const distance = Math.abs(stepCenter - targetY);

    if (distance < closestDistance) {
      closestDistance = distance;
      closestIndex = index;
    }
  });

  if (closestIndex !== activeHowIndex) {
    setHowStep(closestIndex);
  }
}

function requestHowUpdate() {
  if (howTicking) {
    return;
  }

  howTicking = true;

  window.requestAnimationFrame(() => {
    updateHowFromScroll();
    howTicking = false;
  });
}

if (howSteps.length) {
  setHowStep(0);

  window.addEventListener(
    "scroll",
    requestHowUpdate,
    { passive: true }
  );

  window.addEventListener("resize", () => {
    setHowStep(activeHowIndex);
    requestHowUpdate();
  });
}