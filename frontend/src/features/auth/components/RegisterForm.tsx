import { useState, type SubmitEvent } from "react";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router";

interface RegisterFormProps {
  onSuccess: () => void;
}

const inputClassName =
  "min-h-12 w-full min-w-0 border border-gray-300 " +
  "px-3 py-3 text-base outline-none " +
  "focus:border-blue-500 focus:ring-1 focus:ring-blue-500 " +
  "disabled:opacity-60";

export default function RegisterForm({ onSuccess }: RegisterFormProps) {
  const { register } = useAuth();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isLoading) return;

    setError(null);

    // Validate passwords before entering the loading state.
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setIsLoading(true);

    try {
      await register({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        password,
      });

      onSuccess();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to register");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full min-w-0 flex-col gap-4"
    >
      {/* Heading */}
      <div className="mb-1">
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
          Create a Quickfield account
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-gray-500">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-medium text-blue-600 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>

      {/* Error message */}
      {error && (
        <p
          role="alert"
          className="wrap-break-word bg-red-50
                     p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {/* Name fields */}
      <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
        {/* First name */}
        <div className="flex min-w-0 flex-col gap-1.5">
          <label
            htmlFor="firstName"
            className="text-sm font-medium text-gray-700"
          >
            First name
          </label>

          <input
            id="firstName"
            name="firstName"
            autoComplete="given-name"
            type="text"
            required
            value={firstName}
            onChange={(event) => setFirstName(event.target.value)}
            disabled={isLoading}
            className={inputClassName}
            placeholder="First name"
          />
        </div>

        {/* Last name */}
        <div className="flex min-w-0 flex-col gap-1.5">
          <label
            htmlFor="lastName"
            className="text-sm font-medium text-gray-700"
          >
            Last name
          </label>

          <input
            id="lastName"
            name="lastName"
            autoComplete="family-name"
            type="text"
            required
            value={lastName}
            onChange={(event) => setLastName(event.target.value)}
            disabled={isLoading}
            className={inputClassName}
            placeholder="Last name"
          />
        </div>
      </div>

      {/* Phone */}
      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor="phone" className="text-sm font-medium text-gray-700">
          Phone number
        </label>

        <input
          id="phone"
          name="phone"
          autoComplete="tel"
          type="tel"
          required
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          disabled={isLoading}
          className={inputClassName}
          placeholder="Enter phone number"
        />
      </div>

      {/* Email */}
      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor="email" className="text-sm font-medium text-gray-700">
          Email address
        </label>

        <input
          id="email"
          name="email"
          autoComplete="username"
          autoCapitalize="none"
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          disabled={isLoading}
          className={inputClassName}
          placeholder="employee@example.com"
        />
      </div>

      {/* Password */}
      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor="password" className="text-sm font-medium text-gray-700">
          Password
        </label>

        <input
          id="password"
          name="password"
          autoComplete="new-password"
          type="password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          disabled={isLoading}
          className={inputClassName}
          placeholder="Enter your password"
        />
      </div>

      {/* Confirm password */}
      <div className="flex min-w-0 flex-col gap-1.5">
        <label
          htmlFor="confirm-password"
          className="text-sm font-medium text-gray-700"
        >
          Confirm password
        </label>

        <input
          id="confirm-password"
          name="confirm-password"
          autoComplete="new-password"
          type="password"
          required
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          disabled={isLoading}
          className={inputClassName}
          placeholder="Confirm your password"
        />

        {confirmPassword.length > 0 && password !== confirmPassword && (
          <p className="text-xs text-red-600">Passwords do not match.</p>
        )}
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isLoading}
        className="mt-1 min-h-12 w-full bg-blue-600
                   px-4 py-3 text-sm font-medium
                   text-white transition-colors
                   hover:bg-blue-700 disabled:opacity-60"
      >
        {isLoading ? "Creating account..." : "Register"}
      </button>
    </form>
  );
}
