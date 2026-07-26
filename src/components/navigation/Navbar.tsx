import { AnimatePresence, motion } from "framer-motion";
import { Heart, Menu, UserRound, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Logo } from "@/components/common/Logo";
import { useAppStore } from "@/store/useAppStore";

const links = [
  ["Home", "/"],
  ["Destinations", "/destinations"],
  ["Experiences", "/experiences"],
  ["Itineraries", "/itinerary"],
  ["Blog", "/blog"],
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const location = useLocation();
  const user = useAppStore((state) => state.user);

  const isHomeTop = location.pathname === "/" && !scrolled;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 34);

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <motion.header
        initial={{ y: -18, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          isHomeTop
            ? "bg-transparent py-4"
            : "border-b border-[#ececec] bg-white/95 py-2 shadow-sm backdrop-blur"
        }`}
      >
        <div className="site-container flex h-14 items-center justify-between gap-5">
          <Logo light={isHomeTop} />

          {/* Desktop Navigation */}
          <nav
            className="hidden items-center gap-6 lg:flex"
            aria-label="Primary navigation"
          >
            {links.map(([label, href]) => (
              <NavLink
                key={href}
                to={href}
                className={({ isActive }) =>
                  `relative py-2 text-sm font-bold transition ${
                    isActive
                      ? "text-orange-500"
                      : isHomeTop
                      ? "text-white/90 hover:text-white"
                      : "text-[#555] hover:text-[#111]"
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden items-center gap-2 lg:flex">
            <Link
              to="/wishlist"
              className={`icon-button ${
                isHomeTop
                  ? "!border-white/30 !bg-white/15 !text-white"
                  : ""
              }`}
              aria-label="Wishlist"
            >
              <Heart size={18} />
            </Link>

            {user ? (
              <>
                <Link
                  to="/profile"
                  className={`flex items-center gap-2 rounded-full border px-3 py-2 text-sm font-bold ${
                    isHomeTop
                      ? "border-white/30 bg-white/15 text-white"
                      : "border-[#ececec]"
                  }`}
                >
                  <img
                    src={user.avatar}
                    alt=""
                    className="h-7 w-7 rounded-full object-cover"
                  />
                  {user.name.split(" ")[0]}
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className={`btn !min-h-10 !px-4 ${
                    isHomeTop ? "text-white" : ""
                  }`}
                >
                  Log in
                </Link>

                <Link
                  to="/signup"
                  className="btn btn-primary !min-h-10 !px-5"
                >
                  Join ExploreX
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className={`icon-button lg:!hidden ${
              isHomeTop
                ? "!border-white/30 !bg-white/15 !text-white"
                : ""
            }`}
            aria-label="Open menu"
          >
            <Menu />
          </button>
        </div>
      </motion.header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.button
              aria-label="Close menu"
              className="fixed inset-0 z-[70] bg-black/35"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
            />

            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{
                type: "spring",
                damping: 28,
                stiffness: 240,
              }}
              className="fixed bottom-0 right-0 top-0 z-[80] w-[min(88vw,380px)] bg-white p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <Logo />

                <button
                  className="icon-button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                >
                  <X size={20} />
                </button>
              </div>

              <nav
                className="mt-10 flex flex-col"
                aria-label="Mobile navigation"
              >
                {links.map(([label, href]) => (
                  <NavLink
                    key={href}
                    to={href}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `border-b border-[#eee] py-4 font-display text-xl font-bold ${
                        isActive ? "text-orange-500" : ""
                      }`
                    }
                  >
                    {label}
                  </NavLink>
                ))}
              </nav>

              <div
                className="mt-8 grid gap-3"
                onClick={() => setMobileOpen(false)}
              >
                {user ? (
                  <>
                    <Link className="btn btn-secondary" to="/profile">
                      <UserRound size={18} />
                      Profile
                    </Link>

                    <Link className="btn btn-secondary" to="/wishlist">
                      <Heart size={18} />
                      Wishlist
                    </Link>
                  </>
                ) : (
                  <>
                    <Link className="btn btn-secondary" to="/login">
                      Log in
                    </Link>

                    <Link className="btn btn-primary" to="/signup">
                      Join ExploreX
                    </Link>
                  </>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}