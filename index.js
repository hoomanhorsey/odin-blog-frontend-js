const resultDiv = document.getElementById("allBlogPosts");
const createPostBtn = document.getElementById("createPostBtn");

async function fetchPosts() {
  try {
    const response = await fetch("http://localhost:3000/posts");

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const user = JSON.parse(localStorage.getItem("user"));

    const posts = await response.json();

    const userIsAdmin = user.role === "OWNER" || user.role === "ADMIN";

    createPostBtn.innerHTML = userIsAdmin
      ? `<a href="/newpost.html"> Create New Post</a>`
      : "";

    resultDiv.innerHTML = posts
      .map(
        (post) => `<article class="postPreview">
<strong><a href="/post.html?id=${post.id}">
<h2>${post.title}</h2>
</a></strong>
<p>${post.datePublished}</p>
<p>${post.content}</p>
<p><strong>Tags:</strong> ${
          post.tags && post.tags.length > 0
            ? post.tags.map((pt) => pt.tag.name).join(", ")
            : "No tags"
        }</p>
</article>`,
      )
      .join("");
  } catch (error) {
    resultDiv.innerHTML = `<p style="color: red;">Error: ${error.message}</p>`;
  }
}

// Fetch posts when the page loads
fetchPosts();
