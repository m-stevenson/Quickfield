import { CircleUser, Menu } from "lucide-react";
import { useMyProfile } from "../../features/settings/hooks/useMyProfile";

interface HeaderProps {
  onOpenMenu: () => void;
}

export default function Header({ onOpenMenu }: HeaderProps) {
  const { data: employee } = useMyProfile();

  return (
    <header
      className="flex h-16 shrink-0 items-center
                 justify-between gap-3 border-b
                 border-gray-200 bg-white px-3
                 sm:px-4 lg:justify-end lg:px-6"
    >
      {/* Mobile navigation and branding */}
      <div className="flex min-w-0 items-center gap-2 lg:hidden">
        <button
          type="button"
          aria-label="Open navigation"
          aria-haspopup="dialog"
          aria-controls="mobile-navigation"
          onClick={onOpenMenu}
          className="flex size-11 shrink-0 items-center
                     justify-center rounded-lg text-gray-700
                     hover:bg-gray-100"
        >
          <Menu size={24} />
        </button>

        <span className="truncate text-base font-semibold tracking-tight">
          Quickfield
        </span>
      </div>

      {/* Employee information */}
      <div className="flex min-w-0 items-center gap-2">
        <div className="min-w-0 text-right">
          <h2 className="truncate text-sm font-semibold sm:text-lg">
            {employee?.firstName}
          </h2>

          <p className="text-xs font-medium text-gray-500">
            {employee?.role}
          </p>
        </div>

        <div className="shrink-0 p-1 sm:p-2">
          <CircleUser
            size={32}
            className="size-7 sm:size-8"
          />
        </div>
      </div>
    </header>
  );
}