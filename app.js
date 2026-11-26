document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-year]").forEach((element) => {
    element.textContent = new Date().getFullYear();
  });

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reducedMotion && "IntersectionObserver" in window) {
    const revealGroups = [
      ".section-heading",
      ".service-card",
      ".trust-grid > div",
      ".statement-inner",
      ".track-promo-inner",
      ".service-detail",
      ".tracking-layout",
      ".contact-layout"
    ];
    const revealElements = document.querySelectorAll(revealGroups.join(", "));
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });

    document.body.classList.add("reveal-enabled");
    revealElements.forEach((element) => {
      element.classList.add("scroll-reveal");
      observer.observe(element);
    });

    document.querySelectorAll(".service-cards, .trust-grid").forEach((group) => {
      group.querySelectorAll(".scroll-reveal").forEach((element, index) => {
        element.style.setProperty("--reveal-delay", `${Math.min(index, 3) * 90}ms`);
      });
    });
  }

  const menuToggle = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".site-nav");
  if (menuToggle && navigation) {
    menuToggle.addEventListener("click", () => {
      const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isExpanded));
      menuToggle.setAttribute("aria-label", isExpanded ? "Abrir menú" : "Cerrar menú");
      navigation.classList.toggle("is-open", !isExpanded);
    });
  }

  const quoteForm = document.querySelector("#quote-form");
  if (quoteForm) {
    const fields = [...quoteForm.querySelectorAll("input, select, textarea")];
    const touchedFields = new Set();
    const getFieldError = (field) => quoteForm.querySelector(`#${field.name}-error`);

    const updateFieldValidation = (field) => {
      const error = getFieldError(field);
      if (!error) return field.checkValidity();

      let message = "";
      if (field.validity.valueMissing) {
        message = field.type === "checkbox"
          ? "Necesitamos tu autorización para continuar."
          : "Completa este campo para continuar.";
      } else if (field.validity.typeMismatch && field.type === "email") {
        message = "Escribe un correo válido, por ejemplo nombre@empresa.com.";
      } else if (field.validity.tooShort) {
        message = field.name === "message"
          ? "Cuéntanos un poco más (mínimo 10 caracteres)."
          : "Escribe al menos 2 caracteres.";
      } else if (field.name === "passengers" && (field.validity.rangeUnderflow || field.validity.stepMismatch)) {
        message = "Ingresa un número entero de personas mayor que cero.";
      } else if (!field.validity.valid) {
        message = "Revisa la información ingresada.";
      }

      field.setAttribute("aria-invalid", String(Boolean(message)));
      error.textContent = message;
      return !message;
    };

    fields.forEach((field) => {
      const validateIfTouched = () => {
        if (touchedFields.has(field)) updateFieldValidation(field);
      };
      field.addEventListener("blur", () => {
        touchedFields.add(field);
        updateFieldValidation(field);
      });
      field.addEventListener("input", validateIfTouched);
      field.addEventListener("change", validateIfTouched);
    });

    quoteForm.addEventListener("submit", (event) => {
      event.preventDefault();
      fields.forEach((field) => touchedFields.add(field));
      const invalidFields = fields.filter((field) => !updateFieldValidation(field));
      if (invalidFields.length) {
        invalidFields[0].focus();
        return;
      }

      const name = new FormData(quoteForm).get("name");
      const result = document.querySelector("#quote-result");
      result.className = "form-result is-success quote-confirmation";
      result.textContent = "";
      const icon = document.createElement("span");
      icon.className = "confirmation-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = "✓";
      const content = document.createElement("div");
      content.className = "confirmation-copy";
      const title = document.createElement("strong");
      title.textContent = `¡Gracias, ${name}!`;
      const message = document.createElement("span");
      message.textContent = "El formulario se validó correctamente en esta demostración. Aún no se envió a Zuarez.";
      const note = document.createElement("small");
      note.textContent = "Para recibir respuesta, conecta el formulario a un servicio de atención.";
      content.append(title, message, note);
      const restart = document.createElement("button");
      restart.className = "confirmation-restart";
      restart.type = "button";
      restart.textContent = "Enviar otra solicitud";
      restart.addEventListener("click", () => {
        quoteForm.reset();
        fields.forEach((field) => {
          touchedFields.delete(field);
          field.removeAttribute("aria-invalid");
          const error = getFieldError(field);
          if (error) error.textContent = "";
        });
        result.className = "form-result";
        result.textContent = "";
        quoteForm.querySelector("#name").focus();
      });
      result.append(icon, content, restart);
      quoteForm.reset();
    });
  }

  const trackingForm = document.querySelector("#tracking-form");
  if (trackingForm) {
    trackingForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!trackingForm.reportValidity()) return;
      const code = new FormData(trackingForm).get("trackingCode").trim().toUpperCase();
      const result = document.querySelector("#tracking-result");
      const shipments = {
        "SUZ-2048": {
          status: "En ruta a la faena",
          currentStep: 1,
          description: "El traslado de personal va en camino hacia la faena minera.",
          updatedAt: "Hoy, 10:30",
          steps: ["Registro de demostración", "Hoy, 10:30", "Pendiente"]
        },
        "SUZ-7310": {
          status: "Traslado finalizado",
          currentStep: 2,
          description: "El traslado de personal figura como finalizado en la faena.",
          updatedAt: "Ayer, 16:15",
          steps: ["Registro de demostración", "Ayer, 12:00", "Ayer, 16:15"]
        }
      };
      const shipment = shipments[code];
      result.className = shipment ? "form-result is-success tracking-card" : "form-result is-error";
      result.textContent = "";
      if (!shipment) {
        result.textContent = "No encontramos ese código en esta demostración. Revisa que esté bien escrito o contáctanos para recibir ayuda.";
        return;
      }

      const summary = document.createElement("div");
      summary.className = "tracking-summary";
      const heading = document.createElement("div");
      heading.className = "tracking-heading";
      const title = document.createElement("strong");
      title.textContent = shipment.status;
      const trackingCode = document.createElement("span");
      trackingCode.className = "tracking-code";
      trackingCode.textContent = code;
      heading.append(title, trackingCode);
      const description = document.createElement("span");
      description.className = "tracking-description";
      description.textContent = shipment.description;
      const updatedAt = document.createElement("small");
      updatedAt.className = "tracking-updated";
      updatedAt.textContent = `Última actualización de demostración · ${shipment.updatedAt}`;
      summary.append(heading, description, updatedAt);

      const stepLabels = ["Punto de encuentro", "En ruta", "Llegada a faena"];
      const timeline = document.createElement("ol");
      timeline.className = "tracking-timeline";
      timeline.setAttribute("aria-label", "Etapas del traslado de demostración");
      shipment.steps.forEach((stepTime, index) => {
        const step = document.createElement("li");
        step.className = "tracking-step";
        if (index < shipment.currentStep) {
          step.classList.add("is-complete");
        } else if (index === shipment.currentStep) {
          step.classList.add("is-current");
          step.setAttribute("aria-current", "step");
        } else {
          step.classList.add("is-upcoming");
        }

        const marker = document.createElement("span");
        marker.className = "tracking-step-marker";
        marker.setAttribute("aria-hidden", "true");
        marker.textContent = index < shipment.currentStep ? "✓" : String(index + 1);
        const details = document.createElement("span");
        details.className = "tracking-step-details";
        const label = document.createElement("strong");
        label.textContent = stepLabels[index];
        const time = document.createElement("small");
        time.textContent = stepTime;
        details.append(label, time);
        step.append(marker, details);
        timeline.append(step);
      });

      const demoNotice = document.createElement("small");
      demoNotice.className = "tracking-demo-notice";
      demoNotice.textContent = "Estados y horarios de ejemplo; no corresponden a un traslado real.";
      result.append(summary, timeline, demoNotice);
    });
  }
});
