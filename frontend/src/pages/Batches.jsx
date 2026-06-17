import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Batches() {
  const [students, setStudents] = useState([]);
  const [batchName, setBatchName] = useState("");
  const [batches, setBatches] = useState([]);

  const navigate = useNavigate();

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await api.get("/students");

      setStudents(response.data);

      const uniqueBatches = [
        ...new Set(
          response.data
            .map((s) => s.batch)
            .filter((batch) => batch)
        ),
      ];

      setBatches(uniqueBatches);
    } catch (error) {
      console.log(error);
    }
  };

  const addBatch = () => {
    if (!batchName.trim()) return;

    if (!batches.includes(batchName.trim())) {
      setBatches([...batches, batchName.trim()]);
    }

    setBatchName("");
  };

  const deleteBatch = (index) => {
    setBatches(batches.filter((_, i) => i !== index));
  };

  return (
    <div className="bg-gray-100 min-h-screen p-6">
      <h1 className="text-3xl font-bold mb-6">
        Batch Management
      </h1>

      <div className="bg-white p-5 rounded shadow mb-5">
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="Enter Batch Name"
            className="border p-3 rounded flex-1"
            value={batchName}
            onChange={(e) => setBatchName(e.target.value)}
          />

          <button
            onClick={addBatch}
            className="bg-blue-600 text-white px-5 rounded"
          >
            Add Batch
          </button>
        </div>
      </div>

      <div className="bg-white rounded shadow overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-blue-900 text-white">
              <th className="p-3">Batch Name</th>
              <th className="p-3">Total Students</th>
              <th className="p-3">Action</th>
            </tr>
          </thead>

          <tbody>
            {batches.map((batch, index) => {
              const batchStudents = students.filter(
                (s) =>
                  s.batch?.trim().toLowerCase() ===
                  batch.trim().toLowerCase()
              );

              return (
                <tr
                  key={index}
                  className="border-b"
                >
                  <td className="p-3">
                    <button
                      className="text-blue-600 underline"
                      onClick={() =>
                        navigate(
                          `/batch/${encodeURIComponent(batch)}`
                        )
                      }
                    >
                      {batch}
                    </button>
                  </td>

                  <td className="p-3 text-center">
                    {batchStudents.length}
                  </td>

                  <td className="p-3">
                    <button
                      onClick={() => deleteBatch(index)}
                      className="bg-red-500 text-white px-3 py-1 rounded"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}

            {batches.length === 0 && (
              <tr>
                <td
                  colSpan="3"
                  className="text-center p-4"
                >
                  No Batches Found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Batches;