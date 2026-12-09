import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router";

interface LoginFormProps {
  onSuccess: () => void;
}

export default function LoginForm({ onSuccess }: LoginFormProps) {
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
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

  const navigate = useNavigate();

  return (
    <form 
    onSubmit={handleSubmit}
    className="flex w-full flex-col gap-4"
    >
        <div>
            <h1 className="text-2xl pb-2">
                Sign in to Quickfield
            </h1>
            <p className="text-sm">
                or <button className="text-blue-500 hover:cursor-pointer" onClick={() => navigate('/register')}>create an account</button>
            </p>
        </div>

        {error && (
            <p
            role="alert"
            className="rounded-md bg-red-50 p-3 text-sm text-red-700"
            >
                {error}
            </p>
        )}

        <div className="flex flex-col gap-1">
            <label htmlFor="email" className="text-sm font-medium">
                Email address
            </label>
            <input 
            id="email"
            name="email"
            autoComplete="username"
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={isLoading}
            className="rounded-md border border-gray-300 p-3"
            placeholder="employee@example.com"
            />
        </div>

        <div className="flex flex-col gap-1">
            <label htmlFor="password" className="text-sm font-medium">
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
            className="rounded-md border border-gray-300 p-3"
            placeholder="Enter your password"
            />
        </div>

        <button
        type="submit"
        disabled={isLoading}
        className="rounded-md bg-blue-600 p-3 font-medium text-white disabled:opacity-60 hover:cursor-pointer"
        >
            {isLoading ? "Signing in..." : "Sign in"}
        </button>

    </form>
  );
}
