import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";
import { Star } from "lucide-react";

export default function Feedback() {
  const [expos, setExpos] = useState([]);
  const [expoId, setExpoId] = useState("");
  const [message, setMessage] = useState("");
  const [rating, setRating] = useState(5);
  const [info, setInfo] = useState("");

  useEffect(() => {
    apiRequest("/api/expos").then((d) => setExpos(d.expos || []));
  }, []);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!expoId) return;
    await apiRequest(`/api/expos/${expoId}/feedback`, { method: "POST", body: { message, rating: Number(rating) } });
    setInfo("Thanks for your feedback!");
    setMessage("");
    setRating(5);
    setTimeout(() => setInfo(""), 2500);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Feedback</h1>
        <p className="text-gray-500 mt-1">Share your thoughts about an expo</p>
      </div>
      {info && <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg">{info}</div>}

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700">Select Expo</label>
            <select
              className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              value={expoId}
              onChange={(e) => setExpoId(e.target.value)}
              required
            >
              <option value="">Choose an expo</option>
              {expos.map((e) => (
                <option key={e._id} value={e._id}>{e.title}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Rating</label>
            <input
              className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              type="number" min={1} max={5}
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Message</label>
            <textarea
              className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              rows={5}
              placeholder="Your feedback..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 inline-flex items-center gap-2">
            <Star size={16} /> Submit
          </button>
        </form>
      </div>
    </div>
  );
}


