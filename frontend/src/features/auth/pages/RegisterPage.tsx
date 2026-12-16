import { Navigate, useNavigate } from "react-router";

import RegisterForm from "../components/RegisterForm";
import { IS_DEMO_MODE } from "../../../config/environment";

export default function RegisterPage() {
  const navigate = useNavigate();

  function handleRegisterSuccess() {
    navigate("/dashboard", { replace: true });
  }

  if (IS_DEMO_MODE) {
    return <Navigate to="/login" replace />;
  }

  return (
    <main
      className="flex min-h-dvh w-full flex-col
                 items-center bg-gray-50
                 p-4 sm:p-6"
    >
      <section
        className="my-auto w-full max-w-md
                   border border-gray-200 bg-white
                   p-5 shadow-sm sm:p-8"
      >
        <RegisterForm onSuccess={handleRegisterSuccess} />
      </section>
    </main>
  );
}