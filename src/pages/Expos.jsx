import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { apiRequest, getToken } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { Building2, MapPin, Calendar, Plus, Search, Grid, List } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05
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

export default function Expos() {
  const [expos, setExpos] = useState([]);
  const [search, setSearch] = useState("");
  const [view, setView] = useState("cards");
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const loadExpos = async () => {
      try {
        setLoading(true);
        const data = await apiRequest("/api/expos", { token: getToken() });
        setExpos(data.expos || []);
      } catch (err) {
        console.error("Failed to load expos", err);
      } finally {
        setLoading(false);
      }
    };
    loadExpos();
  }, []);

  const filteredExpos = useMemo(() => expos.filter(
    (expo) =>
      expo.title?.toLowerCase().includes(search.toLowerCase()) ||
      expo.location?.toLowerCase().includes(search.toLowerCase()) ||
      expo.theme?.toLowerCase().includes(search.toLowerCase())
  ), [expos, search]);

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
          <h1 className="text-3xl font-bold text-gray-900">Expos</h1>
          <p className="text-gray-500 mt-1">Browse aur manage all expos</p>
        </div>
        {(user?.role === "organizer" || user?.role === "admin") && (
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button asChild>
              <Link to="/expos/new">
                <Plus size={20} className="mr-2" /> Create Expo
              </Link>
            </Button>
          </motion.div>
        )}
      </motion.div>

      {/* Search and View Toggle */}
      <motion.div variants={itemVariants} className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search expos by title, location, ya theme..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />
        </div>
        <div className="inline-flex bg-white border border-gray-200 rounded-lg overflow-hidden">
          <button
            onClick={() => setView("cards")}
            className={`px-3 py-2 text-sm transition-colors flex items-center gap-2 ${
              view === "cards" ? "bg-primary-50 text-primary-700" : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            <Grid size={16} /> Cards
          </button>
          <button
            onClick={() => setView("table")}
            className={`px-3 py-2 text-sm transition-colors flex items-center gap-2 ${
              view === "table" ? "bg-primary-50 text-primary-700" : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            <List size={16} /> Table
          </button>
        </div>
      </motion.div>

      {/* Results Count */}
      {search && (
        <motion.div variants={itemVariants}>
          <p className="text-sm text-gray-600">
            {filteredExpos.length} expo(s) found matching "{search}"
          </p>
        </motion.div>
      )}

      {/* Cards View */}
      {view === "cards" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            <div className="col-span-full text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
              <p className="text-gray-500">Loading expos...</p>
            </div>
          ) : filteredExpos.length === 0 ? (
            <motion.div
              variants={itemVariants}
              className="col-span-full text-center py-12"
            >
              <Building2 className="h-16 w-16 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-500 text-lg">
                {search ? "No expos found matching your search" : "No expos available"}
              </p>
            </motion.div>
          ) : (
            filteredExpos.map((expo, idx) => (
              <motion.div
                key={expo._id}
                variants={itemVariants}
                whileHover={{ y: -8, scale: 1.02 }}
                transition={{ duration: 0.2 }}
              >
                <Link to={`/expos/${expo._id}`}>
                  <Card className="h-full hover:shadow-xl transition-all duration-300 cursor-pointer border-l-4 border-l-primary-600">
                    <CardHeader>
                      <div className="flex items-start justify-between mb-2">
                        <div className="p-3 bg-blue-100 rounded-lg">
                          <Building2 className="text-blue-600" size={24} />
                        </div>
                        <Badge
                          variant={
                            expo.status === "published" ? "success" :
                            expo.status === "draft" ? "secondary" : "warning"
                          }
                        >
                          {expo.status}
                        </Badge>
                      </div>
                      <CardTitle className="text-xl mb-2">{expo.title}</CardTitle>
                      {expo.description && (
                        <CardDescription className="line-clamp-2">{expo.description}</CardDescription>
                      )}
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                          <MapPin size={16} className="text-primary-600" />
                          <span>{expo.location}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar size={16} className="text-primary-600" />
                          <span>
                            {new Date(expo.dateStart).toLocaleDateString()} -{" "}
                            {new Date(expo.dateEnd).toLocaleDateString()}
                          </span>
                        </div>
                        {expo.theme && (
                          <Badge variant="outline" className="mt-2">{expo.theme}</Badge>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))
          )}
        </div>
      )}

      {/* Table View */}
      {view === "table" && (
        <motion.div variants={itemVariants}>
          <Card>
            {loading ? (
              <CardContent className="p-12 text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
                <p className="text-gray-500">Loading expos...</p>
              </CardContent>
            ) : filteredExpos.length === 0 ? (
              <CardContent className="p-12 text-center">
                <Building2 className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                <p className="text-gray-500">
                  {search ? "No expos found matching your search" : "No expos available"}
                </p>
              </CardContent>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Title</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Location</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Dates</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">Action</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-100">
                    {filteredExpos.map((expo, idx) => (
                      <motion.tr
                        key={expo._id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-4 py-3 text-sm text-gray-800 font-medium">{expo.title}</td>
                        <td className="px-4 py-3 text-sm">
                          <Badge
                            variant={
                              expo.status === "published" ? "success" :
                              expo.status === "draft" ? "secondary" : "warning"
                            }
                          >
                            {expo.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700">{expo.location}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">
                          {new Date(expo.dateStart).toLocaleDateString()} - {new Date(expo.dateEnd).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button asChild variant="ghost" size="sm">
                            <Link to={`/expos/${expo._id}`}>Open</Link>
                          </Button>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </motion.div>
      )}
    </motion.div>
  );
}
