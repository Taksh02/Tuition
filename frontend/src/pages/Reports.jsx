import { useEffect, useState } from "react";
import api from "../services/api";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

function Reports() {
  const [fees, setFees] = useState([]);

  useEffect(() => {
    fetchFees();
  }, []);

  const fetchFees = async () => {
    try {
      const res = await api.get("/fees");
      setFees(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const totalCollected = fees
    .filter((f) => f.status === "Paid")
    .reduce((sum, f) => sum + Number(f.amount), 0);

  const totalPending = fees
    .filter((f) => f.status === "Pending")
    .reduce((sum, f) => sum + Number(f.amount), 0);

  const exportPDF = () => {
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text("Fees Report", 14, 15);

    autoTable(doc, {
      startY: 25,
      head: [["Student", "Month", "Amount", "Status"]],
      body: fees.map((f) => [
        f.student_name,
        f.month,
        `Rs. ${f.amount}`,
        f.status,
      ]),
    });

    doc.save("fees_report.pdf");
  };

  const exportExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(
      fees.map((f) => ({
        Student: f.student_name,
        Month: f.month,
        Amount: f.amount,
        Status: f.status,
      }))
    );

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "Fees Report"
    );

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });

    const data = new Blob([excelBuffer], {
      type:
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    saveAs(data, "fees_report.xlsx");
  };

  return (
    <div className="flex">
      <Sidebar />

      <div className="flex-1 p-6 bg-gray-100 min-h-screen">
        <h1 className="text-3xl font-bold mb-6">
          Reports
        </h1>

        <div className="grid md:grid-cols-2 gap-5 mb-6">
          <div className="bg-green-500 text-white p-5 rounded shadow">
            <h2 className="text-xl">
              Total Collected
            </h2>

            <p className="text-3xl font-bold">
              Rs. {totalCollected}
            </p>
          </div>

          <div className="bg-red-500 text-white p-5 rounded shadow">
            <h2 className="text-xl">
              Total Pending
            </h2>

            <p className="text-3xl font-bold">
              Rs. {totalPending}
            </p>
          </div>
        </div>

        <div className="flex gap-4 mb-5">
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
        </div>

        <div className="bg-white rounded shadow overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-blue-900 text-white">
                <th className="p-3">Student</th>
                <th className="p-3">Month</th>
                <th className="p-3">Amount</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>

            <tbody>
              {fees.map((fee) => (
                <tr
                  key={fee.id}
                  className="border-b"
                >
                  <td className="p-3">
                    {fee.student_name}
                  </td>

                  <td className="p-3">
                    {fee.month}
                  </td>

                  <td className="p-3">
                    Rs. {fee.amount}
                  </td>

                  <td className="p-3">
                    {fee.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Reports;