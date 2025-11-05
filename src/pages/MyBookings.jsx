import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";
import { Calendar } from "lucide-react";

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    apiRequest("/api/bookings/me").then((d) => setBookings(d.bookings || []));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Bookings</h1>
        <p className="text-gray-500 mt-1">Your registered events and tickets</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {bookings.length === 0 ? (
          <div className="text-center py-12 text-gray-500">You have no bookings yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Event</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Quantity</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {bookings.map((b) => (
                  <tr key={b._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-800 font-medium">{b.event?.title}</td>
                    <td className="px-4 py-3 text-sm text-gray-700 flex items-center gap-2">
                      <Calendar size={16} className="text-gray-400" /> {b.event?.date ? new Date(b.event.date).toLocaleString() : "—"}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">{b.quantity}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${b.status === "confirmed" ? "bg-green-100 text-green-700" : b.status === "pending" ? "bg-yellow-100 text-yellow-700" : "bg-gray-100 text-gray-700"}`}>{b.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}


