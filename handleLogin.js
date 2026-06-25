console.log("handleLogin.js loaded");

const form = document.getElementById("loginFormId");
form.addEventListener("submit", async (event) => {
  console.log("submit on form was clicked");

  event.preventDefault(); // Prevent default form submission (page reload)

  // Get input values
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  console.log(email);
  alert(email);

  try {
    // Send POST request to the login endpoint
    const response = await fetch("http://localhost:3000/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    // Check if the response was successful
    if (!response.ok) {
      throw new Error(`Login failed: ${response.status}`);
    }

    // Parse the JSON response
    const data = await response.json();

    // Handle successful login (e.g., store token, redirect)
    console.log("Login successful:", data);
    // localStorage.setItem('token', data.token); // Example: store auth token
    // window.location.href = '/'; // Example: redirect to home
  } catch (error) {
    // Handle errors
    console.error("Error:", error);
  }
});
