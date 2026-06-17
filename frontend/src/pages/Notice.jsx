import { useEffect, useState } from "react";
import api from "../services/api";

function Notice() {
  const [notices, setNotices] = useState([]);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [batch, setBatch] = useState("");

  useEffect(() => {
    fetchNotices();
  }, []);

  // Fetch all notices
  const fetchNotices = async () => {
    try {
      const res = await api.get("/notices");
      setNotices(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  // Add notice + send WhatsApp batch wise
  const addNotice = async () => {
    if (!title || !message || !batch) {
      alert("Please fill all fields");
      return;
    }

    try {
      // Save notice in database
      await api.post("/notices", {
        title,
        message,
        batch,
      });

      // Send WhatsApp notice to selected batch students
      await api.post("/send-notice-batch", {
        title,
        message,
        batch,
      });

      alert("Notice Sent Successfully");

      setTitle("");
      setMessage("");
      setBatch("");

      fetchNotices();
    } catch (error) {
      console.log(error);
      alert("Failed to send notice");
    }
  };

  // Delete notice
  const deleteNotice = async (id) => {
    try {
      await api.delete(`/notices/${id}`);
      fetchNotices();
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="bg-gray-100 min-h-screen p-6">
      <h1 className="text-3xl font-bold mb-6">
        Notice Management
      </h1>

      {/* Form */}
      <div className="bg-white p-6 rounded shadow mb-6">
        <div className="grid md:grid-cols-2 gap-4">

          <input
            type="text"
            placeholder="Notice Title"
            className="border p-3 rounded"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <select
            className="border p-3 rounded"
            value={batch}
            onChange={(e) => setBatch(e.target.value)}
          >
            <option value="">Select Batch</option>
            <option value="Morning Batch">Morning Batch</option>
            <option value="Afternoon Batch">Afternoon Batch</option>
            <option value="Evening Batch">Evening Batch</option>
          </select>

          <textarea
            placeholder="Notice Message"
            className="border p-3 rounded md:col-span-2"
            rows="4"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />

        </div>

        <button
          onClick={addNotice}
          className="bg-blue-600 text-white px-4 py-2 rounded mt-4"
        >
          Send Notice
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded shadow overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-blue-900 text-white">
              <th className="p-3">Title</th>
              <th className="p-3">Batch</th>
              <th className="p-3">Message</th>
              <th className="p-3">Date & Time</th>
              <th className="p-3">Action</th>
            </tr>
          </thead>

          <tbody>
            {notices.length > 0 ? (
              notices.map((notice) => (
                <tr key={notice.id} className="border-b">
                  <td className="p-3">{notice.title}</td>
                  <td className="p-3">{notice.batch}</td>
                  <td className="p-3">{notice.message}</td>
                  <td className="p-3">
  <div className="flex flex-col">
    <span className="font-semibold text-blue-700">
      {new Date(notice.created_at).toLocaleDateString("en-IN")}
    </span>

    <span className="text-xs text-gray-500">
      {new Date(notice.created_at).toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      })}
    </span>
  </div>
</td>
                  <td className="p-3">
                    <button
                      onClick={() => deleteNotice(notice.id)}
                      className="bg-red-500 text-white px-3 py-1 rounded"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="text-center p-4">
                  No Notices Found
                </td>
              </tr>
            )}
          </tbody>

        </table>
      </div>
    </div>
  );
}

export default Notice;