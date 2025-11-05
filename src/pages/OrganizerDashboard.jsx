import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { Building2, Calendar, Plus, Users, BarChart3, TrendingUp, CheckCircle, Clock, AlertCircle } from "lucide-react";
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

export default function OrganizerDashboard() {
  const { user } = useAuth();
  const [expos, setExpos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalExpos: 0,
    published: 0,
    drafts: 0,
    totalExhibitors: 0
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const data = await apiRequest("/api/expos");
        const exposList = data.expos || [];
        setExpos(exposList);

        // Calculate stats
        const published = exposList.filter((e) => e.status === "published").length;
        const drafts = exposList.filter((e) => e.status === "draft" || e.status === "draft").length;

        setStats({
          totalExpos: exposList.length,
          published,
          drafts,
          totalExhibitors: 0 // Will be calculated per expo
        });
      } catch (err) {
        console.error("Failed to load expos", err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (!user || (user.role !== "organizer" && user.role !== "admin")) {
    return (
      <div className="text-center py-12 text-gray-500">
        <AlertCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
        <p>Organizer/Admin access only.</p>
      </div>
    );
  }

  const published = useMemo(() => expos.filter((e) => e.status === "published"), [expos]);
  const drafts = useMemo(() => expos.filter((e) => e.status !== "published"), [expos]);

  const StatCard = ({ title, value, icon: Icon, color, delay = 0, description }) => (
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
          {description && (
            <p className="text-xs text-gray-500 mt-2">{description}</p>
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
      <motion.div variants={itemVariants} className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Organizer Dashboard</h1>
          <p className="text-gray-500 mt-1">Manage expos, schedules, aur exhibitors seamlessly</p>
        </div>
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Button asChild>
            <Link to="/expos/new">
              <Plus size={20} className="mr-2" /> Create Expo
            </Link>
          </Button>
        </motion.div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Expos"
          value={stats.totalExpos}
          icon={Building2}
          color="bg-blue-500"
          delay={0.1}
          description="All created expos"
        />
        <StatCard
          title="Published"
          value={stats.published}
          icon={CheckCircle}
          color="bg-green-500"
          delay={0.2}
          description="Live expos"
        />
        <StatCard
          title="Drafts"
          value={stats.drafts}
          icon={Clock}
          color="bg-orange-500"
          delay={0.3}
          description="In progress"
        />
        <StatCard
          title="Analytics"
          value={<TrendingUp className="h-8 w-8 text-primary-600" />}
          icon={BarChart3}
          color="bg-purple-500"
          delay={0.4}
          description="View insights"
        />
      </div>

      {/* Expos Table */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Your Expos</CardTitle>
                <CardDescription>Manage aur track all your expos</CardDescription>
              </div>
              <Link to="/expos" className="text-sm text-primary-600 hover:text-primary-700">
                View All
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8 text-gray-500">Loading...</div>
            ) : expos.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Title</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Dates</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Location</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-100">
                    {expos.map((x, idx) => (
                      <motion.tr
                        key={x._id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-4 py-3 text-sm text-gray-800 font-medium">{x.title}</td>
                        <td className="px-4 py-3 text-sm">
                          <Badge
                            variant={x.status === "published" ? "success" : x.status === "draft" ? "secondary" : "warning"}
                          >
                            {x.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700">
                          {new Date(x.dateStart).toLocaleDateString()} - {new Date(x.dateEnd).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700">{x.location}</td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex gap-3">
                            <Link
                              to={`/expos/${x._id}`}
                              className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                            >
                              Open
                            </Link>
                            <Link
                              to={`/organizer/expos/${x._id}/manage`}
                              className="text-gray-600 hover:text-gray-800 text-sm"
                            >
                              Manage
                            </Link>
                            <Link
                              to={`/analytics?expo=${x._id}`}
                              className="text-purple-600 hover:text-purple-700 text-sm"
                            >
                              Analytics
                            </Link>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12">
                <Building2 className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                <p className="text-gray-500 mb-4">No expos created yet.</p>
                <Button asChild>
                  <Link to="/expos/new">
                    <Plus size={16} className="mr-2" /> Create Your First Expo
                  </Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Drafts Section */}
      {drafts.length > 0 && (
        <motion.div variants={itemVariants}>
          <Card className="border-orange-200 bg-orange-50/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-orange-600" />
                Drafts ({drafts.length})
              </CardTitle>
              <CardDescription>You have {drafts.length} expo(s) that are not published yet.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {drafts.slice(0, 3).map((draft) => (
                  <div
                    key={draft._id}
                    className="flex items-center justify-between p-3 bg-white rounded-lg border border-orange-200"
                  >
                    <div>
                      <div className="font-medium text-gray-900">{draft.title}</div>
                      <div className="text-sm text-gray-500">
                        Created {new Date(draft.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <Link
                      to={`/organizer/expos/${draft._id}/manage`}
                      className="text-sm text-primary-600 hover:text-primary-700"
                    >
                      Continue Editing
                    </Link>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </motion.div>
  );
}
