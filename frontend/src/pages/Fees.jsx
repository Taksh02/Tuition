import { useEffect, useState } from "react";
import api from "../services/api";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

function Fees() {
  const [fees, setFees] = useState([]);
  const [students, setStudents] = useState([]);

  const [studentName, setStudentName] = useState("");
  const [month, setMonth] = useState("");
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState("Pending");

  const months = [
    "January", "February", "March", "April",
    "May", "June", "July", "August",
    "September", "October", "November", "December",
  ];

  useEffect(() => {
    fetchFees();
    fetchStudents();
  }, []);

  const fetchFees = async () => {
    try {
      const response = await api.get("/fees");
      setFees(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchStudents = async () => {
    try {
      const response = await api.get("/students");
      setStudents(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  const addFee = async () => {
    if (!studentName || !month || !amount) {
      alert("Please fill all fields");
      return;
    }
    try {
      await api.post("/fees", {
        student_name: studentName,
        month,
        amount: Number(amount),
        status,
      });

      setStudentName("");
      setMonth("");
      setAmount("");
      setStatus("Pending");

      fetchFees();
    } catch (error) {
      console.log(error);
    }
  };

  const deleteFee = async (id) => {
    try {
      await api.delete(`/fees/${id}`);
      fetchFees();
    } catch (error) {
      console.log(error);
    }
  };

  const markAsPaid = async (fee) => {
    try {
      await api.put(`/fees/${fee.id}`, {
        student_name: fee.student_name,
        month: fee.month,
        amount: fee.amount,
        status: "Paid",
      });

      const student = students.find(
        (s) => s.name?.toLowerCase() === fee.student_name?.toLowerCase()
      );

      if (student?.mobile) {
        const message = `Hello ${fee.student_name},

Your tuition fee has been received successfully.

Month: ${fee.month}
Amount: ₹${fee.amount}

Status: Paid ✅

Thank you.

- Dhyan Coaching Institute`;

        await api.post("/send-whatsapp", {
          mobile: student.mobile,
          message,
        });
      }

      fetchFees();
    } catch (error) {
      console.log(error);
      alert("Failed to update fee");
    }
  };

  const sendWhatsApp = async (fee) => {
    try {
      const student = students.find(
        (s) => s.name?.toLowerCase() === fee.student_name?.toLowerCase()
      );

      if (!student || !student.mobile) {
        alert("Student mobile number not found");
        return;
      }

      let message = "";

      if (fee.status === "Paid") {
        message = `Hello ${fee.student_name},

Your fee payment has been received successfully.

Month: ${fee.month}
Amount: ₹${fee.amount}

Thank you.

- Dhyan Coaching Institute`;
      } else {
        message = `Hello ${fee.student_name},

Your tuition fee is pending.

Month: ${fee.month}
Amount: ₹${fee.amount}

Please pay soon.

- Dhyan Coaching Institute`;
      }

      await api.post("/send-whatsapp", {
        mobile: student.mobile,
        message,
      });

      alert("Message Sent ✅");
    } catch (error) {
      console.log(error);
      alert("Failed to send message");
    }
  };

  const sendFeeMessage = async (studentId) => {
    try {
      const res = await api.post(`/send-fee-message/${studentId}`);
      if (res.data.status === 200) {
        alert("✅ WhatsApp message sent!");
      } else {
        alert("❌ Failed: " + JSON.stringify(res.data.response));
      }
    } catch (err) {
      alert("Error sending message");
    }
  };

  const sendPendingFeesWhatsApp = async () => {
    try {
      const pendingFees = fees.filter((fee) => fee.status === "Pending");

      if (pendingFees.length === 0) {
        alert("No Pending Fees Found");
        return;
      }

      for (const fee of pendingFees) {
        const student = students.find(
          (s) => s.name?.toLowerCase() === fee.student_name?.toLowerCase()
        );

        if (student?.mobile) {
          const message = `Hello ${fee.student_name},

Your Tuition Fee is Pending.

Month: ${fee.month}
Amount: ₹${fee.amount}

Please pay as soon as possible.

- Dhyan Coaching Institute`;

          await api.post("/send-whatsapp", {
            mobile: student.mobile,
            message,
          });
        }
      }

      alert("Reminders Sent Successfully");
    } catch (error) {
      console.log(error);
      alert("Failed to send reminders");
    }
  };

  const exportPDF = () => {
    const doc = new jsPDF("landscape");

    const monthsList = [
      "January", "February", "March", "April",
      "May", "June", "July", "August",
      "September", "October", "November", "December",
    ];

    const studentsList = [...new Set(fees.map((f) => f.student_name))];

    const tableData = studentsList.map((student) => {
      const row = [student];

      monthsList.forEach((month) => {
        const monthFees = fees.filter(
          (f) =>
            f.student_name === student &&
            f.month?.trim().toLowerCase() === month.toLowerCase()
        );

        row.push(
          monthFees.length > 0
            ? monthFees
                .map((f) => `Rs.${Number(f.amount)} (${f.status})`)
                .join(", ")
            : "-"
        );
      });

      return row;
    });

    autoTable(doc, {
      head: [["Student", ...monthsList]],
      body: tableData,
      styles: { fontSize: 7 },
    });

    doc.save("Month_Wise_Fees.pdf");
  };

  const exportExcel = () => {
    const monthsList = [
      "January", "February", "March", "April",
      "May", "June", "July", "August",
      "September", "October", "November", "December",
    ];

    const studentsList = [...new Set(fees.map((f) => f.student_name))];

    const excelData = studentsList.map((student) => {
      const row = { Student: student };

      monthsList.forEach((month) => {
        const monthFees = fees.filter(
          (f) =>
            f.student_name === student &&
            f.month?.trim().toLowerCase() === month.toLowerCase()
        );

        row[month] =
          monthFees.length > 0
            ? monthFees
                .map((f) => `₹${f.amount} (${f.status})`)
                .join(", ")
            : "-";
      });

      return row;
    });

    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Month Wise Fees");

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });

    const data = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    saveAs(data, "Month_Wise_Fees.xlsx");
  };

  return (
    <div className="bg-gray-100 min-h-screen p-6">

      <h1 className="text-3xl font-bold mb-6">
        Fees Management
      </h1>

      <div className="bg-white p-5 rounded shadow mb-5">

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

          {/* ✅ STUDENT DROPDOWN FROM DATABASE */}
          <select
            className="border p-3 rounded"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
          >
            <option value="">-- Select Student --</option>
            {students.map((s) => (
              <option key={s.id} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>

          {/* ✅ MONTH DROPDOWN */}
          <select
            className="border p-3 rounded"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
          >
            <option value="">-- Select Month --</option>
            {months.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          {/* AMOUNT INPUT */}
          <input
            type="number"
            className="border p-3 rounded"
            placeholder="Amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />

          {/* ✅ STATUS - DEFAULT PENDING */}
          <select
            className="border p-3 rounded"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="Pending">Pending</option>
            <option value="Paid">Paid</option>
          </select>

        </div>

        <button
          onClick={addFee}
          className="bg-blue-600 text-white px-4 py-2 rounded mt-4"
        >
          Add Fee
        </button>

      </div>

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
          onClick={sendPendingFeesWhatsApp}
          className="bg-green-700 text-white px-4 py-2 rounded"
        >
          Send All Pending Reminders
        </button>

      </div>

      <div className="bg-white rounded shadow overflow-hidden">

        <table className="w-full">

          <thead>
            <tr className="bg-blue-900 text-white">
              <th className="p-3">Student</th>
              <th className="p-3">Month</th>
              <th className="p-3">Amount</th>
              <th className="p-3">Status</th>
              <th className="p-3">Action</th>
            </tr>
          </thead>

          <tbody>
            {fees.length > 0 ? (
              fees.map((fee) => (
                <tr key={fee.id} className="border-b text-center">

                  <td className="p-3">{fee.student_name}</td>

                  <td className="p-3">{fee.month}</td>

                  <td className="p-3">₹{fee.amount}</td>

                  <td className="p-3">
                    <span
                      className={`px-2 py-1 rounded text-white text-sm font-semibold ${
                        fee.status === "Paid"
                          ? "bg-green-500"
                          : "bg-orange-500"
                      }`}
                    >
                      {fee.status}
                    </span>
                  </td>

                  <td className="p-3 flex gap-2 justify-center">

                    {fee.status === "Pending" && (
                      <button
                        onClick={() => markAsPaid(fee)}
                        className="bg-blue-600 text-white px-3 py-1 rounded"
                      >
                        Mark Paid
                      </button>
                    )}

                    <button
                      onClick={() => sendWhatsApp(fee)}
                      className="bg-green-600 text-white px-3 py-1 rounded"
                    >
                      WhatsApp
                    </button>

                    <button
                      onClick={() => deleteFee(fee.id)}
                      className="bg-red-500 text-white px-3 py-1 rounded"
                    >
                      Delete
                    </button>

                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="text-center p-4">
                  No Fee Records Found
                </td>
              </tr>
            )}
          </tbody>

        </table>

      </div>

    </div>
  );
}

export default Fees;