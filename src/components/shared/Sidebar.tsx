import { useState } from "react";
import {
  Home,
  File,
  FolderPlus,
  User,
  LogOut,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/auth";

export const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(true);
  const { logout, users, roles } = useAuth();
  const navigate = useNavigate();

  const toggleSidebar = () => setIsOpen((v) => !v);

  const allMenuItems = {
    ROLE_ADMIN: [
      { icon: <Home size={20} />, label: "Dashboard", to: "/" },
      { icon: <FolderPlus size={20} />, label: "Batch", to: "/batch" },
      { icon: <User size={20} />, label: "User", to: "/user" },
    ],
    user: [
      { icon: <File size={20} />, label: "Documents", to: "/document" },
    ],

  };

  const menuItems =
    roles
      ?.map((role) => allMenuItems[role as keyof typeof allMenuItems] || [])
      .flat()
      .filter(
        (item, index, self) => self.findIndex((i) => i.to === item.to) === index
      ) || [];

  const handleSignOut = async () => {
    try {
      await logout();
      navigate({ to: "/login", replace: true });
    } catch {
      // optionally toast error
    }
  };
  console.log(users, "users");
  console.log("roles", roles);
  return (
    <aside
      className={`bg-[#172067] text-white h-screen p-2 transition-all duration-300 relative rounded-r-xl ${
        isOpen ? "w-56" : "w-14"
      }`}
    >
      {/* Brand + Toggle */}
      <div className="flex justify-between items-center mb-6">
        <h1 className={`text-lg font-bold ${!isOpen && "hidden"}`}>DMS</h1>
        <button
          onClick={toggleSidebar}
          className="text-white absolute right-[-10px] top-1.5 bg-white rounded-full p-1 border border-[#172067]"
          aria-label={isOpen ? "Collapse sidebar" : "Expand sidebar"}
        >
          {!isOpen ? (
            <ChevronRight size={20} color="black" />
          ) : (
            <ChevronLeft size={20} color="black" />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col h-[calc(100%-2.5rem)] overflow-y-auto">
        <div className="space-y-4">
          {menuItems.map((item, index) => (
            <Link
              to={item.to}
              key={index}
              className="flex items-center gap-3 hover:bg-indigo-800 p-2 rounded cursor-pointer"
            >
              {item.icon}
              {isOpen && <span className="text-sm">{item.label}</span>}
            </Link>
          ))}

          {/* Sign Out as a visible menu item */}
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 hover:bg-indigo-800 p-2 rounded cursor-pointer text-left"
            data-testid="sidebar-signout"
          >
            <LogOut size={20} />
            {isOpen && <span className="text-sm">Sign Out</span>}
          </button>
        </div>
      </nav>
    </aside>
  );
};
