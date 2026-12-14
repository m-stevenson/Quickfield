import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router";

interface RegisterFormProps {
  onSuccess: () => void;
}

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

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isLoading) return;

    setError(null);
    setIsLoading(true);

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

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
    <form onSubmit={handleSubmit} className="flex w-full flex-col gap-4">
      <div>
        <h1 className="text-2xl pb-1">Create a Quickfield account</h1>
        <p className="text-sm">
          or{" "}
          <Link className="text-blue-500 hover:cursor-pointer" to="/login">
            login
          </Link>
        </p>
      </div>

      {error && (
        <p role="alert" className="bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="flex flex-col gap-1">
        <label htmlFor="firstName" className="text-sm font-medium">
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
          className="border border-gray-300 p-3"
          placeholder="Enter your first name"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="lastName" className="text-sm font-medium">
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
          className="border border-gray-300 p-3"
          placeholder="Enter your last name"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="phone" className="text-sm font-medium">
          Phone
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
          className="border border-gray-300 p-3"
          placeholder="Enter phone #"
        />
      </div>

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
          className="border border-gray-300 p-3"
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
          autoComplete="new-password"
          type="password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          disabled={isLoading}
          className="border border-gray-300 p-3"
          placeholder="Enter your password"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="confirm-password" className="text-sm font-medium">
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
          className="border border-gray-300 p-3"
          placeholder="Confirm password"
        />
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="bg-blue-600 p-3 font-medium text-white disabled:opacity-60 hover:cursor-pointer"
      >
        {isLoading ? "Creating account..." : "Register"}
      </button>
    </form>
  );
}
