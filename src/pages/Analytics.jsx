import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { apiRequest, getToken } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { BarChart3, Building2, ClipboardList, Presentation, Users, MessageSquare, TrendingUp, AlertCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";

const COLORS = ['#0284c7', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444'];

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

export default function Analytics() {
  const { user } = useAuth();
  const [expos, setExpos] = useState([]);
  const [selectedExpoId, setSelectedExpoId] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const isPrivileged = user?.role === "organizer" || user?.role === "admin";

  useEffect(() => {
    const loadExpos = async () => {
      try {
        const d = await apiRequest("/api/expos", { token: getToken() });
        const list = d.expos || [];
        setExpos(list);
        if (isPrivileged && list.length && !selectedExpoId) {
          setSelectedExpoId(list[0]._id);
        }
      } catch (err) {
        console.error("Failed to load expos", err);
      }
    };
    loadExpos();
  }, [isPrivileged]);

  useEffect(() => {
    if (!selectedExpoId || !isPrivileged) return;
    setLoading(true);
    apiRequest(`/api/expos/${selectedExpoId}/analytics/overview`, { token: getToken() })
      .then((d) => setData(d))
      .catch((err) => {
        console.error("Failed to load analytics", err);
        setData(null);
      })
      .finally(() => setLoading(false));
  }, [selectedExpoId, isPrivileged]);

  const registrationTotal = useMemo(() => {
    if (!data?.sessions?.registrationsBySession) return 0;
    return data.sessions.registrationsBySession.reduce((sum, r) => sum + (r.registrations || 0), 0);
  }, [data]);

  const chartData = useMemo(() => {
    if (!data?.sessions?.registrationsBySession) return [];
    return data.sessions.registrationsBySession.slice(0, 10).map((s, idx) => ({
      name: s.title?.substring(0, 20) || `Session ${idx + 1}`,
      registrations: s.registrations || 0
    }));
  }, [data]);

  const boothData = useMemo(() => {
    if (!data?.booths) return [];
    return [
      { name: "Assigned", value: data.booths.assigned || 0 },
      { name: "Available", value: data.booths.available || 0 }
    ];
  }, [data]);

  const StatCard = ({ title, value, icon: Icon, color, delay = 0, subtitle }) => (
    <motion.div
      variants={itemVariants}
      initial="hidden"
      animate="visible"
      transition={{ delay }}
      whileHover={{ scale: 1.05, y: -4 }}
    >
      <Card className="h-full hover:shadow-lg transition-all duration-300 border-l-4"
        style={{ borderLeftColor: color.replace("bg-", "#").replace("-500", "") || "#0284c7" }}>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-600">{title}</CardTitle>
          <div className={`p-3 rounded-lg ${color}`}>
            <Icon className="h-5 w-5 text-white" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-gray-900 mb-1">{loading ? "..." : value}</div>
          {subtitle && (
            <p className="text-xs text-gray-500 mt-2">{subtitle}</p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
          <p className="text-gray-500 mt-1">Expo performance metrics aur insights</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            className="min-w-[220px] border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
            value={selectedExpoId}
            onChange={(e) => setSelectedExpoId(e.target.value)}
            disabled={!isPrivileged || expos.length === 0}
          >
            <option value="">{expos.length ? "Select an expo" : "Loading expos..."}</option>
            {expos.map((expo) => (
              <option key={expo._id} value={expo._id}>
                {expo.title}
              </option>
            ))}
          </select>
        </div>
      </motion.div>

      {!isPrivileged && (
        <motion.div variants={itemVariants}>
          <Card className="border-yellow-200 bg-yellow-50/50">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <AlertCircle className="h-5 w-5 text-yellow-600" />
                <p className="text-yellow-800">Only organizers aur admins can view analytics.</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {isPrivileged && (
        <>
          {!selectedExpoId ? (
            <motion.div variants={itemVariants}>
              <Card>
                <CardContent className="p-12 text-center">
                  <BarChart3 className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                  <p className="text-gray-500 text-lg">Please select an expo to view analytics.</p>
                </CardContent>
              </Card>
            </motion.div>
          ) : loading ? (
            <motion.div variants={itemVariants}>
              <Card>
                <CardContent className="p-12 text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
                  <p className="text-gray-500">Loading analytics...</p>
                </CardContent>
              </Card>
            </motion.div>
          ) : !data ? (
            <motion.div variants={itemVariants}>
              <Card className="border-red-200 bg-red-50/50">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3">
                    <AlertCircle className="h-5 w-5 text-red-600" />
                    <p className="text-red-800">Failed to load analytics data.</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ) : (
            <>
              {/* Expo Info */}
              {data.expo && (
                <motion.div variants={itemVariants}>
                  <Card className="bg-gradient-to-r from-primary-50 to-primary-100 border-primary-200">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <h2 className="text-2xl font-bold text-gray-900 mb-1">{data.expo.title}</h2>
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <span>{new Date(data.expo.dateStart).toLocaleDateString()} - {new Date(data.expo.dateEnd).toLocaleDateString()}</span>
                            <Badge variant={data.expo.status === "published" ? "success" : "warning"}>
                              {data.expo.status}
                            </Badge>
                          </div>
                        </div>
                        <TrendingUp className="h-12 w-12 text-primary-600 opacity-50" />
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                  title="Total Booths"
                  value={data.booths?.total || 0}
                  icon={Building2}
                  color="bg-blue-500"
                  delay={0.1}
                  subtitle={`${data.booths?.assigned || 0} assigned`}
                />
                <StatCard
                  title="Sessions"
                  value={data.sessions?.total || 0}
                  icon={Presentation}
                  color="bg-green-500"
                  delay={0.2}
                  subtitle={`${registrationTotal} total registrations`}
                />
                <StatCard
                  title="Exhibitors"
                  value={data.exhibitors?.total || 0}
                  icon={Users}
                  color="bg-purple-500"
                  delay={0.3}
                  subtitle="Approved exhibitors"
                />
                <StatCard
                  title="Booth Occupancy"
                  value={`${data.booths?.occupancyRate || 0}%`}
                  icon={BarChart3}
                  color="bg-orange-500"
                  delay={0.4}
                  subtitle={`${data.booths?.assigned || 0} / ${data.booths?.total || 0} booths`}
                />
              </div>

              {/* Charts Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Session Registrations Chart */}
                <motion.div variants={itemVariants}>
                  <Card>
                    <CardHeader>
                      <CardTitle>Session Registrations</CardTitle>
                      <CardDescription>Top sessions by registration count</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {chartData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={300}>
                          <BarChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                            <YAxis />
                            <Tooltip />
                            <Bar dataKey="registrations" fill="#0284c7" radius={[8, 8, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="text-center py-12 text-gray-500">
                          <Presentation className="h-12 w-12 mx-auto mb-2 opacity-50" />
                          <p>No session registrations yet.</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>

                {/* Booth Distribution Chart */}
                <motion.div variants={itemVariants}>
                  <Card>
                    <CardHeader>
                      <CardTitle>Booth Distribution</CardTitle>
                      <CardDescription>Assigned vs available booths</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {boothData.length > 0 && (boothData[0].value > 0 || boothData[1].value > 0) ? (
                        <ResponsiveContainer width="100%" height={300}>
                          <PieChart>
                            <Pie
                              data={boothData}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                              outerRadius={80}
                              fill="#8884d8"
                              dataKey="value"
                            >
                              {boothData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip />
                            <Legend />
                          </PieChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="text-center py-12 text-gray-500">
                          <Building2 className="h-12 w-12 mx-auto mb-2 opacity-50" />
                          <p>No booth data available.</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              </div>

              {/* Engagement Stats */}
              {data.engagement && (
                <motion.div variants={itemVariants}>
                  <Card>
                    <CardHeader>
                      <CardTitle>Engagement Metrics</CardTitle>
                      <CardDescription>User engagement statistics</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="text-center p-6 border border-gray-200 rounded-lg">
                          <MessageSquare className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                          <div className="text-2xl font-bold text-gray-900">{data.engagement.messages || 0}</div>
                          <div className="text-sm text-gray-500 mt-1">Messages</div>
                        </div>
                        <div className="text-center p-6 border border-gray-200 rounded-lg">
                          <BarChart3 className="h-8 w-8 mx-auto mb-2 text-green-600" />
                          <div className="text-2xl font-bold text-gray-900">{data.engagement.feedback || 0}</div>
                          <div className="text-sm text-gray-500 mt-1">Feedback</div>
                        </div>
                        <div className="text-center p-6 border border-gray-200 rounded-lg">
                          <ClipboardList className="h-8 w-8 mx-auto mb-2 text-purple-600" />
                          <div className="text-2xl font-bold text-gray-900">{data.bookings?.total || 0}</div>
                          <div className="text-sm text-gray-500 mt-1">Bookings</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {/* Session Registrations Table */}
              {data.sessions?.registrationsBySession?.length > 0 && (
                <motion.div variants={itemVariants}>
                  <Card>
                    <CardHeader>
                      <CardTitle>Top Sessions by Registrations</CardTitle>
                      <CardDescription>Detailed breakdown of session popularity</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Session</th>
                              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Registrations</th>
                              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Percentage</th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-100">
                            {data.sessions.registrationsBySession.map((row, idx) => {
                              const percentage = registrationTotal > 0 
                                ? ((row.registrations / registrationTotal) * 100).toFixed(1) 
                                : 0;
                              return (
                                <tr key={idx} className="hover:bg-gray-50 transition-colors">
                                  <td className="px-4 py-3 text-sm text-gray-800 font-medium">{row.title}</td>
                                  <td className="px-4 py-3 text-sm text-gray-800">{row.registrations}</td>
                                  <td className="px-4 py-3 text-sm">
                                    <div className="flex items-center gap-2">
                                      <div className="flex-1 bg-gray-200 rounded-full h-2">
                                        <div
                                          className="bg-primary-600 h-2 rounded-full transition-all duration-500"
                                          style={{ width: `${percentage}%` }}
                                        />
                                      </div>
                                      <span className="text-gray-600 min-w-[50px]">{percentage}%</span>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </>
          )}
        </>
      )}
    </motion.div>
  );
}
