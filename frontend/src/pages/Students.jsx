import { useEffect, useState, useRef } from "react";
import api from "../services/api";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

function Students() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");

  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [batch, setBatch] = useState("");
  const [joiningDate, setJoiningDate] = useState("");
  const [standard, setStandard] = useState("");

  const [editId, setEditId] = useState(null);


  const fileInputRef = useRef();

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await api.get("/students");
      setStudents(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const saveStudent = async () => {
    if (!name || !mobile || !batch) {
      alert("Please fill all fields");
      return;
    }

    try {
      if (editId) {
        await api.put(`/students/${editId}`, {
          name,
          mobile,
          batch,
          joining_date: joiningDate,
        });
        setEditId(null);
      } else {
        await api.post("/students", {
          name,
          mobile,
          standard,
          batch,
          joining_date: joiningDate,
        });
      }

      setName("");
      setMobile("");
      setBatch("");
      setStandard("");
      setJoiningDate("")

      fetchStudents();
    } catch (error) {
      console.error(error);
    }
  };

  const editStudent = (student) => {
    setEditId(student.id);
    setName(student.name);
    setMobile(student.mobile);
    setBatch(student.batch);
    setJoiningDate(student.joining_date || "");
  };

  const deleteStudent = async (id) => {
    try {
      await api.delete(`/students/${id}`);
      fetchStudents();
    } catch (error) {
      console.error(error);
    }
  };

  const exportPDF = () => {
  const doc = new jsPDF();

  // Institute Name
  doc.setFontSize(22);
  doc.setTextColor(0, 51, 153);
  doc.text("DHYAN COACHING INSTITUTE", 105, 15, {
    align: "center",
  });

  // Subtitle
  doc.setFontSize(11);
  doc.setTextColor(100);
  doc.text(
    "Student Management Report",
    105,
    22,
    { align: "center" }
  );

  // Date
  doc.setFontSize(10);
  doc.text(
    `Generated On: ${new Date().toLocaleString()}`,
    14,
    32
  );

  // Total Students
  doc.text(
    `Total Students: ${students.length}`,
    150,
    32
  );

  autoTable(doc, {
    startY: 40,

    head: [[
      "ID",
      "Name",
      "Mobile",
      "Standard",
      "Batch",
      "Joining Date"
    ]],

    body: students.map((student) => [
      student.id,
      student.name,
      student.mobile,
      student.standard || "",
      student.batch,
      student.joining_date || "",
    ]),

    headStyles: {
      fillColor: [0, 51, 153],
      textColor: [255, 255, 255],
      fontSize: 11,
    },

    alternateRowStyles: {
      fillColor: [240, 240, 240],
    },

    styles: {
      fontSize: 10,
      cellPadding: 3,
    },
  });

  // Footer
  doc.setFontSize(10);
  doc.setTextColor(120);

  doc.text(
    "Dhyan Coaching Institute - Student Report",
    105,
    doc.internal.pageSize.height - 10,
    { align: "center" }
  );

  doc.save("Dhyan_Coaching_Students_Report.pdf");
};

  const exportExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(
      students.map((student) => ({
        ID: student.id,
        Name: student.name,
        Mobile: student.mobile,
        Standard: student.standard || "",
        Batch: student.batch,
        joiningDate: student.joining_date || "",
      }))
    );

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Students");

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });

    const data = new Blob([excelBuffer], {
      type:
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    saveAs(data, "students_report.xlsx");
  };

  const importExcel = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = async (e) => {
      const data = new Uint8Array(e.target.result);

      const workbook = XLSX.read(data, { type: "array" });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];

      const studentsData = XLSX.utils.sheet_to_json(sheet);

      try {
        for (const student of studentsData) {
          await api.post("/students", {
            name: student.Name,
            mobile: String(student.Mobile),
            batch: student.Batch,
            joining_date: student.joining_date || "",
          });
        }

        alert("Students Imported Successfully");
        fetchStudents();
      } catch (error) {
        console.error(error);
        alert("Import Failed");
      }
    };

    reader.readAsArrayBuffer(file);
  };

  const filteredStudents = students.filter((student) =>
    student.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="bg-gray-100 min-h-screen p-6">

      <h1 className="text-3xl font-bold mb-6">
        Student Management
      </h1>

      {/* FORM */}
      <div className="bg-white p-6 rounded-lg shadow mb-6">

        <h2 className="text-xl font-semibold mb-4">
          {editId ? "Edit Student" : "Add Student"}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">

          <input
            type="text"
            placeholder="Student Name"
            className="border p-3 rounded"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <input
  type="text"
  placeholder="Mobile Number"
  className="border p-3 rounded"
  value={mobile}
  onChange={(e) => setMobile(e.target.value)}
/>

<select
  className="border p-3 rounded"
  value={standard}
  onChange={(e) => setStandard(e.target.value)}
>
  <option value="">Select Standard</option>
  <option value="Jr KG">Jr KG</option>
  <option value="Sr KG">Sr KG</option>
  <option value="1">1st</option>
  <option value="2">2nd</option>
  <option value="3">3rd</option>
  <option value="4">4th</option>
  <option value="5">5th</option>
  <option value="6">6th</option>
  <option value="7">7th</option>
  <option value="8">8th</option>
  <option value="9">9th</option>
  <option value="10">10th</option>
</select>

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

          <button
            onClick={saveStudent}
            className="bg-blue-600 text-white rounded p-3 hover:bg-blue-700"
          >
            {editId ? "Update Student" : "Add Student"}
          </button>

        </div>
      </div>

      {/* SEARCH */}
      <div className="bg-white p-4 rounded-lg shadow mb-4">
        <input
          type="text"
          placeholder="Search Student..."
          className="w-full border p-3 rounded"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <input
          type="date"
          className="border p-3 rounded"
          value={joiningDate}
          onChange={(e) => setJoiningDate(e.target.value)}
        />
      </div>

      {/* BUTTONS */}
      <div className="flex gap-4 mb-4 flex-wrap">

        <button
          onClick={exportPDF}
          className="bg-red-600 text-white px-4 py-2 rounded"
        >
          Export PDF
        </button>

        <button
          onClick={exportExcel}
          className="bg-green-600 text-white px-4 py-2 rounded"
        >
          Export Excel
        </button>

        <button
          onClick={() => fileInputRef.current.click()}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Import Excel
        </button>

        <input
          type="file"
          accept=".xlsx,.xls"
          ref={fileInputRef}
          onChange={importExcel}
          className="hidden"
        />

      </div>

      {/* TABLE */}
      {/* TABLE */}
<div className="bg-white rounded-lg shadow overflow-hidden">
  <table className="w-full">

    <thead>
      <tr className="bg-gradient-to-r from-blue-800 to-blue-600 text-white">
        <th className="p-4 text-left">ID</th>
        <th className="p-4 text-left">Name</th>
        <th className="p-4 text-left">Mobile</th>
        <th className="p-4 text-left">Standard</th>
        <th className="p-4 text-left">Batch</th>
        <th className="p-4 text-left">Joining Date</th>
        <th className="p-4 text-left">Actions</th>
      </tr>
    </thead>

    <tbody>
      {filteredStudents.length > 0 ? (
        filteredStudents.map((student) => (
          <tr key={student.id} className="border-b hover:bg-gray-50">

            <td className="p-4">{student.id}</td>
            <td className="p-4">{student.name}</td>
            <td className="p-4">{student.mobile}</td>
            <td className="p-4">{student.standard}</td>
            <td className="p-4">{student.batch}</td>
            <td className="p-4">{student.joining_date}</td>

            <td className="p-4">
              <button
                onClick={() => editStudent(student)}
                className="bg-green-500 text-white px-3 py-2 rounded mr-2"
              >
                Edit
              </button>

              <button
                onClick={() => deleteStudent(student.id)}
                className="bg-red-500 text-white px-3 py-2 rounded"
              >
                Delete
              </button>
            </td>

          </tr>
        ))
      ) : (
        <tr>
          <td colSpan="6" className="text-center p-6">
            No Students Found
          </td>
        </tr>
      )}
    </tbody>

  </table>
</div>

    </div>
  );
}

export default Students;