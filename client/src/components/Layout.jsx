import { Outlet, Link, useLocation } from "react-router-dom";
import { useState } from "react";

export default function Layout() {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { to: "/", label: "首页" },
    { to: "/exhibitions", label: "主题展览" },
    { to: "/browse", label: "浏览故事" },
    { to: "/submit", label: "我要投稿" },
  ];

  const isActive = (path) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-brown-800/95 text-paper-light shadow-lg sticky top-0 z-50 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-paper-light flex items-center justify-center">
                <span className="text-brown-800 font-serif text-xl font-bold">
                  村
                </span>
              </div>
              <div>
                <h1 className="text-xl md:text-2xl font-serif font-semibold tracking-wide">
                  村声
                </h1>
                <p className="text-xs text-paper-light/70">赣台眷村口述史</p>
              </div>
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive(link.to)
                      ? "bg-paper-light/20 text-white"
                      : "text-paper-light/80 hover:text-white hover:bg-paper-light/10"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <button
              className="md:hidden p-2 text-paper-light"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {menuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>

          {menuOpen && (
            <nav className="md:hidden mt-4 pb-2 border-t border-paper-light/20 pt-4">
              <div className="flex flex-col gap-1">
                {navLinks.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMenuOpen(false)}
                    className={`px-4 py-3 rounded-md text-sm font-medium transition-colors ${
                      isActive(link.to)
                        ? "bg-paper-light/20 text-white"
                        : "text-paper-light/80 hover:text-white hover:bg-paper-light/10"
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </nav>
          )}
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-brown-900 text-paper-light/70 mt-16">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-paper-light font-serif text-lg mb-3">
                关于村声
              </h3>
              <p className="text-sm leading-relaxed">
                村声是一个面向台湾眷村与江西原籍群体的口述史征集与数字展览平台，
                记录正在消散的历史记忆。
              </p>
            </div>
            <div>
              <h3 className="text-paper-light font-serif text-lg mb-3">
                快速链接
              </h3>
              <ul className="text-sm space-y-2">
                <li>
                  <Link
                    to="/exhibitions"
                    className="hover:text-paper-light transition-colors"
                  >
                    主题展览
                  </Link>
                </li>
                <li>
                  <Link
                    to="/browse"
                    className="hover:text-paper-light transition-colors"
                  >
                    浏览故事
                  </Link>
                </li>
                <li>
                  <Link
                    to="/submit"
                    className="hover:text-paper-light transition-colors"
                  >
                    我要投稿
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-paper-light font-serif text-lg mb-3">
                联系我们
              </h3>
              <p className="text-sm">
                如有任何问题或建议，欢迎通过投稿页面的联系方式与我们取得联系。
              </p>
            </div>
          </div>
          <div className="border-t border-paper-light/20 mt-8 pt-6 text-center text-xs">
            <p>© 2024 村声 · 赣台眷村口述史平台 | 抢救记忆，留住乡音</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
