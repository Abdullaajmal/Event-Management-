import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../api/client";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Calendar, MapPin, Search, Plus } from "lucide-react";

export default function Events() {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState("");
  const { user } = useAuth();

  useEffect(() => {
    apiRequest("/api/events").then((d) => setEvents(d.events || []));
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return events.filter((e) =>
      (e.title || "").toLowerCase().includes(q) || (e.location || "").toLowerCase().includes(q)
    );
  }, [events, search]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Events</h1>
          <p className="text-gray-500 mt-1">Browse and manage all events</p>
        </div>
        {user && (
          <Link
            to="/events/new"
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            <Plus size={20} />
            Create Event
          </Link>
        )}
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
        <input
          type="text"
          placeholder="Search events..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            {search ? "No events match your search" : "No events available"}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Title</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Location</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Seats Left</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {filtered.map((e) => (
                  <tr key={e._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-800 font-medium">{e.title}</td>
                    <td className="px-4 py-3 text-sm text-gray-700 flex items-center gap-2">
                      <Calendar size={16} className="text-gray-400" /> {new Date(e.date).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700 flex items-center gap-2">
                      <MapPin size={16} className="text-gray-400" /> {e.location}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">{e.seatsAvailable}</td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        to={`/events/${e._id}`}
                        className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                      >
                        View
                      </Link>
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


