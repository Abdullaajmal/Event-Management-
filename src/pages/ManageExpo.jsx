import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { apiRequest, getToken } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { Grid, Check, XCircle, Plus, Users, MonitorSmartphone, Package, AlertCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: "easeOut"
    }
  }
};

export default function ManageExpo() {
  const { id } = useParams();
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [booths, setBooths] = useState([]);
  const [newBoothNumber, setNewBoothNumber] = useState("");
  const [assignUser, setAssignUser] = useState("");
  const [assignBoothId, setAssignBoothId] = useState("");
  const [tab, setTab] = useState("booths");
  const [sessions, setSessions] = useState([]);
  const [sessionForm, setSessionForm] = useState({ title: "", startTime: "", endTime: "", location: "" });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [appsData, boothsData, sessionsData] = await Promise.all([
          apiRequest(`/api/exhibitors/${id}/applications`, { token: getToken() }).catch(() => ({ applications: [] })),
          apiRequest(`/api/expos/${id}/booths`, { token: getToken() }).catch(() => ({ booths: [] })),
          apiRequest(`/api/expos/${id}/sessions`, { token: getToken() }).catch(() => ({ sessions: [] }))
        ]);
        setApplications(appsData.applications || []);
        setBooths(boothsData.booths || []);
        setSessions(sessionsData.sessions || []);
      } catch (err) {
        console.error("Failed to load data", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id]);

  if (!user || (user.role !== "organizer" && user.role !== "admin")) {
    return (
      <div className="text-center py-12 text-gray-500">
        <AlertCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
        <p>Organizer/Admin access only.</p>
      </div>
    );
  }

  const setStatus = async (appId, status) => {
    try {
      await apiRequest(`/api/exhibitors/${id}/applications/${appId}/status`, {
        method: "POST",
        body: { status },
        token: getToken()
      });
      const d = await apiRequest(`/api/exhibitors/${id}/applications`, { token: getToken() });
      setApplications(d.applications || []);
    } catch (err) {
      console.error("Failed to update status", err);
    }
  };

  const createBooth = async (e) => {
    e.preventDefault();
    try {
      await apiRequest(`/api/expos/${id}/booths`, {
        method: "POST",
        body: { number: newBoothNumber },
        token: getToken()
      });
      setNewBoothNumber("");
      const d = await apiRequest(`/api/expos/${id}/booths`, { token: getToken() });
      setBooths(d.booths || []);
    } catch (err) {
      console.error("Failed to create booth", err);
    }
  };

  const assignBooth = async (e) => {
    e.preventDefault();
    try {
      await apiRequest(`/api/expos/${id}/booths/${assignBoothId}/assign`, {
        method: "POST",
        body: { userId: assignUser },
        token: getToken()
      });
      setAssignUser("");
      setAssignBoothId("");
      const d = await apiRequest(`/api/expos/${id}/booths`, { token: getToken() });
      setBooths(d.booths || []);
    } catch (err) {
      console.error("Failed to assign booth", err);
    }
  };

  const addSession = async (e) => {
    e.preventDefault();
    try {
      const endTime = sessionForm.endTime || new Date(new Date(sessionForm.startTime).getTime() + 60 * 60 * 1000).toISOString();
      await apiRequest(`/api/expos/${id}/sessions`, {
        method: "POST",
        body: { ...sessionForm, endTime },
        token: getToken()
      });
      setSessionForm({ title: "", startTime: "", endTime: "", location: "" });
      const d = await apiRequest(`/api/expos/${id}/sessions`, { token: getToken() });
      setSessions(d.sessions || []);
    } catch (err) {
      console.error("Failed to add session", err);
    }
  };

  const availableCount = useMemo(() => booths.filter(b => b.isAvailable).length, [booths]);
  const assignedCount = booths.length - availableCount;
  const pendingApps = useMemo(() => applications.filter(a => a.status === "pending").length, [applications]);

  const tabs = [
    { key: "booths", label: "Booths", icon: Grid },
    { key: "applications", label: "Applications", icon: Users },
    { key: "sessions", label: "Sessions", icon: MonitorSmartphone },
  ];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Manage Expo</h1>
          <p className="text-gray-500 mt-1">Applications, Booths aur Sessions manage karein</p>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div variants={itemVariants} whileHover={{ scale: 1.05, y: -4 }}>
          <Card className="border-l-4 border-l-blue-500 hover:shadow-lg transition-all">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Exhibitor Applications</CardTitle>
              <div className="p-3 bg-blue-100 rounded-lg">
                <Users className="text-blue-600" size={22} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{applications.length}</div>
              <p className="text-xs text-gray-500 mt-2">{pendingApps} pending approval</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants} whileHover={{ scale: 1.05, y: -4 }}>
          <Card className="border-l-4 border-l-green-500 hover:shadow-lg transition-all">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Booths</CardTitle>
              <div className="p-3 bg-green-100 rounded-lg">
                <Grid className="text-green-600" size={22} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{booths.length}</div>
              <p className="text-xs text-gray-500 mt-2">{availableCount} available, {assignedCount} assigned</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants} whileHover={{ scale: 1.05, y: -4 }}>
          <Card className="border-l-4 border-l-purple-500 hover:shadow-lg transition-all">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Sessions Scheduled</CardTitle>
              <div className="p-3 bg-purple-100 rounded-lg">
                <MonitorSmartphone className="text-purple-600" size={22} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{sessions.length}</div>
              <p className="text-xs text-gray-500 mt-2">Total sessions</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Tabs */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <div className="flex gap-2 border-b border-gray-200 -mx-6 -mt-6 px-6 pt-0">
              {tabs.map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.key}
                    onClick={() => setTab(t.key)}
                    className={`flex items-center gap-2 px-4 py-3 rounded-t-lg text-sm font-medium transition-colors ${
                      tab === t.key
                        ? "bg-primary-50 text-primary-700 border-b-2 border-primary-600"
                        : "text-gray-600 hover:text-gray-800 hover:bg-gray-50"
                    }`}
                  >
                    <Icon size={18} />
                    {t.label}
                  </button>
                );
              })}
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <AnimatePresence mode="wait">
              {tab === "applications" && (
                <motion.div
                  key="applications"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  {applications.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Company</th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">User</th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                            <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-100">
                          {applications.map((a, idx) => (
                            <motion.tr
                              key={a._id}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: idx * 0.05 }}
                              className="hover:bg-gray-50 transition-colors"
                            >
                              <td className="px-4 py-3 text-sm text-gray-800 font-medium">{a.companyName}</td>
                              <td className="px-4 py-3 text-sm text-gray-700">{a.user?.email || "N/A"}</td>
                              <td className="px-4 py-3 text-sm">
                                <Badge
                                  variant={
                                    a.status === "approved" ? "success" :
                                    a.status === "rejected" ? "destructive" : "warning"
                                  }
                                >
                                  {a.status}
                                </Badge>
                              </td>
                              <td className="px-4 py-3 text-right">
                                {a.status === "pending" && (
                                  <div className="inline-flex gap-2">
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      className="bg-green-50 text-green-700 border-green-200 hover:bg-green-100"
                                      onClick={() => setStatus(a._id, "approved")}
                                    >
                                      <Check size={14} className="mr-1" /> Approve
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      className="bg-red-50 text-red-700 border-red-200 hover:bg-red-100"
                                      onClick={() => setStatus(a._id, "rejected")}
                                    >
                                      <XCircle size={14} className="mr-1" /> Reject
                                    </Button>
                                  </div>
                                )}
                              </td>
                            </motion.tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="text-center py-12 text-gray-500">
                      <Users className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      <p>No applications yet.</p>
                    </div>
                  )}
                </motion.div>
              )}

              {tab === "booths" && (
                <motion.div
                  key="booths"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-6"
                >
                  <form onSubmit={createBooth} className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <input
                      className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      placeholder="Booth number"
                      value={newBoothNumber}
                      onChange={(e) => setNewBoothNumber(e.target.value)}
                      required
                    />
                    <Button type="submit">
                      <Plus size={16} className="mr-2" /> Add Booth
                    </Button>
                  </form>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                    {booths.map((b, idx) => (
                      <motion.div
                        key={b._id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: idx * 0.03 }}
                        whileHover={{ scale: 1.05 }}
                        className={`rounded-lg border-2 p-4 text-center text-sm transition-all ${
                          b.isAvailable
                            ? "bg-green-50 border-green-300 text-green-800 hover:shadow-lg"
                            : "bg-gray-100 border-gray-300 text-gray-700 hover:shadow-lg"
                        }`}
                      >
                        <div className="font-bold text-lg">#{b.number}</div>
                        <div className="mt-2 text-xs">
                          <Badge variant={b.isAvailable ? "success" : "secondary"} className="text-xs">
                            {b.isAvailable ? "Available" : "Assigned"}
                          </Badge>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  {booths.length === 0 && (
                    <div className="text-center py-12 text-gray-500">
                      <Grid className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      <p>No booths created yet. Add your first booth above.</p>
                    </div>
                  )}

                  <Card className="bg-blue-50 border-blue-200">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-sm">
                        <Package size={16} /> Assign Booth
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <form onSubmit={assignBooth} className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <input
                          className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
                          placeholder="Booth ID"
                          value={assignBoothId}
                          onChange={(e) => setAssignBoothId(e.target.value)}
                          required
                        />
                        <input
                          className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
                          placeholder="Exhibitor User ID"
                          value={assignUser}
                          onChange={(e) => setAssignUser(e.target.value)}
                          required
                        />
                        <Button type="submit">Assign</Button>
                      </form>
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {tab === "sessions" && (
                <motion.div
                  key="sessions"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-6"
                >
                  <form onSubmit={addSession} className="grid grid-cols-1 md:grid-cols-4 gap-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <input
                      className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
                      placeholder="Session Title"
                      value={sessionForm.title}
                      onChange={(e) => setSessionForm({ ...sessionForm, title: e.target.value })}
                      required
                    />
                    <input
                      className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
                      type="datetime-local"
                      value={sessionForm.startTime}
                      onChange={(e) => setSessionForm({ ...sessionForm, startTime: e.target.value })}
                      required
                    />
                    <input
                      className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
                      placeholder="Location"
                      value={sessionForm.location}
                      onChange={(e) => setSessionForm({ ...sessionForm, location: e.target.value })}
                      required
                    />
                    <Button type="submit">
                      <Plus size={16} className="mr-2" /> Add Session
                    </Button>
                  </form>

                  {sessions.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Title</th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Start Time</th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Location</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-100">
                          {sessions.map((s, idx) => (
                            <motion.tr
                              key={s._id}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: idx * 0.05 }}
                              className="hover:bg-gray-50 transition-colors"
                            >
                              <td className="px-4 py-3 text-sm text-gray-800 font-medium">{s.title}</td>
                              <td className="px-4 py-3 text-sm text-gray-700">
                                {new Date(s.startTime).toLocaleString()}
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-700">{s.location}</td>
                            </motion.tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="text-center py-12 text-gray-500">
                      <MonitorSmartphone className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      <p>No sessions scheduled yet.</p>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
