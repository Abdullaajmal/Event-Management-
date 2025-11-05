import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { MessageSquare, Send } from "lucide-react";

export default function Messages() {
  const { user } = useAuth();
  const [expos, setExpos] = useState([]);
  const [expoId, setExpoId] = useState("");
  const [toUser, setToUser] = useState("");
  const [content, setContent] = useState("");
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    apiRequest("/api/expos").then((d) => {
      const list = d.expos || [];
      setExpos(list);
      if (list.length && !expoId) setExpoId(list[0]._id);
    });
  }, []);

  async function load() {
    if (!expoId) return;
    const d = await apiRequest(`/api/expos/${expoId}/messages`);
    setMessages(d.messages || []);
  }

  useEffect(() => { load(); }, [expoId]);

  const send = async (e) => {
    e.preventDefault();
    await apiRequest(`/api/expos/${expoId}/messages`, { method: "POST", body: { toUser, content } });
    setContent("");
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Messages</h1>
          <p className="text-gray-500 mt-1">Communicate within an expo</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <label className="text-sm font-medium text-gray-700">Select Expo</label>
          <select
            className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            value={expoId}
            onChange={(e) => setExpoId(e.target.value)}
          >
            <option value="">Choose an expo</option>
            {expos.map((e) => (
              <option key={e._id} value={e._id}>{e.title}</option>
            ))}
          </select>
          <div className="mt-6">
            <label className="text-sm font-medium text-gray-700">To User ID</label>
            <input
              className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              placeholder="Recipient user id"
              value={toUser}
              onChange={(e) => setToUser(e.target.value)}
            />
          </div>
          <form onSubmit={send} className="mt-4">
            <label className="text-sm font-medium text-gray-700">Message</label>
            <div className="mt-2 flex items-center gap-2">
              <input
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                placeholder="Type your message..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
              <button type="submit" className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">
                <Send size={16} /> Send
              </button>
            </div>
          </form>
        </div>

        <div className="md:col-span-2 bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-blue-100 rounded-lg"><MessageSquare className="text-blue-600" size={24} /></div>
            <h2 className="text-lg font-semibold text-gray-900">Conversation</h2>
          </div>
          {expoId ? (
            messages.length ? (
              <div className="space-y-3">
                {messages.map((m) => (
                  <div key={m._id} className={`max-w-[85%] ${(m.fromUser === (user?.id || user?._id)) ? "ml-auto" : ""}`}>
                    <div className={`px-4 py-2 rounded-2xl ${(m.fromUser === (user?.id || user?._id)) ? "bg-primary-600 text-white" : "bg-gray-100 text-gray-800"}`}>
                      <div className="text-xs opacity-80 mb-1">{m.fromUser} → {m.toUser}</div>
                      <div className="text-sm">{m.content}</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-gray-500 text-sm">No messages yet. Start the conversation.</div>
            )
          ) : (
            <div className="text-gray-500 text-sm">Select an expo to view messages.</div>
          )}
        </div>
      </div>
    </div>
  );
}


