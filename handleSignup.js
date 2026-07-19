import { API_BASE } from "./config.js";

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("signupFormId");
  const errorDiv = document.getElementById("errorMessage");

  form.addEventListener("submit", async (event) => {
    event.preventDefault(); // Prevent default form submission (page reload)
    errorDiv.style.display = "none"; // Clear previous errors

    // Get input values

    const formData = new FormData(form);
    const username = formData.get("username");
    const email = formData.get("email");
    const password = formData.get("password");
    try {
      // Send POST request to the login endpoint
      const response = await fetch(`${API_BASE}/auth/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, email, password }),
      });

      // Parse the JSON response
      const data = await response.json();

      // Handle error
      if (!response.ok) {
        // Display server error message
        const errorMessage =
          data.message || data.errors?.[0]?.msg || "Login failed";
        errorDiv.textContent = errorMessage;
        errorDiv.style.display = "block";
        return;
      }

      // Handle successful signup ( redirect)
      console.log("Signup successful:", data);
      //   localStorage.setItem("token", data.token); // Example: store auth token
      //   localStorage.setItem("user", JSON.stringify(data.user));
      alert("Thank you for signing up. Please login");
      window.location.href = "/";
    } catch (error) {
      // Handle errors
      errorDiv.textContent = "Network error. Please try again.";
      errorDiv.style.display = "block";
      console.error("Error:", error);
    }
  });
});
