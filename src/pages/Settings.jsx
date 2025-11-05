import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../api/client";
import { Lock, Bell, User } from "lucide-react";

export default function Settings() {
  const { user } = useAuth();
  const [tab, setTab] = useState("profile");

  // Password form
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingPwd, setSavingPwd] = useState(false);
  const [pwdInfo, setPwdInfo] = useState("");
  const [pwdErr, setPwdErr] = useState("");

  // Preferences (local only for now)
  const [prefs, setPrefs] = useState({ emailNotifications: true, pushNotifications: false, theme: "light" });
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("prefs") || "null");
      if (saved) setPrefs(saved);
    } catch {}
  }, []);
  const savePrefs = () => {
    localStorage.setItem("prefs", JSON.stringify(prefs));
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setSavingPwd(true);
    setPwdInfo("");
    setPwdErr("");
    try {
      await apiRequest("/api/auth/change-password", { method: "POST", body: { currentPassword, newPassword } });
      setPwdInfo("Password changed successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setTimeout(() => setPwdInfo(""), 2500);
    } catch (err) {
      setPwdErr(err.message || "Failed to change password");
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          <p className="text-gray-500 mt-1">Manage account and preferences</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200">
        <div className="flex gap-2 px-4 pt-4">
          {[
            { key: "profile", label: "Profile", icon: User },
            { key: "password", label: "Password", icon: Lock },
            { key: "preferences", label: "Preferences", icon: Bell },
          ].map(({ key, label, icon: Icon }) => (
            <button key={key} onClick={() => setTab(key)} className={`px-4 py-2 rounded-t-lg text-sm font-medium flex items-center gap-2 ${tab === key ? "bg-primary-50 text-primary-700" : "text-gray-600 hover:text-gray-800"}`}>
              <Icon size={16} /> {label}
            </button>
          ))}
        </div>
        <div className="p-6 border-t border-gray-200">
          {tab === "profile" && (
            <div className="space-y-4">
              <div className="text-sm text-gray-600">These details are pulled from your account.</div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Name</label>
                  <input className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 bg-gray-50" value={user?.name || ""} readOnly />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Email</label>
                  <input className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 bg-gray-50" value={user?.email || ""} readOnly />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Role</label>
                  <input className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 bg-gray-50 capitalize" value={user?.role || ""} readOnly />
                </div>
              </div>
              <div className="text-xs text-gray-500">Profile editing can be enabled later with an update endpoint.</div>
            </div>
          )}

          {tab === "password" && (
            <form onSubmit={changePassword} className="space-y-4 max-w-xl">
              {pwdInfo && <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg">{pwdInfo}</div>}
              {pwdErr && <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">{pwdErr}</div>}
              <div>
                <label className="text-sm font-medium text-gray-700">Current Password</label>
                <input type="password" className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">New Password</label>
                <input type="password" className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
              </div>
              <button type="submit" disabled={savingPwd} className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">{savingPwd ? "Saving..." : "Change Password"}</button>
            </form>
          )}

          {tab === "preferences" && (
            <div className="space-y-4 max-w-xl">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-gray-800">Email Notifications</div>
                  <div className="text-sm text-gray-500">Receive updates about sessions and booths</div>
                </div>
                <input type="checkbox" checked={prefs.emailNotifications} onChange={(e) => setPrefs({ ...prefs, emailNotifications: e.target.checked })} />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-gray-800">Push Notifications</div>
                  <div className="text-sm text-gray-500">Enable browser push notifications</div>
                </div>
                <input type="checkbox" checked={prefs.pushNotifications} onChange={(e) => setPrefs({ ...prefs, pushNotifications: e.target.checked })} />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Theme</label>
                <select className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2" value={prefs.theme} onChange={(e) => setPrefs({ ...prefs, theme: e.target.value })}>
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                  <option value="system">System</option>
                </select>
              </div>
              <button onClick={savePrefs} className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">Save Preferences</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


