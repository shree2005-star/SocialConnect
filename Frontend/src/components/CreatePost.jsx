
import { useState } from "react";
import axios from "axios";

const API = "https://socialconnect-backend-z6bi.onrender.com/api";

function CreatePost({ token, onPostCreated }) {
  const [text, setText] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be less than 5MB.");
      e.target.value = "";
      return;
    }

    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handlePost = async (e) => {
    e.preventDefault();

    if (!text.trim() && !image) {
      alert("Please add text or an image.");
      return;
    }

    const formData = new FormData();
    formData.append("text", text.trim());

    if (image) {
      formData.append("image", image);
    }

    try {
      setLoading(true);

      await axios.post(`${API}/posts`, formData, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setText("");
      setImage(null);
      setPreview("");

      e.target.reset();

      onPostCreated();

      alert("Post created successfully!");

    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Unable to create post. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="create-post" onSubmit={handlePost}>
      <h3>Create a Post ✨</h3>

      <textarea
        placeholder="What's on your mind?"
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={2000}
      />

      <div className="upload-section">
        <label htmlFor="post-image">
          📷 Add Image
        </label>

        <input
          id="post-image"
          type="file"
          accept="image/*"
          onChange={handleImageChange}
        />
      </div>

      {preview && (
        <div className="image-preview">
          <img src={preview} alt="Post preview" />

          <button
            type="button"
            onClick={() => {
              URL.revokeObjectURL(preview);
              setImage(null);
              setPreview("");
              document.getElementById("post-image").value = "";
            }}
          >
            Remove Image ✕
          </button>
        </div>
      )}

      <button type="submit" disabled={loading}>
        {loading ? "Posting..." : "Share Post"}
      </button>
    </form>
  );
}

export default CreatePost;
