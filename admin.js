import { API_BASE } from "./config.js";

function displayPosts(posts) {
  return posts
    .map(
      (post) => `<article class="postPreview">
          <strong><a href="/post.html?id=${post.id}">
          <h2>${post.title}</h2>
          </a></strong>
          <p>Date published - ${post.datePublished}</p>
          <button class="togglePublish" data-post-id="${post.id}" data-published="${post.published}">
            ${post.published ? "Unpublish" : "Publish"}
          </button>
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

document.addEventListener("DOMContentLoaded", () => {
  const allPostsAdmin = document.getElementById("allPostsAdmin");

  async function fetchPostsAdmin() {
    alert("calling fetchpostsAdmin");
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        alert("Please login to create a post. ok");
        return;
      }
      const response = await fetch(`${API_BASE}/posts/all`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      // const user = JSON.parse(localStorage.getItem("user"));

      const posts = await response.json();
      console.table(posts);
      allPostsAdmin.innerHTML = displayPosts(posts);
    } catch (error) {
      allPostsAdmin.innerHTML = `<p style="color: red;">Error: ${error.message}</p>`;
    }
    // handlePublishToggle();
  }

  // async function handlePublishToggle() {
  // const allPostsAdmin = document.getElementById("allPostsAdmin");
  // allPostsAdmin.addEventListener("click", handlePublishToggleClick);

  async function handlePublishToggleClick(e) {
    console.log("handlePublishToggleClick fired"); // ← ADD THIS

    if (!e.target.classList.contains("togglePublish")) {
      return;
    }
    e.preventDefault();

    const postId = parseInt(e.target.dataset.postId);
    const published = e.target.dataset.published;

    console.log("published = " + published);

    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please login to publish/unpublish a post. ok");
      return;
    }
    const user = JSON.parse(localStorage.getItem("user"));

    if (user.role !== "OWNER" && user.role !== "ADMIN") {
      alert(
        "Sorry you need to be an administrator to publish/unpublish this post",
      );
      return;
    }
    // alert as a check
    alert(e.target.dataset.postId);

    try {
      alert("hooyoo");
      const response = await fetch(`${API_BASE}/posts/${postId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ published: published, postId: postId }),
      });

      console.log("Response status:", response.status); // ← ADD THIS
      console.log("Response ok:", response.ok); // ← ADD THIS
      if (!response.ok) {
        const errorText = await response.text(); // ← ADD THIS
        console.log("Error response body:", errorText);
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      alert("yoohoo");
      fetchPostsAdmin();
    } catch (error) {
      console.error("Error publishing/unpublishing a post:", error);
    }
  }
  // }
  allPostsAdmin.addEventListener("click", handlePublishToggleClick);

  fetchPostsAdmin();
});
