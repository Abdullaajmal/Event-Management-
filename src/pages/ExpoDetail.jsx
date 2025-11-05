import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { apiRequest, getToken } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { Calendar, MapPin, Package, Clock, User, Bookmark, BookmarkCheck, ArrowLeft } from "lucide-react";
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

export default function ExpoDetail() {
  const { id } = useParams();
  const [expo, setExpo] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [booths, setBooths] = useState([]);
  const [bookmarkedSessions, setBookmarkedSessions] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [expoData, sessionsData, boothsData] = await Promise.all([
          apiRequest(`/api/expos/${id}`, { token: getToken() }).catch(() => ({ expo: null })),
          apiRequest(`/api/expos/${id}/sessions`, { token: getToken() }).catch(() => ({ sessions: [] })),
          apiRequest(`/api/expos/${id}/booths`, { token: getToken() }).catch(() => ({ booths: [] }))
        ]);
        setExpo(expoData.expo);
        setSessions(sessionsData.sessions || []);
        setBooths(boothsData.booths || []);
      } catch (err) {
        console.error("Failed to load expo data", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id]);

  async function registerSession(sessionId) {
    try {
      await apiRequest(`/api/expos/${id}/sessions/${sessionId}/register`, {
        method: "POST",
        token: getToken()
      });
      const d = await apiRequest(`/api/expos/${id}/sessions`, { token: getToken() });
      setSessions(d.sessions || []);
    } catch (err) {
      console.error("Failed to register", err);
    }
  }

  async function bookmarkSession(sessionId) {
    try {
      await apiRequest(`/api/expos/${id}/sessions/${sessionId}/bookmark`, {
        method: "POST",
        token: getToken()
      });
      setBookmarkedSessions(prev => new Set([...prev, sessionId]));
    } catch (err) {
      console.error("Failed to bookmark", err);
    }
  }

  async function reserveBooth(boothId) {
    if (!user || (user.role !== "exhibitor" && user.role !== "admin")) return;
    try {
      await apiRequest(`/api/expos/${id}/booths/${boothId}/assign`, {
        method: "POST",
        body: { userId: user.id || user._id },
        token: getToken()
      });
      const d = await apiRequest(`/api/expos/${id}/booths`, { token: getToken() });
      setBooths(d.booths || []);
    } catch (err) {
      console.error("Failed to reserve booth", err);
    }
  }

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
        <p className="text-gray-500">Loading expo details...</p>
      </div>
    );
  }

  if (!expo) {
    return (
      <div className="text-center py-12 text-gray-500">
        <p>Expo not found.</p>
        <Link to="/expos" className="text-primary-600 hover:text-primary-700 mt-4 inline-block">
          Back to Expos
        </Link>
      </div>
    );
  }

  const availableBooths = booths.filter(b => b.isAvailable).length;
  const assignedBooths = booths.length - availableBooths;

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Back Button */}
      <motion.div variants={itemVariants}>
        <Button asChild variant="ghost">
          <Link to="/expos" className="inline-flex items-center gap-2">
            <ArrowLeft size={16} /> Back to Expos
          </Link>
        </Button>
      </motion.div>

      {/* Expo Header */}
      <motion.div variants={itemVariants}>
        <Card className="bg-gradient-to-r from-primary-50 to-primary-100 border-primary-200">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <CardTitle className="text-3xl font-bold text-gray-900 mb-2">{expo.title}</CardTitle>
                {expo.description && (
                  <CardDescription className="text-base text-gray-700 mb-4">{expo.description}</CardDescription>
                )}
                <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                  <span className="inline-flex items-center gap-2">
                    <Calendar size={16} className="text-primary-600" />
                    {new Date(expo.dateStart).toLocaleDateString()} - {new Date(expo.dateEnd).toLocaleDateString()}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <MapPin size={16} className="text-primary-600" />
                    {expo.location}
                  </span>
                  {expo.theme && (
                    <Badge variant="secondary">{expo.theme}</Badge>
                  )}
                </div>
              </div>
              <Badge variant={expo.status === "published" ? "success" : "warning"} className="ml-4">
                {expo.status}
              </Badge>
            </div>
          </CardHeader>
        </Card>
      </motion.div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div variants={itemVariants} whileHover={{ scale: 1.05 }}>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <Package className="text-blue-600" size={24} />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{booths.length}</div>
                  <div className="text-sm text-gray-500">Total Booths</div>
                  <div className="text-xs text-gray-400 mt-1">{availableBooths} available</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants} whileHover={{ scale: 1.05 }}>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-green-100 rounded-lg">
                  <Clock className="text-green-600" size={24} />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{sessions.length}</div>
                  <div className="text-sm text-gray-500">Sessions</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants} whileHover={{ scale: 1.05 }}>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-purple-100 rounded-lg">
                  <User className="text-purple-600" size={24} />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{assignedBooths}</div>
                  <div className="text-sm text-gray-500">Assigned Booths</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Sessions and Booths */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sessions */}
        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary-600" />
                Sessions
              </CardTitle>
              <CardDescription>Register for sessions ya bookmark karein</CardDescription>
            </CardHeader>
            <CardContent>
              {sessions.length > 0 ? (
                <div className="space-y-3">
                  {sessions.map((s, idx) => (
                    <motion.div
                      key={s._id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900">{s.title}</h4>
                          {s.description && (
                            <p className="text-sm text-gray-600 mt-1">{s.description}</p>
                          )}
                        </div>
                        {user && (
                          <button
                            onClick={() => bookmarkSession(s._id)}
                            className="ml-2 p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                            title="Bookmark"
                          >
                            {bookmarkedSessions.has(s._id) ? (
                              <BookmarkCheck className="h-5 w-5 text-primary-600" />
                            ) : (
                              <Bookmark className="h-5 w-5 text-gray-400" />
                            )}
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-500 mt-2">
                        <span className="flex items-center gap-1">
                          <Clock size={14} />
                          {new Date(s.startTime).toLocaleString()}
                        </span>
                        {s.location && (
                          <span className="flex items-center gap-1">
                            <MapPin size={14} />
                            {s.location}
                          </span>
                        )}
                      </div>
                      {user && (
                        <div className="mt-3">
                          <Button
                            size="sm"
                            onClick={() => registerSession(s._id)}
                            className="w-full"
                          >
                            Register
                          </Button>
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Clock className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No sessions scheduled yet.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Booths */}
        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5 text-primary-600" />
                Booths
              </CardTitle>
              <CardDescription>Available booths for exhibitors</CardDescription>
            </CardHeader>
            <CardContent>
              {booths.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {booths.map((b, idx) => (
                    <motion.div
                      key={b._id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: idx * 0.05 }}
                      whileHover={{ scale: 1.05 }}
                      className={`rounded-lg border-2 p-4 text-center transition-all ${
                        b.isAvailable
                          ? "bg-green-50 border-green-300 text-green-800 hover:shadow-lg"
                          : "bg-gray-100 border-gray-300 text-gray-700 hover:shadow-lg"
                      }`}
                    >
                      <div className="font-bold text-lg">#{b.number}</div>
                      <div className="mt-2">
                        <Badge variant={b.isAvailable ? "success" : "secondary"} className="text-xs">
                          {b.isAvailable ? "Available" : "Assigned"}
                        </Badge>
                      </div>
                      {b.isAvailable && user && (user.role === "exhibitor" || user.role === "admin") && (
                        <Button
                          size="sm"
                          onClick={() => reserveBooth(b._id)}
                          className="mt-3 w-full"
                        >
                          Reserve
                        </Button>
                      )}
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Package className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No booths available yet.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Organizer Actions */}
      {(user?.role === "organizer" || user?.role === "admin") && (
        <motion.div variants={itemVariants}>
          <Card className="border-primary-200 bg-primary-50/50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Manage this Expo</h3>
                  <p className="text-sm text-gray-600">Manage booths, sessions, aur exhibitor applications</p>
                </div>
                <Button asChild>
                  <Link to={`/organizer/expos/${id}/manage`}>
                    Manage Expo
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </motion.div>
  );
}
