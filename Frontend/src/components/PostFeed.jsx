
import { useEffect, useState } from "react";
import axios from "axios";

const API = "https://socialconnect-backend-z6bi.onrender.com/api";
const SERVER = "http://localhost:5000";

function PostFeed({ token, currentUser }) {
  const [posts, setPosts] = useState([]);
  const [comments, setComments] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPosts = async () => {
    try {
      setError("");
      const res = await axios.get(`${API}/posts`);
      setPosts(res.data);
    } catch (error) {
      console.error("Unable to load posts", error);
      setError("Unable to load posts. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleLike = async (id) => {
    try {
      await axios.post(
        `${API}/posts/${id}/like`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      await fetchPosts();
    } catch (error) {
      alert(error.response?.data?.message || "Like failed");
    }
  };

  const handleComment = async (id) => {
    const text = comments[id]?.trim();

    if (!text) {
      alert("Please enter a comment.");
      return;
    }

    try {
      await axios.post(
        `${API}/posts/${id}/comment`,
        { text },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setComments((prev) => ({
        ...prev,
        [id]: ""
      }));

      await fetchPosts();
    } catch (error) {
      alert(error.response?.data?.message || "Comment failed");
    }
  };

  if (loading) {
    return (
      <div className="feed">
        <h2>Latest Posts 🌍</h2>
        <p className="feed-message">Loading posts...</p>
      </div>
    );
  }

  return (
    <div className="feed">
      <h2>Latest Posts 🌍</h2>

      {error && (
        <div className="empty-feed">
          <p>{error}</p>
          <button onClick={fetchPosts}>Try Again</button>
        </div>
      )}

      {!error && posts.length === 0 && (
        <div className="empty-feed">
          <h3>🌍 No Posts Yet!</h3>
          <p>Be the first to share something with the community.</p>
        </div>
      )}

      {!error && posts.map((post) => {
        const currentUserId = currentUser._id || currentUser.id;

        const liked = post.likes.some((item) => {
          const likedUserId =
            typeof item === "object" ? item._id || item.id : item;

          return String(likedUserId) === String(currentUserId);
        });

        return (
          <div className="post-card" key={post._id}>
            <h3>👤 {post.username}</h3>

            <p className="post-date">
              {new Date(post.createdAt).toLocaleString()}
            </p>

            {post.text && <p className="post-text">{post.text}</p>}

            {post.image && (
              <img
                className="post-image"
                src={
                  post.image.startsWith("http")
                    ? post.image
                    : `${SERVER}${post.image}`
                }
                alt="Post"
              />
            )}

            <div className="post-actions">
              <button
                className={liked ? "liked" : ""}
                onClick={() => handleLike(post._id)}
              >
                {liked ? "❤️ Liked" : "🤍 Like"}
              </button>

              <span>❤️ {post.likes.length} Likes</span>
              <span>💬 {post.comments.length} Comments</span>
            </div>

            <div className="comment-section">
              <input
                type="text"
                placeholder="Write a comment..."
                value={comments[post._id] || ""}
                onChange={(e) =>
                  setComments((prev) => ({
                    ...prev,
                    [post._id]: e.target.value
                  }))
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleComment(post._id);
                  }
                }}
              />

              <button onClick={() => handleComment(post._id)}>
                Comment
              </button>
            </div>

            {post.comments.map((comment, index) => (
              <div className="comment" key={comment._id || index}>
                <strong>{comment.username}</strong>
                <span> {comment.text}</span>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}

export default PostFeed;
