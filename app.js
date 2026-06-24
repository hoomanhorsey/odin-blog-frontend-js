const resultDiv = document.getElementById("allBlogPosts");

async function fetchPosts() {
  try {
    const response = await fetch("http://localhost:3000/posts");

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const posts = await response.json();

    resultDiv.innerHTML =
      "<ul>" +
      posts
        .map(
          (
            post,
          ) => `<li><strong>${post.title}</strong>: ${post.content} ||  ${post.dateCreated} || ID: ${post.id}
          </li>`,
        )
        .join("") +
      "</ul>";

    console.table(posts);
  } catch (error) {
    resultDiv.innerHTML = `<p style="color: red;">Error: ${error.message}</p>`;
  }
}

// Fetch posts when the page loads
fetchPosts();
