// Twin Cities Animal Rescue
// 1. "Find Your Best Way to Help" tool (services.html)
// 2. Contact form validation (contact.html)
// 3. Remembers the visitor's choice with localStorage

// ---------- Data ----------

// Array of objects: one for each way to help
const helpOptions = [
  {
    id: "adopt",
    title: "Adopt a Pet",
    text: "You have room for a new family member. Adopting gives a pet a permanent home.",
    steps: ["Think about what kind of pet fits your home.", "Contact us to meet a pet."]
  },
  {
    id: "foster",
    title: "Foster a Pet",
    text: "You can care for a pet for a short time while it waits for a home.",
    steps: ["Pick a quiet space for the pet.", "Contact us to join the foster program."]
  },
  {
    id: "volunteer",
    title: "Volunteer",
    text: "You can help for a few hours without taking a pet home.",
    steps: ["Choose pet care, events, or transport.", "Contact us with the days you are free."]
  }
];

// Array of objects: one rule for each field we check
const formRules = [
  {
    id: "name",
    isValid: (value) => value !== "",
    message: "Please enter your name."
  },
  {
    id: "email",
    isValid: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
    message: "Please enter a valid email, like name@example.com."
  },
  {
    id: "interest",
    isValid: (value) => value !== "",
    message: "Please choose how you want to help."
  },
  {
    id: "message",
    isValid: (value) => value.length >= 10,
    message: "Please write a message with at least 10 characters."
  }
];

const STORAGE_KEY = "helpChoice";

// ---------- Storage ----------

function saveChoice(id) {
  try {
    localStorage.setItem(STORAGE_KEY, id);
  } catch (error) {
    // Storage can be turned off. The page still works without it.
  }
}

function loadChoice() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch (error) {
    return null;
  }
}

function findOption(id) {
  return helpOptions.find((option) => option.id === id);
}

// ---------- Help tool (services.html) ----------

function showResult(option) {
  document.getElementById("result-title").textContent = option.title;
  document.getElementById("result-text").textContent = option.text;

  const list = document.getElementById("result-steps");
  list.innerHTML = "";
  option.steps.forEach((step) => {
    const item = document.createElement("li");
    item.textContent = step;
    list.appendChild(item);
  });

  document.getElementById("help-details").hidden = false;
  document.getElementById("result-hint").hidden = true;
}

function markButton(id) {
  document.querySelectorAll(".choice").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.choice === id));
  });
}

function setUpHelpTool() {
  document.querySelectorAll(".choice").forEach((button) => {
    button.addEventListener("click", () => {
      const option = findOption(button.dataset.choice);
      showResult(option);
      markButton(option.id);
      saveChoice(option.id);
    });
  });

  // Show the saved choice when the visitor comes back
  const saved = findOption(loadChoice());
  if (saved) {
    showResult(saved);
    markButton(saved.id);
  }
}

// ---------- Form validation (contact.html) ----------

function checkField(rule) {
  const field = document.getElementById(rule.id);
  const error = document.getElementById(rule.id + "-error");
  const valid = rule.isValid(field.value.trim());

  error.textContent = valid ? "" : rule.message;
  field.setAttribute("aria-invalid", String(!valid));
  return valid;
}

function handleSubmit(event) {
  // The site has no server yet, so the page never really sends the form
  event.preventDefault();

  const status = document.getElementById("form-status");
  const badRules = formRules.filter((rule) => !checkField(rule));

  if (badRules.length > 0) {
    status.textContent = "";
    document.getElementById(badRules[0].id).focus();
    return;
  }

  const name = document.getElementById("name").value.trim();
  status.textContent = "Thank you, " + name + "! Your form is complete.";
}

function fillSavedInterest() {
  const saved = findOption(loadChoice());
  if (saved) {
    document.getElementById("interest").value = saved.id;
    document.getElementById("saved-note").textContent = "We remembered your choice: " + saved.title + ".";
  }
}

function setUpForm(form) {
  // Turn off the browser's pop-up messages so ours show instead
  form.noValidate = true;
  form.addEventListener("submit", handleSubmit);

  // After an error shows, check again as the visitor fixes it
  formRules.forEach((rule) => {
    const field = document.getElementById(rule.id);
    field.addEventListener("input", () => {
      if (field.getAttribute("aria-invalid") === "true") {
        checkField(rule);
      }
    });
  });

  const interest = document.getElementById("interest");
  interest.addEventListener("change", () => {
    document.getElementById("saved-note").textContent = "";
    saveChoice(interest.value);
  });

  fillSavedInterest();
}

// ---------- Start ----------

function start() {
  if (document.getElementById("help-tool")) {
    setUpHelpTool();
  }

  const form = document.getElementById("contact-form");
  if (form) {
    setUpForm(form);
  }
}

start();
