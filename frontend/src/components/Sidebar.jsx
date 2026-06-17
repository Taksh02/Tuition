import { Link } from "react-router-dom";

function Sidebar() {

  const logout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  return (
    <div className="w-64 min-h-screen bg-gradient-to-b from-blue-900 to-blue-700 text-white">

      <h1 className="text-2xl font-bold mb-8">
        Dhyan Coaching
      </h1>

      {/* ONLY ADMIN MENU */}
      <ul className="space-y-4">

        <li><Link to="/">Dashboard</Link></li>
        <li><Link to="/students">Students</Link></li>
        <li><Link to="/fees">Fees</Link></li>
        <li><Link to="/batches">Batches</Link></li>
        <li><Link to="/notice">Notice</Link></li>

      </ul>

      <button
        onClick={logout}
        className="mt-10 bg-red-500 px-4 py-2 rounded w-full"
      >
        Logout
      </button>

    </div>
  );
}

export default Sidebar;