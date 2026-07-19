import { API_BASE } from "./config.js";

// html output helper

function renderPosts(posts) {
  return posts
    .map(
      (post) => `<article class="postPreview">
        <strong><a href="/post.html?id=${post.id}">
          <h2>${post.title}</h2>
          </a></strong>
          <p>Date Published - ${post.datePublished}</p>
          <p>${post.content}</p>
          <p><strong>Tags:</strong> ${
            post.tags && post.tags.length > 0
              ? post.tags.map((pt) => pt.tag.name).join(", ")
              : "No tags"
          }</p>
        </article>`,
    )
    .join("");
}

function isTokenValid() {
  const token = localStorage.getItem("token");
  if (!token) return false;

  try {
    const payload = JSON.parse(atob(token.split(".")[1])); // Decode JWT payload
    return payload.exp * 1000 > Date.now(); // Check if expired
  } catch {
    return false;
  }
}

function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  location.reload();
}

document.addEventListener("DOMContentLoaded", () => {
  const resultDiv = document.getElementById("allBlogPosts");
  const createPostLink = document.getElementById("createPostLink");
  const adminPageLink = document.getElementById("adminPageLink");
  const loginStatus = document.getElementById("loginStatus");
  const logoutBtn = document.getElementById("logoutBtn");
  const signupBtn = document.getElementById("signupBtn");

  logoutBtn.addEventListener("click", logout);

  async function fetchPosts() {
    try {
      const response = await fetch(`${API_BASE}/posts`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const user = JSON.parse(localStorage.getItem("user"));
      const isLoggedIn = isTokenValid();
      const posts = await response.json();

      if (isLoggedIn) {
        loginStatus.innerHTML = `${user.username} is logged in`;
        adminPageLink.innerHTML = `<a href="/admin.html">Admin page</a>`;
        logoutBtn.hidden = false;
      } else {
        loginStatus.innerHTML = `<a href="/login.html">Login</a>`;
        signupBtn.innerHTML = `<a href="/signup.html">Signup</a>`;
        logoutBtn.hidden = true;
      }

      const userIsAdmin =
        user && (user.role === "OWNER" || user.role === "ADMIN");

      createPostLink.hidden = !userIsAdmin;
      adminPageLink.hidden = !userIsAdmin; // Hide if NOT admin
      resultDiv.innerHTML = renderPosts(posts);
    } catch (error) {
      resultDiv.innerHTML = `<p style="color: red;">Error: ${error.message}</p>`;
    }
  }

  // Fetch posts when the page loads
  fetchPosts();
});
