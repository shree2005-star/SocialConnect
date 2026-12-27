
import { useState } from "react";
import Login from "./components/Login";
import Signup from "./components/Signup";
import CreatePost from "./components/CreatePost";
import PostFeed from "./components/PostFeed";
import "./App.css";

function App() {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      return null;
    }
  });

  const [token, setToken] = useState(
    () => localStorage.getItem("token") || ""
  );

  const [page, setPage] = useState("login");
  const [refresh, setRefresh] = useState(0);

  const handleLogin = (data) => {
  if (!data.user || !data.token) {
    alert("Login response is incomplete");
    return;
  }

  localStorage.setItem("user", JSON.stringify(data.user));
  localStorage.setItem("token", data.token);

  setUser(data.user);
  setToken(data.token);
  setPage("home");
};

  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");

    setUser(null);
    setToken("");
    setPage("login");
  };

  if (!user || !token) {
    return page === "signup" ? (
      <Signup goLogin={() => setPage("login")} />
    ) : (
      <Login
        onLogin={handleLogin}
        goSignup={() => setPage("signup")}
      />
    );
  }

  return (
    <div className="app">
      <nav className="navbar">
        <h2>SocialConnect 🌐</h2>

        <div>
          <span>Welcome, {user.username}</span>
          <button onClick={logout}>Logout</button>
        </div>
      </nav>

      <main className="main-content">
        <CreatePost
          token={token}
          onPostCreated={() => setRefresh((r) => r + 1)}
        />

        <PostFeed
          key={refresh}
          token={token}
          currentUser={user}
        />
      </main>
    </div>
  );
}

export default App;
