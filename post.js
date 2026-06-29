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
    console.table(post);

    postBody.innerHTML = `<h2> <strong>${post.title}</strong></h2>
    <p>${post.datePublished} </p>
    <p> ${post.content} </p>
    <h3>Comments</h3>
    <div>
    <form method="post" action=/posts/${post.id}/comment> 
    <label for="comment">Post a comment</label>
    <br>
    <textarea name="comment">   </textarea>
    <br>
    <input type="submit">
    </form> </div>
    `;
  }
  fetchPost();
});
