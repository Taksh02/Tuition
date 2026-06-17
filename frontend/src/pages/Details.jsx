import { useEffect, useState } from "react";
import StudentSidebar from "../components/StudentSidebar";
import api from "../services/api";

function Details() {
  const [student, setStudent] = useState(null);

  useEffect(() => {
    loadStudent();
  }, []);

  const loadStudent = async () => {
    const username = localStorage.getItem("username");

    const res = await api.get("/students");

    const found = res.data.find(
      (s) =>
        s.username?.toLowerCase() ===
        username?.toLowerCase()
    );

    setStudent(found);
  };

  return (
    <div className="flex bg-gray-100 min-h-screen">

      <StudentSidebar />

      <div className="flex-1 p-6">

        <h1 className="text-3xl font-bold mb-6">
          Student Details
        </h1>

        <div className="bg-white p-6 rounded shadow">

          <p><b>Name:</b> {student?.name}</p>
          <p><b>Mobile:</b> {student?.mobile}</p>
          <p><b>Batch:</b> {student?.batch}</p>
          <p><b>Username:</b> {student?.username}</p>

        </div>

      </div>

    </div>
  );
}

export default Details;