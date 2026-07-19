import { API_BASE } from "./config.js";
// html output helper

function renderCommentForm(postId) {
  return `<form id="commentForm">
    <label for="content">Post a comment</label>
    <br>
    <textarea id="content" name="content"></textarea>
    <br>
    <input type="submit" value="Post comment">
  </form>`;
}

function renderComment(cmt) {
  return `<div class="comment">
    <strong>${cmt.author.username}</strong> - ${cmt.dateCreated}
    <p class="comment-content">${cmt.content}</p>
    <button class="delete-comment" data-comment-id="${cmt.id}" data-author="${cmt.author.username}">
      Delete
    </button>
  </div>`;
}

function renderCommentsList(comments) {
  return comments && comments.length > 0
    ? comments.map((cmt) => renderComment(cmt)).join("\n")
    : "No comments yet";
}

function renderTags(tags) {
  return tags && tags.length > 0
    ? tags.map((pt) => pt.tag.name).join(", ")
    : "No tags";
}

function teditButton(post) {
  return `<button class="edit-post" data-post-id="${post.id}">
      Edit Post
    </button>`;
}

function editButton(post, user) {
  return user.role === "OWNER" || user.role === "ADMIN"
    ? `<button id="editPostBtn" class="edit-post" data-post-id="${post.id}">
      Edit Post 
    </button>`
    : "";
}

function renderEditForm(post) {
  return `<div id="editPostForm" class="edit-form hidden">
    <h3>Edit Post</h3>
    <form id="postEditForm">
      <label for="editTitle">Title</label>
      <input type="text" id="editTitle" name="editTitle" value="${post.title}" required>
      
      <label for="editContent">Content</label>
      <textarea id="editContent" name="editContent" required>${post.content}</textarea>
      
      <label for="editTags">Tags</label>
      <input type="text" id="editTags" name="editTags" value="${renderTags(post.tags)}">
      
      <button type="submit">Save Changes</button>
      <button type="button" id="cancelEdit">Cancel</button>
    </form>
  </div>`;
}

function renderPost(post, user) {
  return `<h2><strong>${post.title}</strong></h2>
    <p>${editButton(post, user)}  </p>
    <p>${post.datePublished}</p>
    <p>${post.content}</p>
    <p><strong>Tags:</strong> ${renderTags(post.tags)}</p>

    ${user && (user.role === "OWNER" || user.role === "ADMIN") ? renderEditForm(post) : ""}

    <h2>Comments</h2>
    <div class="commentsBody">${renderCommentsList(post.comments)}</div>
    <div>${renderCommentForm(post.id)}</div>
  `;
}

document.addEventListener("DOMContentLoaded", () => {
  async function handleCommentForm(postId) {
    const commentForm = document.getElementById("commentForm");
    commentForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const content = document.getElementById("content").value;
      const token = localStorage.getItem("token");
      try {
        const response = await fetch(`${API_BASE}/posts/${postId}/comments`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ content }),
        });
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        alert("Comment Posted");
        commentForm.reset(); // clears the form

        fetchPost();
      } catch (error) {
        alert("Please login to post a comment");
        console.error("Error posting comment:", error);
      }
    });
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
          "Sorry you need to be the author of the comment or an administrator to delete this comment",
        );
        return;
      }
      try {
        const response = await fetch(
          `${API_BASE}/posts/${postId}/comments/${commentId}`,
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
        console.log("Comment deleted");
        fetchPost();
      } catch (error) {
        alert("Please login to delete a comment");
        console.error("Error deleting comment:", error);
      }
    }
  }

  function handleEditPost(postId) {
    const editBtn = document.getElementById("editPostBtn");
    const editForm = document.getElementById("editPostForm");
    const cancelBtn = document.getElementById("cancelEdit");
    const postEditForm = document.getElementById("postEditForm");

    if (!editBtn) return;

    editBtn.addEventListener("click", () => {
      editForm.classList.remove("hidden");
      editBtn.style.display = "none";
    });

    cancelBtn.addEventListener("click", () => {
      editForm.classList.add("hidden");
      editBtn.style.display = "inline";
    });

    postEditForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const token = localStorage.getItem("token");

      const formData = new FormData(postEditForm);
      const data = {
        title: formData.get("editTitle"),
        content: formData.get("editContent"),
        tags: formData.get("editTags"),
      };
      console.log("TITLE" + data.title);
      try {
        const response = await fetch(`${API_BASE}/posts/${postId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(data),
        });

        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }

        alert("Post updated");
        editForm.classList.add("hidden");
        editBtn.style.display = "inline";
        fetchPost();
      } catch (error) {
        alert("Error updating post");
        console.error("Error:", error);
      }
    });
  }

  async function fetchPost() {
    try {
      const params = new URLSearchParams(window.location.search);
      const id = params.get("id");
      const postBody = document.getElementById("postBody");
      const response = await fetch(`${API_BASE}/posts/${id}`);

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      const post = await response.json();

      const user = JSON.parse(localStorage.getItem("user"));
      if (!user) {
        console.warn("User not logged in, skipping delete handler setup");
        return;
      }

      postBody.innerHTML = renderPost(post, user);

      handleCommentForm(post.id);
      handleDeleteComment(post.id, user);
      handleEditPost(post.id);
    } catch (error) {
      console.error("Error fetching post:", error);
      document.getElementById("postBody").innerHTML =
        `<p style="color: red;">Error loading post</p>`;
    }
  }

  fetchPost();
});
