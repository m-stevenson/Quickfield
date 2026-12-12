import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { Wrench, ChevronRight, InfoIcon } from "lucide-react";
import type { Role } from "../types";

export default function DemoLogin() {
  const { enterPreview } = useAuth();
  const navigate = useNavigate();

  function handlePreview(role: Role) {
    enterPreview(role);
    navigate("/dashboard");
  }

  return (
    <div className="flex flex-col gap-4 max-w-md mx-auto justify-center h-screen">
      <div className="flex flex-col justify-center p-6 border border-gray-200">
        <div className="flex h-16 shrink-0 items-center justify-center gap-3 border-b border-gray-200 px-4">
          <div className="rounded-lg bg-green-600 p-2 text-white">
            <Wrench size={20} />
          </div>

          <span className="text-lg font-semibold tracking-tight">
            Quickfield
          </span>
        </div>

        <p className="text-center mt-4 text-sm text-gray-500">
          Choose a role to explore Quickfield order management
        </p>

          <div className="flex items-center w-60 mx-auto flex-col mt-4 gap-1">
            <button
              className="flex items-center justify-between w-full rounded-lg px-3 py-2.5
          text-sm font-medium transition-colors duration-150 
          text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              onClick={() => handlePreview("EMPLOYEE")}
            >
              Preview as Employee
              <ChevronRight size={16} />
            </button>
            <button
              className="flex items-center justify-between w-full rounded-lg px-3 py-2.5
          text-sm font-medium transition-colors duration-150 
          text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              onClick={() => handlePreview("MANAGER")}
            >
              Preview as Manager
              <ChevronRight size={16} />
            </button>
            <button
              className="flex items-center justify-between w-full rounded-lg px-3 py-2.5
          text-sm font-medium transition-colors duration-150 
          text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              onClick={() => handlePreview("ADMIN")}
            >
              Preview as Admin
              <ChevronRight size={16} />
            </button>
          </div>


        <div className="text-center text-xs text-gray-500 border-t border-gray-200 mt-4">
          <p className="mt-2 flex justify-center">
            <InfoIcon size={16} className="mr-1"/>
            Mock data for demo purposes
          </p>
        </div>
      </div>
    </div>
  );
}
