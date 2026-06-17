import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";

function BatchStudents() {
  const { batchName } = useParams();

  const [students, setStudents] = useState([]);

  useEffect(() => {
    fetchStudents();
  }, [batchName]);

  const fetchStudents = async () => {
    try {
      const response = await api.get("/students");

      const filteredStudents = response.data.filter(
        (student) =>
          student.batch?.trim().toLowerCase() ===
          decodeURIComponent(batchName)
            .trim()
            .toLowerCase()
      );

      setStudents(filteredStudents);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="bg-gray-100 min-h-screen p-6">
      <h1 className="text-3xl font-bold mb-6">
        {decodeURIComponent(batchName)}
      </h1>

      <div className="bg-white rounded shadow overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-blue-900 text-white">
              <th className="p-3">Name</th>
              <th className="p-3">Mobile</th>
              <th className="p-3">Batch</th>
            </tr>
          </thead>

          <tbody>
            {students.length > 0 ? (
              students.map((student) => (
                <tr
                  key={student.id}
                  className="border-b"
                >
                  <td className="p-3">
                    {student.name}
                  </td>

                  <td className="p-3">
                    {student.mobile}
                  </td>

                  <td className="p-3">
                    {student.batch}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="3"
                  className="text-center p-4"
                >
                  No Students Found In This Batch
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default BatchStudents;