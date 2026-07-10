document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("loginFormId");
  const errorDiv = document.getElementById("errorMessage");

  form.addEventListener("submit", async (event) => {
    event.preventDefault(); // Prevent default form submission (page reload)
    errorDiv.style.display = "none"; // Clear previous errors

    // Get input values
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    try {
      // Send POST request to the login endpoint
      const response = await fetch("http://localhost:3000/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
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

      // Handle successful login (e.g., store token, redirect)
      console.log("Login successful:", data);
      localStorage.setItem("token", data.token); // Example: store auth token
      localStorage.setItem("user", JSON.stringify(data.user));
      window.location.href = "/";
    } catch (error) {
      // Handle errors
      errorDiv.textContent = "Network error. Please try again.";
      errorDiv.style.display = "block";
      console.error("Error:", error);
    }
  });
});
