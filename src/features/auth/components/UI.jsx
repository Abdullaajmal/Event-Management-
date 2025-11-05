import { useState } from "react";
import { Eye, EyeOff, Mail, Lock, User, AlertCircle, CheckCircle, Loader } from "lucide-react";

export function InputField({ icon: Icon, type = "text", placeholder, value, onChange, error, onFocus, onBlur }) {
  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const inputType = type === "password" && showPassword ? "text" : type;

  return (
    <div className="mb-4">
      <div className={`relative transition-all duration-300 ${isFocused ? 'transform scale-102' : ''}`}>
        <div className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors duration-300 ${
          isFocused ? 'text-blue-600' : 'text-gray-400'
        }`}>
          {Icon ? <Icon size={20} /> : null}
        </div>
        <input
          type={inputType}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          onFocus={(e) => {
            setIsFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            onBlur?.(e);
          }}
          className={`w-full pl-12 pr-12 py-3.5 bg-white border-2 rounded-xl transition-all duration-300 outline-none ${
            error 
              ? 'border-red-400 focus:border-red-500' 
              : isFocused 
                ? 'border-blue-500 shadow-lg shadow-blue-100' 
                : 'border-gray-200 hover:border-gray-300'
          }`}
        />
        {type === "password" && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        )}
      </div>
      {error && (
        <div className="flex items-center gap-2 mt-2 text-red-500 text-sm animate-shake">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}

export function Button({ children, loading, type = "button", onClick, variant = "primary" }) {
  const variants = {
    primary: "bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-200",
    secondary: "bg-gray-100 hover:bg-gray-200 text-gray-700"
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={loading}
      className={`w-full py-3.5 rounded-xl font-semibold transition-all duration-300 flex items-center justify-center gap-2 ${
        variants[variant]
      } ${loading ? 'opacity-70 cursor-not-allowed' : 'hover:scale-105 active:scale-95'}`}
    >
      {loading && <Loader className="animate-spin" size={20} />}
      {children}
    </button>
  );
}

export function Alert({ type = "error", message, onClose }) {
  if (!message) return null;

  const styles = {
    error: "bg-red-50 border-red-200 text-red-700",
    success: "bg-green-50 border-green-200 text-green-700"
  };

  const Icon = type === "error" ? AlertCircle : CheckCircle;

  return (
    <div className={`mb-4 p-4 border-2 rounded-xl flex items-start gap-3 animate-slideDown ${styles[type]}`}>
      <Icon size={20} className="flex-shrink-0 mt-0.5" />
      <p className="flex-1 text-sm">{message}</p>
      {onClose && (
        <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
          ×
        </button>
      )}
    </div>
  );
}

export const Icons = { Mail, Lock, User };








