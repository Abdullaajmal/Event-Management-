function ResetPassword() {
  const [formData, setFormData] = useState({ token: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (field) => (e) => {
    setFormData({ ...formData, [field]: e.target.value });
    if (errors[field]) setErrors({ ...errors, [field]: "" });
    if (success) setSuccess("");
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.token.trim()) newErrors.token = "Reset token is required";
    if (!formData.password) newErrors.password = "Password is required";
    else if (formData.password.length < 6) newErrors.password = "Password must be at least 6 characters";
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }
    return newErrors;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validate();
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    
    try {
      const data = await apiRequest("/api/auth/reset-password", { 
        method: "POST", 
        body: { token: formData.token, password: formData.password } 
      });
      setSuccess(data.message || "Password reset successful! You can now login.");
      setFormData({ token: "", password: "", confirmPassword: "" });
    } catch (err) {
      setErrors({ token: "Invalid or expired reset token" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl p-8 animate-fadeIn">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
              <Lock size={32} className="text-blue-600" />
            </div>
            <h2 className="text-3xl font-bold text-gray-800">Reset Password</h2>
            <p className="text-gray-500 mt-2">Enter your reset token and new password</p>
          </div>

          {success && <Alert type="success" message={success} />}

          <form onSubmit={onSubmit} className="space-y-2">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Reset Token</label>
              <input
                type="text"
                placeholder="Enter your reset token"
                value={formData.token}
                onChange={handleChange("token")}
                className={`w-full px-4 py-3.5 bg-white border-2 rounded-xl transition-all duration-300 outline-none ${
                  errors.token ? 'border-red-400' : 'border-gray-200 focus:border-blue-500 focus:shadow-lg focus:shadow-blue-100'
                }`}
              />
              {errors.token && (
                <div className="flex items-center gap-2 mt-2 text-red-500 text-sm">
                  <AlertCircle size={16} />
                  <span>{errors.token}</span>
                </div>
              )}
            </div>

            <InputField
              icon={Lock}
              type="password"
              placeholder="New Password"
              value={formData.password}
              onChange={handleChange("password")}
              error={errors.password}
            />

            <InputField
              icon={Lock}
              type="password"
              placeholder="Confirm New Password"
              value={formData.confirmPassword}
              onChange={handleChange("confirmPassword")}
              error={errors.confirmPassword}
            />

            <div className="pt-4">
              <Button type="submit" loading={loading}>
                {loading ? "Resetting..." : "Reset Password"}
              </Button>
            </div>
          </form>

          <div className="mt-6 text-center">
            <Link to="/login" className="text-blue-600 hover:text-blue-700 transition-colors inline-flex items-center gap-2">
              <span>←</span> Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

// Demo App with Tab Navigation
export default function AuthDemo() {
  const [activeTab, setActiveTab] = useState("register");

  const tabs = [
    { id: "register", label: "Register" },
    { id: "login", label: "Login" },
    { id: "forgot", label: "Forgot Password" },
    { id: "reset", label: "Reset Password" }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex gap-2 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-4 font-medium transition-all duration-300 border-b-2 whitespace-nowrap ${
                  activeTab === tab.id
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div>
        {activeTab === "register" && <Register />}
        {activeTab === "login" && <Login />}
        {activeTab === "forgot" && <ForgotPassword />}
        {activeTab === "reset" && <ResetPassword />}
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out;
        }
        .animate-slideDown {
          animation: slideDown 0.3s ease-out;
        }
        .animate-shake {
          animation: shake 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}