import { useState, type SubmitEvent } from "react";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router";
import { IS_DEMO_MODE } from "../../../config/environment";

interface LoginFormProps {
  onSuccess: () => void;
}

const inputClassName =
  "min-h-12 w-full min-w-0 border border-gray-300 " +
  "px-3 py-3 text-base outline-none " +
  "focus:border-blue-500 focus:ring-1 focus:ring-blue-500 " +
  "disabled:opacity-60";

export default function LoginForm({ onSuccess }: LoginFormProps) {
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isLoading) return;

    setError(null);
    setIsLoading(true);

    try {
      await login({
        email: email.trim(),
        password,
      });

      onSuccess();
    } catch {
      setError("Unable to sign in");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full min-w-0 flex-col gap-4 sm:gap-5"
    >
      {/* Heading */}
      <div className="mb-1">
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
          Sign in to Quickfield
        </h1>

        {!IS_DEMO_MODE && (
          <p className="mt-2 text-sm leading-relaxed text-gray-500">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="font-medium text-blue-600 hover:underline"
            >
              Create an account
            </Link>
          </p>
        )}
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

      {/* Email address */}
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
          autoComplete="current-password"
          type="password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          disabled={isLoading}
          className={inputClassName}
          placeholder="Enter your password"
        />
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
        {isLoading ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
