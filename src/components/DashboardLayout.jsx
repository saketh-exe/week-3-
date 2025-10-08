import { useEffect, useRef, useState } from "react";
import { NavLink } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";

function cx(...args) {
  return args.filter(Boolean).join(" ");
}

export default function DashboardLayout({
  title = "Dashboard",
  userName,
  userRole,
  nav = [],
  onLogout,
  showBackButton = false,
  onBackClick,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const sidebarRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && sidebarOpen) setSidebarOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sidebarOpen]);

  useEffect(() => {
    if (sidebarOpen) {
      const firstLink = sidebarRef.current?.querySelector("a");
      firstLink?.focus();
    }
  }, [sidebarOpen]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 bg-indigo-600 text-white px-4 py-2 rounded-md"
      >
        Skip to content
      </a>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 shadow-sm">
        <div className="flex items-center gap-3 px-4 h-16">
          <button
            type="button"
            aria-label="Open sidebar"
            aria-controls="sidebar"
            aria-expanded={sidebarOpen}
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden inline-flex items-center justify-center rounded-md p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <svg
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>

          {showBackButton && onBackClick && (
            <button
              type="button"
              onClick={onBackClick}
              aria-label="Go back"
              className="inline-flex items-center gap-2 rounded-md p-2 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
              <span className="text-sm font-medium">Back</span>
            </button>
          )}

          <h1 className="font-bold text-xl text-gray-900 dark:text-gray-100">
            {title}
          </h1>

          <div className="ml-auto flex items-center gap-3">
            {userName && (
              <div className="hidden sm:block text-sm text-gray-600 dark:text-gray-300">
                <span className="font-medium">{userName}</span>
                {userRole && (
                  <span className="text-gray-400 dark:text-gray-500">
                    {" "}
                    · {userRole}
                  </span>
                )}
              </div>
            )}
            <ThemeToggle />
            {onLogout && (
              <button
                onClick={onLogout}
                className="rounded-md bg-red-600 text-white px-3 py-1.5 text-sm hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors"
              >
                Logout
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="lg:grid lg:grid-cols-[16rem_1fr]">
        {/* Desktop sidebar */}
        <aside
          id="sidebar"
          className="hidden lg:block border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 min-h-[calc(100vh-4rem)]"
          aria-label="Primary navigation"
        >
          <nav className="p-4" aria-label="Main">
            <ul className="space-y-1">
              {nav.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      cx(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                        isActive
                          ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300"
                          : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                      )
                    }
                  >
                    {item.icon && (
                      <span className="text-lg" aria-hidden="true">
                        {item.icon}
                      </span>
                    )}
                    <span>{item.label}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        {/* Mobile sidebar overlay */}
        {sidebarOpen && (
          <div
            className="lg:hidden fixed inset-0 z-50"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
          >
            <div
              className="absolute inset-0 bg-black/50"
              aria-hidden="true"
              onClick={() => setSidebarOpen(false)}
            ></div>
            <div
              ref={sidebarRef}
              className="relative h-full w-72 bg-white dark:bg-gray-950 shadow-xl"
            >
              <div className="flex items-center justify-between px-4 h-16 border-b border-gray-200 dark:border-gray-800">
                <span className="font-semibold text-gray-900 dark:text-gray-100">
                  {title}
                </span>
                <button
                  aria-label="Close sidebar"
                  className="rounded-md p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  onClick={() => setSidebarOpen(false)}
                >
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
              <nav className="p-4">
                <ul className="space-y-1">
                  {nav.map((item) => (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        onClick={() => setSidebarOpen(false)}
                        className={({ isActive }) =>
                          cx(
                            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                            isActive
                              ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300"
                              : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                          )
                        }
                      >
                        {item.icon && (
                          <span className="text-lg" aria-hidden="true">
                            {item.icon}
                          </span>
                        )}
                        <span>{item.label}</span>
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </div>
        )}

        {/* Main content */}
        <main id="main" role="main" className="p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
