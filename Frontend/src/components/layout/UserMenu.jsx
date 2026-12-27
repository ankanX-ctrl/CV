import { Link, useNavigate } from "react-router-dom";
import { LayoutDashboard, LogOut, Settings, Sparkles, User } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import Dropdown, { DropdownDivider, DropdownItem } from "@/components/ui/Dropdown";
import { getInitials } from "@/utils/format";
import { toast } from "sonner";

export default function UserMenu({ compact = false }) {
  const { user, logout, aiUsage } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("Signed out successfully");
      navigate("/");
    } catch {
      toast.error("Failed to sign out cleanly");
    }
  };

  if (!user) return null;

  return (
    <Dropdown
      widthClass="w-60"
      trigger={
        <button
          type="button"
          className="flex items-center gap-2.5 rounded-lg p-1 pr-2 hover:bg-surface-muted transition-colors btn-focus"
          aria-label="Account menu"
        >
          {user.avatar ? (
            <img
              src={user.avatar}
              alt={user.name}
              className="h-8 w-8 rounded-full object-cover border border-line"
            />
          ) : (
            <div className="h-8 w-8 rounded-full bg-brand-600 text-white flex items-center justify-center text-xs font-semibold">
              {getInitials(user.name)}
            </div>
          )}
          {!compact && (
            <div className="hidden sm:block text-left max-w-[140px]">
              <p className="text-xs font-semibold text-ink truncate leading-tight">
                {user.name}
              </p>
              <p className="text-[11px] text-ink-muted truncate leading-tight">
                {user.email}
              </p>
            </div>
          )}
        </button>
      }
    >
      <div className="px-2.5 py-2 border-b border-line mb-1">
        <p className="text-xs font-semibold text-ink truncate">{user.name}</p>
        <p className="text-[11px] text-ink-muted truncate">{user.email}</p>
        {aiUsage && (
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-brand-50 dark:bg-brand-500/15 px-2 py-0.5 text-[10px] font-medium text-brand-700 dark:text-brand-300">
            <Sparkles className="h-3 w-3" />
            <span>{aiUsage.totalRequests || 0} AI generations used</span>
          </div>
        )}
      </div>

      <DropdownItem
        icon={<LayoutDashboard className="h-3.5 w-3.5" />}
        onClick={() => navigate("/dashboard")}
      >
        Dashboard
      </DropdownItem>
      <DropdownItem
        icon={<User className="h-3.5 w-3.5" />}
        onClick={() => navigate("/settings")}
      >
        Profile & Usage
      </DropdownItem>
      <DropdownItem
        icon={<Settings className="h-3.5 w-3.5" />}
        onClick={() => navigate("/settings?tab=preferences")}
      >
        Preferences
      </DropdownItem>
      <DropdownDivider />
      <DropdownItem
        danger
        icon={<LogOut className="h-3.5 w-3.5" />}
        onClick={handleLogout}
      >
        Sign out
      </DropdownItem>
    </Dropdown>
  );
}
