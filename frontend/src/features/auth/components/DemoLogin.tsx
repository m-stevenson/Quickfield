import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";

import {
  Wrench,
  ChevronRight,
  InfoIcon,
  ClipboardList,
  Users,
  ShieldCheck,
} from "lucide-react";

import type { Role } from "../types";

const previewRoles = [
  {
    role: "EMPLOYEE",
    label: "Preview as Employee",
    icon: ClipboardList,
  },
  {
    role: "MANAGER",
    label: "Preview as Manager",
    icon: Users,
  },
  {
    role: "ADMIN",
    label: "Preview as Admin",
    icon: ShieldCheck,
  },
] as const;

export default function DemoLogin() {
  const { enterPreview } = useAuth();
  const navigate = useNavigate();

  function handlePreview(role: Role) {
    enterPreview(role);
    navigate("/dashboard");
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
        {/* Branding */}
        <div
          className="flex items-center justify-center
                     gap-3 border-b border-gray-200 pb-5"
        >
          <div className="shrink-0 rounded-lg bg-green-600 p-2.5 text-white">
            <Wrench size={22} />
          </div>

          <h1 className="text-xl font-semibold tracking-tight">Quickfield</h1>
        </div>

        {/* Introduction */}
        <div className="mt-5 text-center">
          <h2 className="text-lg font-semibold">Explore Quickfield</h2>

          <p className="mt-2 text-sm leading-relaxed text-gray-500">
            Choose a role to explore Quickfield order management
          </p>
        </div>

        {/* Role selection */}
        <div className="mt-6 flex w-full flex-col gap-3">
          {previewRoles.map(({ role, label, icon: Icon }) => (
            <button
              key={role}
              type="button"
              onClick={() => handlePreview(role)}
              className="group flex min-h-16 w-full
                           items-center gap-3
                           border border-gray-200 bg-white
                           p-3 text-left transition-colors
                           hover:border-blue-200 hover:bg-blue-50
                           focus-visible:outline-2
                           focus-visible:outline-blue-500
                           sm:p-4"
            >
              {/* Role icon */}
              <div
                className="flex size-10 shrink-0
                             items-center justify-center
                             rounded-lg bg-gray-100
                             text-gray-600 transition-colors
                             group-hover:bg-blue-100
                             group-hover:text-blue-600"
              >
                <Icon size={20} />
              </div>

              {/* Role information */}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-gray-900">{label}</p>
              </div>

              <ChevronRight
                size={18}
                className="shrink-0 text-gray-400
                             group-hover:text-blue-600"
              />
            </button>
          ))}
        </div>

        {/* Demo information footer */}
        <div className="mt-6 border-t border-gray-200 pt-4">
          <div className="flex items-center justify-center gap-2">
            <InfoIcon size={16} className="shrink-0 text-gray-400" />

            <p className="text-xs text-gray-500">Mock data for demo purposes</p>
          </div>
        </div>
      </section>
    </main>
  );
}
