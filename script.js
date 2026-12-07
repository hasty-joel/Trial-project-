const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-navigation");

if (menuToggle && navigation) {
  const closeMenu = () => {
    menuToggle.setAttribute("aria-expanded", "false");
    navigation.classList.remove("is-open");
  };

  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    navigation.classList.toggle("is-open", !isExpanded);
  });

  navigation.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
    }
  });
}

const serviceResults = Array.from(document.querySelectorAll(".service-result"));
const filterButtons = Array.from(document.querySelectorAll(".filter-chip"));
const directoryInput = document.querySelector("#directory-filter");
const resultCount = document.querySelector("#directory-count");
const noResults = document.querySelector("#no-results");
const searchStatus = document.querySelector("#search-status");
let activeCategory = "all";

function filterServices() {
  if (!directoryInput || !resultCount || !noResults) {
    return;
  }

  const query = directoryInput.value.trim().toLowerCase();
  let visibleCount = 0;

  serviceResults.forEach((service) => {
    const categoryMatches = activeCategory === "all" || service.dataset.category === activeCategory;
    const searchableText = `${service.textContent} ${service.dataset.search || ""}`.toLowerCase();
    const queryMatches = query === "" || searchableText.includes(query);
    const isVisible = categoryMatches && queryMatches;

    service.hidden = !isVisible;
    if (isVisible) {
      visibleCount += 1;
    }
  });

  resultCount.textContent = `${visibleCount} ${visibleCount === 1 ? "service" : "services"}`;
  noResults.hidden = visibleCount > 0;
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.filter || "all";
    filterButtons.forEach((filterButton) => {
      const isActive = filterButton === button;
      filterButton.classList.toggle("is-active", isActive);
      filterButton.setAttribute("aria-pressed", String(isActive));
    });
    filterServices();
  });
});

if (directoryInput) {
  directoryInput.addEventListener("input", filterServices);
}

const careSearchForm = document.querySelector("#care-search-form");
const careSearchInput = document.querySelector("#care-search");

if (careSearchForm && careSearchInput && directoryInput) {
  careSearchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    directoryInput.value = careSearchInput.value;
    activeCategory = "all";
    filterButtons.forEach((button) => {
      const isActive = button.dataset.filter === "all";
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });
    filterServices();
    document.querySelector("#service-directory")?.scrollIntoView({ behavior: "smooth" });
    if (searchStatus) {
      searchStatus.textContent = `${resultCount?.textContent || "Services"} shown in the directory below.`;
    }
  });
}

document.querySelectorAll("[data-service-link]").forEach((link) => {
  link.addEventListener("click", () => {
    if (directoryInput) {
      directoryInput.value = link.dataset.serviceLink || "";
      activeCategory = "all";
      filterButtons.forEach((button) => {
        const isActive = button.dataset.filter === "all";
        button.classList.toggle("is-active", isActive);
        button.setAttribute("aria-pressed", String(isActive));
      });
      filterServices();
    }
  });
});

filterServices();

const year = document.querySelector("#current-year");
if (year) {
  year.textContent = String(new Date().getFullYear());
}

const quickAskToggle = document.querySelector(".quick-ask-toggle");
const quickAskPanel = document.querySelector("#quick-ask-panel");
const quickAskClose = document.querySelector(".quick-ask-close");
const quickAskForm = document.querySelector("#quick-ask-form");
const quickAskInput = document.querySelector("#quick-ask-input");
const quickAskMessages = document.querySelector("#quick-ask-messages");

if (quickAskToggle && quickAskPanel && quickAskClose && quickAskForm && quickAskInput && quickAskMessages) {
  const doctorRecords = Array.from(document.querySelectorAll(".doctor-card")).map((card) => ({
    name: card.querySelector("h3")?.textContent.trim() || "",
    specialty: card.querySelector(".doctor-specialty")?.textContent.trim() || ""
  }));
  const serviceRecords = Array.from(document.querySelectorAll(".service-result")).map((service) => ({
    name: service.querySelector("strong")?.textContent.trim() || "",
    searchableText: `${service.textContent} ${service.dataset.search || ""}`.toLowerCase()
  }));
  const phoneActions = Array.from(document.querySelectorAll('.footer-contact-methods a[href^="tel:"]')).map((link) => {
    const number = link.querySelector("span:last-child")?.textContent.replace("CALL US", "").trim() || "";
    return { href: link.getAttribute("href") || "", label: `Call ${number}` };
  });
  const emailLink = document.querySelector('.footer-contact-methods a[href^="mailto:"]');
  const emailAction = emailLink
    ? { href: emailLink.getAttribute("href") || "", label: "Email the hospital" }
    : null;
  const contactActions = [...phoneActions, ...(emailAction ? [emailAction] : [])];
  const directionsLink = document.querySelector("#locations .inline-link");

  const setQuickAskOpen = (isOpen, restoreFocus = false) => {
    quickAskPanel.hidden = !isOpen;
    quickAskToggle.setAttribute("aria-expanded", String(isOpen));
    if (isOpen) {
      quickAskInput.focus();
    } else if (restoreFocus) {
      quickAskToggle.focus();
    }
  };

  const appendQuickAskMessage = (text, sender, actions = []) => {
    const message = document.createElement("div");
    message.className = `quick-ask-message ${sender}`;

    const paragraph = document.createElement("p");
    paragraph.textContent = text;
    message.append(paragraph);

    if (actions.length > 0) {
      const actionList = document.createElement("div");
      actionList.className = "quick-ask-actions";
      actions.forEach((action) => {
        const link = document.createElement("a");
        link.href = action.href;
        link.textContent = action.label;
        if (action.external) {
          link.target = "_blank";
          link.rel = "noopener noreferrer";
        }
        actionList.append(link);
      });
      message.append(actionList);
    }

    quickAskMessages.append(message);
    quickAskMessages.scrollTop = quickAskMessages.scrollHeight;
  };

  const getQuickAskAnswer = (question) => {
    const query = question.toLowerCase().replace(/\s+/g, " ");
    const contactReply = {
      text: "You can call Ntinda Hospital or email the team using these contact options.",
      actions: contactActions
    };

    if (/medical emergency|emergency right now|can't breathe|cannot breathe|difficulty breathing|chest pain|stroke|uncontrolled bleeding|seizure|severe allergic reaction/.test(query)) {
      return {
        text: "This website assistant is not monitored for emergencies and cannot provide medical advice. For immediate help, go to the nearest emergency department."
      };
    }

    if (/medical advice|diagnos|what should i do|treat my|symptoms?|my pain|my fever|should i take|i (?:have|feel|am experiencing).*(?:pain|fever|bleeding|unwell|sick)/.test(query)) {
      return {
        text: "I can only help with information on this website, not symptoms, diagnoses, or treatment advice. Please contact a qualified healthcare professional."
      };
    }

    if (/appointment|book a|booking|schedule/.test(query)) {
      return {
        text: "Online booking is not available on this website yet. You can ask about a doctor or contact the hospital to enquire about an appointment.",
        actions: [
          { href: "#doctors", label: "Browse doctors" },
          ...contactActions
        ]
      };
    }

    if (/contact|phone|telephone|call the|email/.test(query)) {
      return contactReply;
    }

    if (/visiting hours|opening hours|business hours|open now/.test(query)) {
      return {
        text: "Current visiting and opening hours are not listed on this website. Please contact the hospital to confirm.",
        actions: contactActions
      };
    }

    if (/24\s*[-]?\s*(hour|hours|hr|hrs)|around the clock/.test(query)) {
      return {
        text: "The website lists a 24-hour service. Contact the hospital directly for details.",
        actions: contactActions
      };
    }

    if (/where|address|directions|google maps|map|kigowa|kampala|location/.test(query)) {
      const actions = [{ href: "#locations", label: "View location map" }];
      if (directionsLink) {
        actions.push({ href: directionsLink.href, label: "Get Google Maps directions", external: true });
      }
      return {
        text: "Ntinda Hospital Limited is located on Ntinda Kigowa Road in Kampala, Uganda.",
        actions
      };
    }

    const matchedDoctor = doctorRecords.find((doctor) => {
      const name = doctor.name.toLowerCase().replace(/^(dr|sr)\s+/, "");
      return name && query.includes(name);
    });
    if (matchedDoctor) {
      return {
        text: `${matchedDoctor.name} is listed on the website under ${matchedDoctor.specialty.toLowerCase()}.`,
        actions: [{ href: "#doctors", label: "View doctor directory" }]
      };
    }

    if (/doctor|doctors|clinician|specialist|nurse|surgeon/.test(query)) {
      const listing = doctorRecords.map((doctor) => `${doctor.name} (${doctor.specialty.toLowerCase()})`).join("; ");
      return {
        text: `Doctors listed on this website: ${listing}. Contact the hospital to confirm current availability.`,
        actions: [{ href: "#doctors", label: "View doctor directory" }]
      };
    }

    if (/portal|billing|bill|insurance|records|price|cost|parking|interpreter/.test(query)) {
      return {
        text: "Those patient-resource details are not provided on this website yet. Please contact the hospital to confirm the information you need.",
        actions: contactActions
      };
    }

    if (/service|services|specialt|maternity|pregnan|antenatal|postnatal|neonatal|pediatric|paediatric|surgery|physiotherapy|dental|immuni[sz]ation|emergency/.test(query)) {
      const ignoredTerms = new Set(["what", "which", "does", "do", "are", "is", "and", "the", "for", "can", "you", "how", "find", "list", "listed", "available", "offer", "offers", "provide", "provided", "services", "service", "specialty", "specialties", "specialities", "hospital", "about", "include", "includes", "care", "medical", "health"]);
      const terms = query.split(/[^a-z0-9]+/).filter((term) => term.length > 2 && !ignoredTerms.has(term));
      const matches = serviceRecords.filter((service) => terms.some((term) => service.searchableText.includes(term)));
      const relevantServices = matches.length > 0 ? matches : serviceRecords.slice(0, 7);
      if (matches.length === 0 && terms.some((term) => !["care", "medical", "health"].includes(term))) {
        return {
          text: "I couldn't find that specific service in the website directory. Contact the hospital to confirm whether it is available.",
          actions: [
            { href: "#service-directory", label: "Browse listed services" },
            ...contactActions
          ]
        };
      }
      return {
        text: `Services listed on this website include: ${relevantServices.map((service) => service.name).join(", ")}. Please contact the hospital to confirm availability.`,
        actions: [{ href: "#service-directory", label: "Browse service directory" }]
      };
    }

    if (/hello|hi\b|help|what can you do/.test(query)) {
      return {
        text: "I can help you find doctors, listed services, contact details, 24-hour service information, patient resources, and directions. I can't provide medical advice."
      };
    }

    return {
      text: "I couldn't find an answer to that on this website. Try asking about doctors, services, appointments, contact details, patient resources, or directions.",
      actions: contactActions
    };
  };

  const sendQuickAskQuestion = (question) => {
    const trimmedQuestion = question.trim();
    if (!trimmedQuestion) {
      return;
    }
    appendQuickAskMessage(trimmedQuestion, "user");
    quickAskInput.value = "";
    const answer = getQuickAskAnswer(trimmedQuestion);
    appendQuickAskMessage(answer.text, "assistant", answer.actions || []);
    quickAskInput.focus();
  };

  quickAskToggle.addEventListener("click", () => {
    setQuickAskOpen(quickAskPanel.hidden);
  });
  quickAskClose.addEventListener("click", () => setQuickAskOpen(false, true));
  quickAskForm.addEventListener("submit", (event) => {
    event.preventDefault();
    sendQuickAskQuestion(quickAskInput.value);
  });
  quickAskPanel.querySelector(".quick-ask-suggestions")?.addEventListener("click", (event) => {
    if (event.target instanceof Element) {
      const suggestion = event.target.closest("[data-quick-ask]");
      if (suggestion instanceof HTMLButtonElement) {
        sendQuickAskQuestion(suggestion.dataset.quickAsk || suggestion.textContent || "");
      }
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !quickAskPanel.hidden) {
      setQuickAskOpen(false, true);
    }
  });
}
