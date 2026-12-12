import { NavLink } from "react-router";
import { useAuth } from "../../features/auth/context/AuthContext";
import {
  ClipboardList,
  Clipboard,
  Settings,
  Users,
  LogOut,
  Wrench,
  UserGroup
} from "lucide-react";

import PreviewRoleSwitcher from "../../features/auth/components/PreviewRoleSwitcher";

export default function Sidebar() {
  const { employee, logout } = useAuth();

  const linkStyle = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-lg px-3 py-2.5
     text-sm font-medium transition-colors duration-150
     ${
       isActive
         ? "bg-blue-50 text-blue-600"
         : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
     }`;

  return (
    <aside className="flex h-full w-60 shrink-0 flex-col border-r border-gray-200">
      {/* Branding */}
      <div className="flex h-16 shrink-0 items-center gap-3 border-b border-gray-200 px-4">
        <div className="rounded-lg bg-green-600 p-2 text-white">
          <Wrench size={20} />
        </div>

        <span className="text-lg font-semibold tracking-tight">Quickfield</span>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col pt-2 mr-4 pl-2 mt-2">
        <div className="flex flex-col">
          <NavLink to="/dashboard/my-orders" className={linkStyle}>
            <ClipboardList size={18} />
            My Orders
          </NavLink>

          <NavLink to="/dashboard/settings" className={linkStyle}>
            <Settings size={18} />
            Settings
          </NavLink>
        </div>
      </nav>

      {/* Management navigation */}
      {(employee?.role === "MANAGER" || employee?.role === "ADMIN") && (
        <nav className="flex flex-col mr-4 pl-2 mt-4">
          <span className="px-3 mt-2 mb-0.5 text-xs font-semibold text-gray-400">
            Management
          </span>

          <NavLink to="/dashboard/orders" className={linkStyle}>
            <Clipboard size={18} />
            All Orders
          </NavLink>

          <NavLink to="/dashboard/employees" className={linkStyle}>
            <Users size={18} />
            Employees
          </NavLink>
        </nav>
      )}

      {/* Admin navigation */}
      {employee?.role === "ADMIN" && (
        <nav className="flex flex-col mr-4 mb-2 pl-2 mt-4">
          <span className="px-3 mt-2 mb-0.5 text-xs font-semibold text-gray-400">
            Administration
          </span>

          <NavLink to="/dashboard/customers" className={linkStyle}>
            <UserGroup size={18} />
            Customers
          </NavLink>
        </nav>
      )}

      {/* Logout */}
      <div className="mt-auto border-t border-gray-200 pt-1.5 pb-2 pl-2">
        <div className="mr-4">
          <button
            onClick={() => logout()}
            className="flex cursor-pointer items-center
                     gap-3 rounded-lg px-3 py-2.5 text-sm
                     font-medium text-gray-600 transition-colors
                     hover:bg-red-50 hover:text-red-600 w-full"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>

        <div className="pb-2 pl-2">
          <PreviewRoleSwitcher />
        </div>

      </div>
    </aside>
  );
}
