import { useNavigate } from "react-router";
import RegisterForm from "../components/RegisterForm";
import { IS_DEMO_MODE } from "../../../config/environment";

export default function RegisterPage() {
    const navigate = useNavigate();
    
    function handleRegisterSuccess() {
        navigate("/dashboard", { replace: true });
    }

    return (
        IS_DEMO_MODE ? <div/> : 
        <main className="flex min-h-screen items-center justify-center bg-gray-50 p-6">
            <section className="w-full max-w-md bg-white p-8 shadow-sm">
                <RegisterForm onSuccess={handleRegisterSuccess}></RegisterForm>
            </section>
        </main>
    );
}