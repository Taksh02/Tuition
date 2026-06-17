import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Login() {

  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const login = async () => {
    try {
      const res = await api.post("/login", {
        username,
        password
      });

      if (res.data.success) {

        // ✅ STORE DATA
        localStorage.setItem("loggedIn", "true");
        localStorage.setItem("role", res.data.role);
        localStorage.setItem("username", res.data.username);

        console.log("LOGIN SUCCESS:", res.data);

        // ✅ REDIRECT PROPERLY
        if (res.data.role === "admin") {
          navigate("/");
        } else if (res.data.role === "student") {
          navigate("/student-dashboard");
        } else {
          alert("Invalid Role");
        }

      } else {
        alert("Invalid Credentials");
      }

    } catch (error) {
      console.error("LOGIN ERROR:", error);
      alert("Login Failed");
    }
  };

  return (
    <div className="flex justify-center items-center h-screen bg-gray-100">

      <div className="bg-white p-6 rounded-lg shadow-lg w-96">

        <h2 className="text-3xl font-bold text-center mb-6">
          ERP Login
        </h2>

        <input
          type="text"
          className="border p-3 w-full mb-4 rounded"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />

        <input
          type="password"
          className="border p-3 w-full mb-4 rounded"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          onClick={login}
          className="bg-blue-600 text-white w-full p-3 rounded hover:bg-blue-700"
        >
          Login
        </button>

      </div>

    </div>
  );
}

export default Login;