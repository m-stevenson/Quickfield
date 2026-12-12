import { useNavigate } from "react-router";
import LoginForm from "../components/LoginForm";
import DemoLogin from "../components/DemoLogin";
import { IS_DEMO_MODE } from "../../../config/environment";

export default function LoginPage() {
    const navigate = useNavigate();
    
    function handleLoginSuccess() {
        navigate("/dashboard", { replace: true });
    }

    return (
        IS_DEMO_MODE ? <DemoLogin /> : 
        <main className="flex min-h-screen items-center justify-center bg-gray-50 p-6">
            <section className="w-full max-w-md bg-white p-8 shadow-sm">
                <LoginForm onSuccess={handleLoginSuccess}></LoginForm>
            </section>
        </main>
    );
}