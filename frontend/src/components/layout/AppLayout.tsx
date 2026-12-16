import { useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router";

import Sidebar from "./Sidebar";
import Header from "./Header";

export default function AppLayout() {
  const sidebarDialogRef = useRef<HTMLDialogElement>(null);

  const location = useLocation();

  function openSidebar() {
    const dialog = sidebarDialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  }

  function closeSidebar() {
    sidebarDialogRef.current?.close();
  }

  // Close the sidebar when navigating to another page.
  useEffect(() => {
    sidebarDialogRef.current?.close();
  }, [location.key]);

  // Close the mobile sidebar when resizing to desktop.
  useEffect(() => {
    const breakpoint = window.matchMedia("(min-width: 64rem)");

    function handleBreakpointChange() {
      if (breakpoint.matches) {
        sidebarDialogRef.current?.close();
      }
    }

    breakpoint.addEventListener("change", handleBreakpointChange);

    return () => {
      breakpoint.removeEventListener("change", handleBreakpointChange);
    };
  }, []);

  return (
    <div className="flex h-dvh w-full overflow-hidden">
      {/* Desktop sidebar */}
      <div className="hidden h-full w-60 shrink-0 lg:block">
        <Sidebar />
      </div>

      {/* Mobile sidebar */}
      <dialog
        id="mobile-navigation"
        ref={sidebarDialogRef}
        aria-label="Main navigation"
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closeSidebar();
          }
        }}
        className="fixed inset-y-0 left-0 right-auto m-0
                   h-dvh max-h-none w-[85vw] max-w-72
                   overflow-hidden border-0 bg-white p-0
                   shadow-xl backdrop:bg-black/40 lg:hidden"
      >
        <Sidebar onClose={closeSidebar} />
      </dialog>

      {/* Main application */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <Header onOpenMenu={openSidebar} />

        <main
          className="min-h-0 min-w-0 flex-1 overflow-y-auto
                     bg-gray-50 p-3 sm:p-4 lg:p-6"
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}