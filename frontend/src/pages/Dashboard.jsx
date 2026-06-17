import { useEffect, useState } from "react";
import api from "../services/api";
import dhyanImage from "../assets/dhyan.jpg";

function Dashboard() {
  const [data, setData] = useState({
    students: 0,
    fees: 0,
    revenue: 0,
  });

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await api.get("/dashboard");
      setData(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  return (
  <div className="min-h-screen p-6 bg-gray-100">
      {/* PAGE TITLE */}
      <div className="mb-8">
  <h1 className="text-4xl font-bold text-blue-900">
    Dhyan Coaching Institute
  </h1>

  
</div>

      {/* TOP CARDS */}
      <div className="grid md:grid-cols-3 gap-6">

        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-gray-500 text-lg">
            Total Students
          </h2>
          <p className="text-4xl font-bold text-blue-600 mt-2">
            {data.students}
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-md hover:shadow-xl transition duration-300 border-l-4 border-blue-600">
          <h2 className="text-gray-500 text-lg">
            Total Fees Entries
          </h2>
          <p className="text-4xl font-bold text-green-600 mt-2">
            {data.fees}
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-gray-500 text-lg">
            Revenue Collected
          </h2>
          <p className="text-4xl font-bold text-purple-600 mt-2">
            ₹{data.revenue}
          </p>
        </div>

      </div>


      
      {/* Bottom Banner */}
<div className="mt-8 bg-white rounded-lg shadow-lg overflow-hidden">
  <img
    src={dhyanImage}
    alt="Dhyan Coaching"
    className="w-full h-[500px] object-contain"
  />
</div>


    </div>
  );
}

export default Dashboard;