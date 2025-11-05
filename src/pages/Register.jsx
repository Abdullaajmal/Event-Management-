import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, User } from "lucide-react";
import { InputField, Button, Alert } from "../features/auth/components/UI";
import { useAuth } from "../context/AuthContext";

function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [formData, setFormData] = useState({ name: "", email: "", password: "", role: "attendee" });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (field) => (e) => {
    setFormData({ ...formData, [field]: e.target.value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: "" });
    }
    if (error) setError("");
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.email.trim()) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = "Invalid email format";
    if (!formData.password) newErrors.password = "Password is required";
    else if (formData.password.length < 6) newErrors.password = "Password must be at least 6 characters";
    return newErrors;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validate();
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setError("");
    setLoading(true);
    
    try {
      await register(formData.name, formData.email, formData.password, formData.role);
      nav("/");
    } catch (err) {
      setError(err.message);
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
              <User size={32} className="text-blue-600" />
            </div>
            <h2 className="text-3xl font-bold text-gray-800">Create Account</h2>
            <p className="text-gray-500 mt-2">Join us today and get started</p>
          </div>

          {error && <Alert type="error" message={error} onClose={() => setError("")} />}

          <form onSubmit={onSubmit} className="space-y-2">
            <InputField
              icon={User}
              placeholder="Full Name"
              value={formData.name}
              onChange={handleChange("name")}
              error={errors.name}
            />

            <InputField
              icon={Mail}
              type="email"
              placeholder="Email Address"
              value={formData.email}
              onChange={handleChange("email")}
              error={errors.email}
            />

            <InputField
              icon={Lock}
              type="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange("password")}
              error={errors.password}
            />

            <div>
              <label className="text-sm font-medium text-gray-700">Role</label>
              <select
                className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2"
                value={formData.role}
                onChange={handleChange("role")}
              >
                <option value="admin">Admin</option>
                <option value="organizer">Organizer</option>
                <option value="exhibitor">Exhibitor</option>
                <option value="attendee">Attendee</option>
              </select>
            </div>

            <div className="pt-4">
              <Button type="submit" loading={loading}>
                {loading ? "Creating Account..." : "Create Account"}
              </Button>
            </div>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-600">
              Already have an account?{" "}
              <Link to="/login" className="text-blue-600 font-semibold hover:text-blue-700 transition-colors">
                Login
              </Link>
            </p>
          </div>
        </div>

        <div className="text-center mt-6 text-gray-500 text-sm">
          <p>By signing up, you agree to our Terms & Privacy Policy</p>
        </div>
      </div>
    </div>
  );
}

export default Register;