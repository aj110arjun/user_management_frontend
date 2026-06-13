import React, { useState } from "react";
import { useAuth } from "../Context/AuthContext";
import { useNavigate, Link } from "react-router-dom";

const Signup = () => {
  const [formData, setFormData] = useState({
    email: "",
    first_name: "",
    last_name: "",
    password: "",
    password2: "",
    phone_number: "",
    location: "",
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  // Validation functions
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@([^\s@.,]+\.)+[^\s@.,]{2,}$/;
    if (!email) return "Email is required";
    if (!emailRegex.test(email)) return "Please enter a valid email address";
    if (email.length > 254) return "Email must be less than 254 characters";
    return "";
  };

  const validateName = (name, fieldName) => {
    const nameRegex = /^[A-Za-z\s\-']+$/;
    if (!name) return `${fieldName} is required`;
    if (name.length < 2) return `${fieldName} must be at least 2 characters`;
    if (name.length > 50) return `${fieldName} must be less than 50 characters`;
    if (!nameRegex.test(name))
      return `${fieldName} can only contain letters, spaces, hyphens, and apostrophes`;
    return "";
  };

  const validatePassword = (password) => {
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    if (!password) return "Password is required";
    if (password.length < 8) return "Password must be at least 8 characters";
    if (password.length > 128)
      return "Password must be less than 128 characters";
    if (!hasUpperCase)
      return "Password must contain at least one uppercase letter";
    if (!hasLowerCase)
      return "Password must contain at least one lowercase letter";
    if (!hasNumbers) return "Password must contain at least one number";
    if (!hasSpecialChar)
      return "Password must contain at least one special character";
    return "";
  };

  const validateConfirmPassword = (password, confirmPassword) => {
    if (!confirmPassword) return "Please confirm your password";
    if (password !== confirmPassword) return "Passwords do not match";
    return "";
  };

  const validatePhoneNumber = (phone) => {
    if (!phone) return ""; // Optional field
    const phoneRegex =
      /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,5}[-\s\.]?[0-9]{1,5}$/;
    if (!phoneRegex.test(phone)) return "Please enter a valid phone number";
    if (phone.length < 10) return "Phone number must be at least 10 digits";
    if (phone.length > 15) return "Phone number must be less than 15 digits";
    return "";
  };

  const validateLocation = (location) => {
    if (!location) return ""; // Optional field
    if (location.length < 2) return "Location must be at least 2 characters";
    if (location.length > 100)
      return "Location must be less than 100 characters";
    return "";
  };

  // Validate all fields
  const validateForm = () => {
    const newErrors = {
      email: validateEmail(formData.email),
      first_name: validateName(formData.first_name, "First name"),
      last_name: validateName(formData.last_name, "Last name"),
      password: validatePassword(formData.password),
      password2: validateConfirmPassword(formData.password, formData.password2),
      phone_number: validatePhoneNumber(formData.phone_number),
      location: validateLocation(formData.location),
    };

    // Remove fields with no errors
    Object.keys(newErrors).forEach((key) => {
      if (!newErrors[key]) delete newErrors[key];
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error for the field being edited
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));

    // Validate on blur
    let error = "";
    switch (name) {
      case "email":
        error = validateEmail(value);
        break;
      case "first_name":
        error = validateName(value, "First name");
        break;
      case "last_name":
        error = validateName(value, "Last name");
        break;
      case "password":
        error = validatePassword(value);
        // Also validate confirm password if it has a value
        if (formData.password2 && !error) {
          const confirmError = validateConfirmPassword(
            value,
            formData.password2,
          );
          if (confirmError) {
            setErrors((prev) => ({ ...prev, password2: confirmError }));
          }
        }
        break;
      case "password2":
        error = validateConfirmPassword(formData.password, value);
        break;
      case "phone_number":
        error = validatePhoneNumber(value);
        break;
      case "location":
        error = validateLocation(value);
        break;
      default:
        break;
    }

    if (error) {
      setErrors((prev) => ({ ...prev, [name]: error }));
    } else {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Mark all fields as touched
    const allTouched = {};
    Object.keys(formData).forEach((key) => {
      allTouched[key] = true;
    });
    setTouched(allTouched);

    // Validate all fields
    if (!validateForm()) {
      // Scroll to first error
      const firstError = document.querySelector(".error-message");
      if (firstError) {
        firstError.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }

    setLoading(true);

    // Remove password2 before sending to API
    const { password2, ...registrationData } = formData;

    const result = await register(registrationData);

    if (result.success) {
      navigate("/home");
    } else {
      if (result.error) {
        // Handle different types of API errors
        if (typeof result.error === "object") {
          setErrors(result.error);
        } else if (result.error.email) {
          setErrors({ email: result.error.email });
        } else if (result.error.non_field_errors) {
          setErrors({ general: result.error.non_field_errors.join(", ") });
        } else {
          setErrors({
            general:
              result.error.message || "Registration failed. Please try again.",
          });
        }
      } else {
        setErrors({ general: "Registration failed. Please try again." });
      }
    }
    setLoading(false);
  };

  // Helper function to check if field should show error
  const showError = (fieldName) => {
    return touched[fieldName] && errors[fieldName];
  };

  // Password strength indicator
  const getPasswordStrength = () => {
    const password = formData.password;
    if (!password) return 0;

    let strength = 0;
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength++;

    return Math.min(strength, 5);
  };

  const getPasswordStrengthText = () => {
    const strength = getPasswordStrength();
    const texts = ["", "Very Weak", "Weak", "Fair", "Good", "Strong"];
    const colors = ["", "red", "orange", "yellow", "lightgreen", "green"];
    return { text: texts[strength], color: colors[strength] };
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-lg shadow-lg">
        <div>
          <h2 className="text-center text-3xl font-extrabold text-gray-900">
            Create your account
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Please fill in all required fields
          </p>
        </div>

        {errors.general && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {errors.general}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Email <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                showError("email") ? "border-red-500" : "border-gray-300"
              }`}
            />
            {showError("email") && (
              <p className="mt-1 text-sm text-red-600 error-message">
                {errors.email}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                First Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="first_name"
                required
                value={formData.first_name}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                  showError("first_name") ? "border-red-500" : "border-gray-300"
                }`}
              />
              {showError("first_name") && (
                <p className="mt-1 text-sm text-red-600 error-message">
                  {errors.first_name}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Last Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="last_name"
                required
                value={formData.last_name}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                  showError("last_name") ? "border-red-500" : "border-gray-300"
                }`}
              />
              {showError("last_name") && (
                <p className="mt-1 text-sm text-red-600 error-message">
                  {errors.last_name}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Password <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              name="password"
              required
              value={formData.password}
              onChange={handleChange}
              onBlur={handleBlur}
              className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                showError("password") ? "border-red-500" : "border-gray-300"
              }`}
            />
            {formData.password && !errors.password && (
              <div className="mt-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-600">
                    Password strength:
                  </span>
                  <span
                    className={`text-xs font-semibold`}
                    style={{ color: getPasswordStrengthText().color }}
                  >
                    {getPasswordStrengthText().text}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1">
                  <div
                    className="bg-green-600 h-1.5 rounded-full transition-all duration-300"
                    style={{
                      width: `${(getPasswordStrength() / 5) * 100}%`,
                      backgroundColor: getPasswordStrengthText().color,
                    }}
                  ></div>
                </div>
                <ul className="mt-2 text-xs text-gray-600 space-y-1">
                  <li
                    className={
                      formData.password.length >= 8 ? "text-green-600" : ""
                    }
                  >
                    ✓ At least 8 characters
                  </li>
                  <li
                    className={
                      /[A-Z]/.test(formData.password) ? "text-green-600" : ""
                    }
                  >
                    ✓ At least one uppercase letter
                  </li>
                  <li
                    className={
                      /[a-z]/.test(formData.password) ? "text-green-600" : ""
                    }
                  >
                    ✓ At least one lowercase letter
                  </li>
                  <li
                    className={
                      /\d/.test(formData.password) ? "text-green-600" : ""
                    }
                  >
                    ✓ At least one number
                  </li>
                  <li
                    className={
                      /[!@#$%^&*(),.?":{}|<>]/.test(formData.password)
                        ? "text-green-600"
                        : ""
                    }
                  >
                    ✓ At least one special character
                  </li>
                </ul>
              </div>
            )}
            {showError("password") && (
              <p className="mt-1 text-sm text-red-600 error-message">
                {errors.password}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Confirm Password <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              name="password2"
              required
              value={formData.password2}
              onChange={handleChange}
              onBlur={handleBlur}
              className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                showError("password2") ? "border-red-500" : "border-gray-300"
              }`}
            />
            {showError("password2") && (
              <p className="mt-1 text-sm text-red-600 error-message">
                {errors.password2}
              </p>
            )}
            {formData.password2 &&
              !errors.password2 &&
              formData.password === formData.password2 && (
                <p className="mt-1 text-sm text-green-600">✓ Passwords match</p>
              )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Phone Number{" "}
              <span className="text-gray-400 text-xs">(Optional)</span>
            </label>
            <input
              type="tel"
              name="phone_number"
              value={formData.phone_number}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="e.g., +1234567890"
              className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                showError("phone_number") ? "border-red-500" : "border-gray-300"
              }`}
            />
            {showError("phone_number") && (
              <p className="mt-1 text-sm text-red-600 error-message">
                {errors.phone_number}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Location <span className="text-gray-400 text-xs">(Optional)</span>
            </label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="City, Country"
              className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                showError("location") ? "border-red-500" : "border-gray-300"
              }`}
            />
            {showError("location") && (
              <p className="mt-1 text-sm text-red-600 error-message">
                {errors.location}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <svg
                  className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Creating account...
              </>
            ) : (
              "Sign up"
            )}
          </button>

          <div className="text-center">
            <Link
              to="/login"
              className="text-sm text-blue-600 hover:text-blue-500"
            >
              Already have an account? Sign in
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Signup;
