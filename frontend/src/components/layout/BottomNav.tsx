import { NavLink } from "react-router-dom";

const navItems = [
  { to: "/dashboard", label: "Home", icon: "🏠" },
  { to: "/progress", label: "Progress", icon: "📊" },
  { to: "/groups", label: "Groups", icon: "👥" },
  { to: "/profile", label: "Profile", icon: "👤" },
];

export function BottomNav() {
  return (
    <nav className="fixed bottom-6 inset-x-0 z-50 flex justify-center px-4 animate-slide-up">
      <div className="w-full max-w-sm glass-panel rounded-full flex justify-around items-center h-[4.5rem] px-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `relative flex flex-col items-center justify-center w-16 h-14 rounded-2xl transition-all duration-300 ${
                isActive
                  ? "text-primary scale-110"
                  : "text-ink-muted hover:text-ink hover:scale-105"
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span className="absolute inset-0 bg-primary/10 rounded-2xl -z-10 animate-fade-in"></span>
                )}
                <span className="text-2xl mb-0.5">{item.icon}</span>
                <span className={`text-[10px] tracking-wide transition-all ${isActive ? 'font-bold' : 'font-medium'}`}>
                  {item.label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
