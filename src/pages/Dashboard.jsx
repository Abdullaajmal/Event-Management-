import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { apiRequest, getToken } from "../api/client";
import { useAuth } from "../context/AuthContext";
import {
  Calendar,
  Users,
  Building2,
  Package,
  MessageSquare,
  ClipboardCheck,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  ChevronRight,
  TrendingUp,
  Activity,
  Clock
} from "lucide-react";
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

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ expos: 0, events: 0, bookings: 0, messages: 0 });
  const [events, setEvents] = useState([]);
  const [expos, setExpos] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        setLoading(true);
        const [exposData, eventsData, bookingsData] = await Promise.all([
          apiRequest("/api/expos").catch(() => ({ expos: [] })),
          apiRequest("/api/events").catch(() => ({ events: [] })),
          user ? apiRequest("/api/bookings/me", { token: getToken() }).catch(() => ({ bookings: [] })) : Promise.resolve({ bookings: [] })
        ]);

        setStats({
          expos: exposData.expos?.length || 0,
          events: eventsData.events?.length || 0,
          bookings: bookingsData.bookings?.length || 0,
          messages: 0
        });
        setExpos(exposData.expos || []);
        setEvents(eventsData.events || []);
        setBookings(bookingsData.bookings || []);
      } catch (err) {
        console.error("Failed to load stats", err);
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, [user]);

  const StatCard = ({ title, value, icon: Icon, change, changeType, color, link, delay = 0 }) => {
    const ChangeIcon = changeType === "up" ? ArrowUpRight : ArrowDownRight;
    const content = (
      <motion.div
        variants={itemVariants}
        initial="hidden"
        animate="visible"
        transition={{ delay }}
        whileHover={{ scale: 1.02, y: -4 }}
        className="h-full"
      >
        <Card className="h-full hover:shadow-lg transition-all duration-300 cursor-pointer border-l-4"
          style={{ borderLeftColor: color.replace("bg-", "#").replace("-500", "") || "#0284c7" }}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">{title}</CardTitle>
            <div className={`p-2 rounded-lg ${color}`}>
              <Icon className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900 mb-1">{loading ? "..." : value}</div>
            {change && (
              <div className={`flex items-center gap-1 text-xs font-semibold mt-2 ${
                changeType === "up" ? "text-green-600" : "text-red-600"
              }`}>
                <ChangeIcon size={14} />
                <span>{change}</span>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    );

    if (link) {
      return <Link to={link}>{content}</Link>;
    }
    return content;
  };

  const upcomingEvents = useMemo(() => {
    return [...events]
      .filter(e => e.date)
      .sort((a,b) => new Date(a.date) - new Date(b.date))
      .slice(0, 5);
  }, [events]);

  const recentBookings = useMemo(() => {
    return [...bookings].slice(0, 5);
  }, [bookings]);

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Hero Section */}
      <motion.div
        variants={itemVariants}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary-50 via-primary-100 to-primary-200 shadow-xl"
      >
        <div className="absolute inset-0 bg-grid-primary-900/[0.02] bg-[size:20px_20px]" />
        <div className="relative p-8 md:p-12">
          <motion.h1
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="text-3xl md:text-4xl font-bold mb-2 text-gray-900"
          >
            Welcome back, {user?.name}!
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="text-gray-900 text-lg mb-6 font-medium"
          >
            Plan, analyze aur manage your expos seamlessly.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex flex-wrap gap-3"
          >
            {(user?.role === "organizer" || user?.role === "admin") && (
              <Link
                to="/expos/new"
                className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-white hover:bg-gray-50 text-gray-900 shadow-md font-semibold rounded-lg transition-all duration-200 hover:shadow-lg"
              >
                <Plus size={16} /> Create Expo
              </Link>
            )}
            <Link
              to="/events/new"
              className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-white hover:bg-gray-50 text-gray-900 shadow-md font-semibold rounded-lg transition-all duration-200 hover:shadow-lg"
            >
              <Plus size={16} /> Create Event
            </Link>
          </motion.div>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <motion.div
        variants={itemVariants}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        <StatCard
          title="Total Expos"
          value={stats.expos}
          icon={Building2}
          change={stats.expos ? "+12%" : undefined}
          changeType="up"
          color="bg-blue-500"
          link="/expos"
          delay={0.1}
        />
        <StatCard
          title="Active Events"
          value={stats.events}
          icon={Calendar}
          change={stats.events ? "+8%" : undefined}
          changeType="up"
          color="bg-green-500"
          link="/events"
          delay={0.2}
        />
        <StatCard
          title="My Bookings"
          value={stats.bookings}
          icon={ClipboardCheck}
          color="bg-purple-500"
          link="/bookings"
          delay={0.3}
        />
        <StatCard
          title="Messages"
          value={stats.messages}
          icon={MessageSquare}
          color="bg-orange-500"
          link="/messages"
          delay={0.4}
        />
      </motion.div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left column */}
        <div className="space-y-6 xl:col-span-2">
          {/* Upcoming Events */}
          <motion.div variants={itemVariants}>
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="h-5 w-5 text-primary-600" />
                      Upcoming Events
                    </CardTitle>
                    <CardDescription>Your upcoming events list</CardDescription>
                  </div>
                  <Link to="/events" className="text-sm text-primary-600 hover:text-primary-700 inline-flex items-center gap-1">
                    View All <ChevronRight size={16} />
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                {upcomingEvents.length ? (
                  <div className="space-y-3">
                    {upcomingEvents.map((e, idx) => (
                      <motion.div
                        key={e._id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="flex items-center justify-between p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex-1">
                          <div className="font-semibold text-gray-900">{e.title}</div>
                          <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                            <span className="flex items-center gap-1">
                              <Clock size={14} />
                              {new Date(e.date).toLocaleDateString()}
                            </span>
                            <span>{e.location}</span>
                          </div>
                        </div>
                        <Badge variant="outline">{e.status || "upcoming"}</Badge>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Calendar className="h-12 w-12 mx-auto mb-2 text-gray-400" />
                    <p className="text-gray-700 font-medium">No upcoming events.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Quick Actions */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(user?.role === "organizer" || user?.role === "admin") && (
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Card className="cursor-pointer hover:shadow-lg transition-all">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="p-3 bg-blue-100 rounded-lg">
                        <Building2 className="text-blue-600" size={24} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">Create Expo</h3>
                        <p className="text-sm text-gray-500">Start a new expo event</p>
                      </div>
                    </div>
                    <Link to="/expos/new" className="inline-flex items-center text-sm font-medium text-primary-600 hover:text-primary-700">
                      Create Now <ArrowUpRight size={16} className="ml-1" />
                    </Link>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Card className="cursor-pointer hover:shadow-lg transition-all">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="p-3 bg-green-100 rounded-lg">
                      <Calendar className="text-green-600" size={24} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Create Event</h3>
                      <p className="text-sm text-gray-500">Add a new event</p>
                    </div>
                  </div>
                  <Link to="/events/new" className="inline-flex items-center text-sm font-medium text-primary-600 hover:text-primary-700">
                    Create Now <ArrowUpRight size={16} className="ml-1" />
                  </Link>
                </CardContent>
              </Card>
            </motion.div>

            {(user?.role === "exhibitor" || user?.role === "admin") && (
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Card className="cursor-pointer hover:shadow-lg transition-all">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="p-3 bg-purple-100 rounded-lg">
                        <Package className="text-purple-600" size={24} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">Exhibitor Profile</h3>
                        <p className="text-sm text-gray-500">Manage your profile</p>
                      </div>
                    </div>
                    <Link to="/exhibitor/profile" className="inline-flex items-center text-sm font-medium text-primary-600 hover:text-primary-700">
                      Manage <ArrowUpRight size={16} className="ml-1" />
                    </Link>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </motion.div>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Recent Bookings */}
          <motion.div variants={itemVariants}>
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <ClipboardCheck className="h-5 w-5 text-primary-600" />
                      Recent Bookings
                    </CardTitle>
                    <CardDescription>Your latest bookings</CardDescription>
                  </div>
                  <Link to="/bookings" className="text-sm text-primary-600 hover:text-primary-700 inline-flex items-center gap-1">
                    View All <ChevronRight size={16} />
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                {user ? (
                  recentBookings.length ? (
                    <div className="space-y-3">
                      {recentBookings.map((b, idx) => (
                        <motion.div
                          key={b._id}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.1 }}
                          className="flex items-center justify-between p-3 rounded-lg border border-gray-200 hover:bg-gray-50"
                        >
                          <div>
                            <div className="text-sm font-medium text-gray-900">{b.event?.title || "Event"}</div>
                            <div className="text-xs text-gray-600">Qty: {b.quantity}</div>
                          </div>
                          <Badge variant={b.status === "confirmed" ? "success" : "warning"}>
                            {b.status}
                          </Badge>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <ClipboardCheck className="h-12 w-12 mx-auto mb-2 text-gray-400" />
                      <p className="text-gray-700 font-medium">No bookings yet.</p>
                    </div>
                  )
                ) : (
                  <div className="text-gray-700 text-sm font-medium">Login to see your bookings.</div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Profile Widget */}
          <motion.div variants={itemVariants}>
            <Card>
              <CardHeader>
                <CardTitle>Profile</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center shadow-lg">
                    <span className="text-white font-bold text-lg">{user?.name?.charAt(0).toUpperCase()}</span>
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">{user?.name}</div>
                    <Badge variant="secondary" className="mt-1 capitalize">{user?.role}</Badge>
                  </div>
                </div>
                <Button asChild variant="outline" className="w-full">
                  <Link to="/settings">Open Settings</Link>
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
