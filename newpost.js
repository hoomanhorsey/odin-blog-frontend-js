import { API_BASE } from "./config.js";

document.addEventListener("DOMContentLoaded", () => {
  const postSubmitBtn = document.getElementById("postSubmitBtn");

  const newPostForm = document.getElementById("newPostForm");

  newPostForm.addEventListener("submit", (event) => {
    event.preventDefault();
    alert("its being called");
    // get input values

    const formData = new FormData(event.target); // e.target is the form
    const title = formData.get("title");
    const content = formData.get("content");
    const tags = formData.get("tags");

    // alert(tagArray);
    handleNewPostSubmission(title, content, tags);
  });

  async function handleNewPostSubmission(title, content, tags) {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        alert("Please login to create a post. ok");
        return;
      }
      console.log(title, content, tags);
      const response = await fetch(`${API_BASE}/posts`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title, content, tags }),
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();
      console.log("Post created:", data);
    } catch (error) {
      console.error(error);
    }
  }
});
