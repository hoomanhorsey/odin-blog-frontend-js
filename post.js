document.addEventListener("DOMContentLoaded", () => {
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
        <div class="commentsBody">${
          post.comments && post.comments.length > 0
            ? post.comments
                .map(
                  (cmt) =>
                    `<div class="comment">
                  <strong>${cmt.author.username}</strong> - ${cmt.dateCreated} 
                  <p class="comment-content"> 
              ${cmt.content} </p>
                    <button class="delete-comment" data-comment-id="${cmt.id}"
                    data-author="${cmt.author.username}">
                    Delete
                    </button>
                    </div>`,
                )
                .join("\n")
            : "No comments yet"
        }</div>
    <div>
    <form id="commentForm" method="post" action="/posts/${post.id}/comments" >  
    <label for="content">Post a comment</label>
    <br>
    <textarea id="content" name="content"></textarea>
    <br>
    <input type="submit" value="Post comment">
    </form> </div>
    `;

    const user = JSON.parse(localStorage.getItem("user"));
    handleCommentForm(post.id);
    handleDeleteComment(post.id, user);
  }

  async function handleDeleteComment(postId, user) {
    const commentsBody = document.querySelector(".commentsBody");
    commentsBody.addEventListener("click", handleDeleteCommentClick);

    async function handleDeleteCommentClick(e) {
      if (!e.target.classList.contains("delete-comment")) {
        return;
      }
      e.preventDefault();

      const commentId = e.target.dataset.commentId;
      const author = e.target.dataset.author;
      const token = localStorage.getItem("token");

      if (!token) {
        alert("Please login to delete a comment. ok");
        return;
      }
      if (
        author !== user.username &&
        user.role !== "OWNER" &&
        user.role !== "ADMIN" &&
        user.role !== "MODERATOR"
      ) {
        alert(
          "Sorry you need to be the author  of the comment or an administrator to delete this comment",
        );
        return;
      }

      try {
        const response = await fetch(
          `http://localhost:3000/posts/${postId}/comments/${commentId}`,
          {
            method: "DELETE",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          },
        );
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const result = await response.json();
        console.log("Comment deleted");
        fetchPost();
      } catch (error) {
        alert("Please login to delete a comment");
        console.error("Error posting comment:", error);
      }
    }
  }

  async function handleCommentForm(postId) {
    const commentForm = document.getElementById("commentForm");
    commentForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const content = document.getElementById("content").value;
      const token = localStorage.getItem("token");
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
        alert("Plese login to post a comment");
        console.error("Error posting comment:", error);
      }
    });
  }

  fetchPost();
});
