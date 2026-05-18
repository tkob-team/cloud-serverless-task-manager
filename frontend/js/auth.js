(function () {
  const form = document.getElementById("loginForm");
  const status = document.getElementById("loginStatus");

  if (!form) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    status.textContent = "Cognito login wiring is pending.";
  });
})();
