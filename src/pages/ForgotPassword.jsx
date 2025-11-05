import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail } from "lucide-react";
import { InputField, Button, Alert } from "../features/auth/components/UI";
import { apiRequest } from "../api/client";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setEmail(e.target.value);
    if (error) setError("");
    if (success) setSuccess("");
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    
    if (!email.trim()) {
      setError("Email is required");
      return;
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      setError("Invalid email format");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");
    
    try {
      const data = await apiRequest("/api/auth/forgot-password", { 
        method: "POST", 
        body: { email } 
      });
      setSuccess("Password reset link has been sent to your email!");
      if (data?.token) setToken(data.token);
    } catch (err) {
      setError("Failed to send reset link. Please try again.");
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
              <Mail size={32} className="text-blue-600" />
            </div>
            <h2 className="text-3xl font-bold text-gray-800">Forgot Password?</h2>
            <p className="text-gray-500 mt-2">Enter your email to reset your password</p>
          </div>

          {error && <Alert type="error" message={error} onClose={() => setError("")} />}
          {success && <Alert type="success" message={success} />}

          {token && (
            <div className="mb-4 p-4 bg-yellow-50 border-2 border-yellow-200 rounded-xl">
              <p className="text-sm text-yellow-800 mb-2 font-semibold">Demo Reset Token:</p>
              <code className="text-xs bg-white p-2 rounded block break-all">{token}</code>
              <p className="text-xs text-yellow-700 mt-2">Copy this token and use it on the reset page</p>
            </div>
          )}

          <form onSubmit={onSubmit} className="space-y-4">
            <InputField
              icon={Mail}
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={handleChange}
            />

            <Button type="submit" loading={loading}>
              {loading ? "Sending..." : "Send Reset Link"}
            </Button>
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
export default ForgotPassword;
