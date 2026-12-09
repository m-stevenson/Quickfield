import { useNavigate } from "react-router";
import LoginForm from "../components/LoginForm";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
    const navigate = useNavigate();
    const { enterPreview } = useAuth();

    function handlePreview() {
        enterPreview();
        navigate("/dashboard");
    }

    function handleLoginSuccess() {
        navigate("/dashboard", { replace: true });
    }

    return (
        <main className="flex min-h-screen items-center justify-center bg-gray-50 p-6">
            <section className="w-full max-w-md rounded-xl bg-white p-8 shadow-sm">
                <LoginForm onSuccess={handleLoginSuccess}></LoginForm>

                {import.meta.env.DEV && (
                        <button className="flex w-full mt-2 justify-center rounded-md bg-green-600 p-3 font-medium text-white disabled:opacity-60 hover:cursor-pointer" 
                        onClick={handlePreview}
                        >Preview
                        </button>
                )}

            </section>
        </main>
    )
}