import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";
import { Image } from "lucide-react";

export default function ExhibitorProfile() {
  const [profile, setProfile] = useState(null);
  const [companyName, setCompanyName] = useState("");
  const [description, setDescription] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [info, setInfo] = useState("");

  useEffect(() => {
    apiRequest("/api/exhibitors/me/profile").then((d) => {
      setProfile(d.profile);
      if (d.profile) {
        setCompanyName(d.profile.companyName || "");
        setDescription(d.profile.description || "");
        setLogoUrl(d.profile.logoUrl || "");
      }
    });
  }, []);

  const onSubmit = async (e) => {
    e.preventDefault();
    const d = await apiRequest("/api/exhibitors/me/profile", { method: "PUT", body: { companyName, description, logoUrl } });
    setProfile(d.profile);
    setInfo("Profile updated successfully.");
    setTimeout(() => setInfo(""), 2500);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Exhibitor Profile</h1>
        <p className="text-gray-500 mt-1">Manage your company details</p>
      </div>
      {info && <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg">{info}</div>}

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700">Company Name</label>
            <input
              className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              placeholder="Company Name"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Logo URL</label>
            <input
              className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              placeholder="https://..."
              value={logoUrl}
              onChange={(e) => setLogoUrl(e.target.value)}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Description</label>
            <textarea
              className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              rows={5}
              placeholder="Describe your products/services"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-4">
            <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">Save</button>
            {logoUrl ? (
              <img src={logoUrl} alt="Logo" className="h-10 object-contain" onError={(e) => (e.currentTarget.style.display = 'none')} />
            ) : (
              <div className="text-gray-400 flex items-center gap-2"><Image size={18} /> No logo preview</div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}


