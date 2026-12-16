import { useNavigate } from "react-router";

import LoginForm from "../components/LoginForm";
import DemoLogin from "../components/DemoLogin";
import { IS_DEMO_MODE } from "../../../config/environment";

export default function LoginPage() {
  const navigate = useNavigate();

  function handleLoginSuccess() {
    navigate("/dashboard", { replace: true });
  }

  if (IS_DEMO_MODE) {
    return <DemoLogin />;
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
        <LoginForm onSuccess={handleLoginSuccess} />
      </section>
    </main>
  );
}