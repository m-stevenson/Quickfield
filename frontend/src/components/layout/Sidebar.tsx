import { NavLink } from "react-router";
import { useAuth } from "../../features/auth/context/AuthContext";

import {
  ClipboardList,
  Clipboard,
  Settings,
  Users,
  LogOut,
  Wrench,
  UserGroup,
  X,
} from "lucide-react";

import PreviewRoleSwitcher from "../../features/auth/components/PreviewRoleSwitcher";

interface SidebarProps {
  onClose?: () => void;
}

export default function Sidebar({ onClose }: SidebarProps) {
  const { employee, logout } = useAuth();

  const linkStyle = ({ isActive }: { isActive: boolean }) =>
    `flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5
     text-sm font-medium transition-colors duration-150
     ${
       isActive
         ? "bg-blue-50 text-blue-600"
         : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
     }`;

  function handleLogout() {
    onClose?.();
    logout();
  }

  return (
    <aside
      className="flex h-full min-h-0 w-full flex-col
                 border-r border-gray-200 bg-white"
    >
      {/* Branding */}
      <div
        className="flex h-16 shrink-0 items-center
                   justify-between gap-2 border-b
                   border-gray-200 px-4"
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className="shrink-0 rounded-lg bg-green-600 p-2 text-white">
            <Wrench size={20} />
          </div>

          <span className="truncate text-lg font-semibold tracking-tight">
            Quickfield
          </span>
        </div>

        {/* Mobile close button */}
        {onClose && (
          <button
            type="button"
            aria-label="Close navigation"
            onClick={onClose}
            className="flex size-10 shrink-0 items-center
                       justify-center rounded-lg text-gray-500
                       hover:bg-gray-100 hover:text-gray-900"
          >
            <X size={22} />
          </button>
        )}
      </div>

      {/* Scrollable navigation */}
      <div className="min-h-0 flex-1 overflow-y-auto px-2 py-4">
        {/* Employee navigation */}
        <nav className="flex flex-col gap-1">
          <NavLink
            to="/dashboard/my-orders"
            className={linkStyle}
            onClick={onClose}
          >
            <ClipboardList size={18} className="shrink-0" />
            My Orders
          </NavLink>

          <NavLink
            to="/dashboard/settings"
            className={linkStyle}
            onClick={onClose}
          >
            <Settings size={18} className="shrink-0" />
            Settings
          </NavLink>
        </nav>

        {/* Management navigation */}
        {(employee?.role === "MANAGER" ||
          employee?.role === "ADMIN") && (
          <nav className="mt-6 flex flex-col gap-1">
            <span className="mb-1 px-3 text-xs font-semibold text-gray-400">
              Management
            </span>

            <NavLink
              to="/dashboard/orders"
              className={linkStyle}
              onClick={onClose}
            >
              <Clipboard size={18} className="shrink-0" />
              All Orders
            </NavLink>

            <NavLink
              to="/dashboard/employees"
              className={linkStyle}
              onClick={onClose}
            >
              <Users size={18} className="shrink-0" />
              Employees
            </NavLink>
          </nav>
        )}

        {/* Admin navigation */}
        {employee?.role === "ADMIN" && (
          <nav className="mt-6 flex flex-col gap-1">
            <span className="mb-1 px-3 text-xs font-semibold text-gray-400">
              Administration
            </span>

            <NavLink
              to="/dashboard/customers"
              className={linkStyle}
              onClick={onClose}
            >
              <UserGroup size={18} className="shrink-0" />
              Customers
            </NavLink>
          </nav>
        )}
      </div>

      {/* Bottom section */}
      <div className="mt-auto shrink-0 border-t border-gray-200 p-2">
        <button
          type="button"
          onClick={handleLogout}
          className="flex min-h-11 w-full cursor-pointer
                     items-center gap-3 rounded-lg px-3 py-2.5
                     text-sm font-medium text-gray-600
                     transition-colors hover:bg-red-50
                     hover:text-red-600"
        >
          <LogOut size={18} className="shrink-0" />
          Logout
        </button>

        <PreviewRoleSwitcher />
      </div>
    </aside>
  );
}