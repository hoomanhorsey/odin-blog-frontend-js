addEventListener("DOMContentLoaded", () => {
  console.log("loaded!");

  console.log(window.location.href);
  console.log(window.location.search);

  async function fetchPost() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    const postBody = document.getElementById("postBody");

    const response = await fetch(`http://localhost:3000/posts/${id}`);

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const post = await response.json();

    postBody.innerHTML = `<h2> <strong>${post.title}</strong></h2>
    <p>${post.datePublished} </p>
    <p> ${post.content} </p>
    <p><strong>Tags:</strong> ${
      post.tags && post.tags.length > 0
        ? post.tags.map((pt) => pt.tag.name).join(", ")
        : "No tags"
    }</p>
    <h2>Comments</h2>
        <p>${
          post.comments && post.comments.length > 0
            ? post.comments
                .map(
                  (cmt) =>
                    `<div class="comment">
                  <strong>${cmt.author.username}</strong> - ${cmt.dateCreated} 
                  <p class="comment-content"> 
              ${cmt.content} </p></div>`,
                )
                .join(", ")
            : "No comments yet"
        }</p>
    <div>
    <form id="commentForm" method="post" action="/posts/${post.id}/comments" >  
    <label for="content">Post a comment</label>
    <br>
    <textarea id="content" name="content"></textarea>
    <br>
    <input type="submit" value="Post comment">
    </form> </div>
    `;

    handleCommentForm(post.id);
    console.table(post);
  }

  async function handleCommentForm(postId) {
    const commentForm = document.getElementById("commentForm");

    commentForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const content = document.getElementById("content").value;

      console.log(content);
      const token = localStorage.getItem("token");
      console.log(token);
      try {
        const response = await fetch(
          `http://localhost:3000/posts/${postId}/comments`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ content }),
          },
        );

        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const result = await response.json();
        alert("Comment Posted");
        fetchPost();
      } catch (error) {
        console.error("Error posting comment:", error);
      }
    });
  }

  fetchPost();
});
