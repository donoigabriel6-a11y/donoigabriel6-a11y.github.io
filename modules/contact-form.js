// Contact interactions - email copy, terminal typing effect

export function initContactForm() {
  // Email copy functionality
  const emailLink = document.querySelector('a[href^="mailto:"]');
  if (emailLink) {
    emailLink.addEventListener("click", (e) => {
      e.preventDefault();
      const email = "grfn@proton.me";
      navigator.clipboard.writeText(email).then(() => {
        showToast("Email copied to clipboard!", "success");
      }).catch(() => {
        window.location.href = "mailto:" + email;
      });
    });
  }

  // Terminal typing effect for the last line
  const cursorLine = document.querySelector(".cursor-blink");
  if (cursorLine) {
    const commands = [
      "_",
      "gh repo clone donoigabriel6-a11y/ProsperoBlox_",
      "cargo build --release_",
      "git push origin main_",
      "_"
    ];
    let cmdIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    function typeEffect() {
      const currentCmd = commands[cmdIndex];
      
      if (!isDeleting) {
        cursorLine.textContent = currentCmd.slice(0, charIndex + 1);
        charIndex++;
        
        if (charIndex === currentCmd.length) {
          isDeleting = true;
          setTimeout(typeEffect, 1500);
          return;
        }
      } else {
        cursorLine.textContent = currentCmd.slice(0, charIndex - 1);
        charIndex--;
        
        if (charIndex === 0) {
          isDeleting = false;
          cmdIndex = (cmdIndex + 1) % commands.length;
        }
      }
      
      const speed = isDeleting ? 50 : 80;
      setTimeout(typeEffect, speed);
    }

    setTimeout(typeEffect, 2000);
  }

  // Toast notification system
  function showToast(message, type = "info") {
    document.querySelectorAll(".toast").forEach((t) => t.remove());

    const toast = document.createElement("div");
    toast.className = "toast " + type;
    toast.setAttribute("role", "alert");
    toast.setAttribute("aria-live", "polite");

    const icons = {
      success: '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="var(--color-success)" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
      error: '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="var(--color-error)" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
      info: '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
    };

    toast.innerHTML = (icons[type] || icons.info) + " <span class=\"toast-message\">" + message + "</span>";

    document.body.appendChild(toast);

    requestAnimationFrame(() => {
      toast.classList.add("show");
    });

    setTimeout(() => {
      toast.classList.remove("show");
      setTimeout(() => toast.remove(), 300);
    }, 4000);

    toast.addEventListener("click", () => {
      toast.classList.remove("show");
      setTimeout(() => toast.remove(), 300);
    });
  }

  if (!document.getElementById("toast-styles")) {
    const style = document.createElement("style");
    style.id = "toast-styles";
    style.textContent = "@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } } @keyframes fadeIn { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }";
    document.head.appendChild(style);
  }
}
