import Sidebar from "../components/Sidebar";
import { Outlet } from "react-router-dom";

function AdminLayout() {
  return (
    <div className="flex">

      {/* ONLY ONE SIDEBAR */}
      <Sidebar />

      <div className="flex-1 p-6 bg-gray-100 min-h-screen">
        <Outlet />
      </div>

    </div>
  );
}

export default AdminLayout;