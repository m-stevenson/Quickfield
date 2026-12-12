import { CircleUser } from "lucide-react";
import { useMyProfile } from "../../features/settings/hooks/useMyProfile";

export default function Header() {
  const { data: employee } = useMyProfile();

  return (
    <header className="flex h-16 items-center justify-end border-b border-gray-200 px-6">
      <div className="text-right">
        <h2 className="text-lg font-semibold">
          {employee?.firstName}
        </h2>

        <p className="text-xs font-medium text-gray-500">
          {employee?.role}
        </p>
      </div>

      <div className="p-2">
        <CircleUser size={32} />
      </div>
    </header>
  );
}