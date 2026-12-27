"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { RiMenuFold2Line, RiMenuFoldLine } from "react-icons/ri";

/**
 * Sidebar shared by the workspace and the admin panel.
 *
 * `nav` is null until the user toggles it: on desktop that means expanded, on
 * mobile it means hidden. Collapsed (nav === false) shows only the Xorvia X
 * mark, which turns into the expand icon while hovered or focused.
 */
export default function AppSidebar({
  nav,
  setnavOpen,
  groups,
  homeHref,
  badge,
  footer,
  label = "Main navigation",
}) {
  const path = usePathname();
  const expanded = nav === null ? true : nav;
  const mobileOpen = nav === true;

  function closeOnMobile() {
    if (window.innerWidth < 1024) setnavOpen(false);
  }

  function isActive(page) {
    return path === page || (page !== homeHref && path.startsWith(`${page}/`));
  }

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 flex h-screen flex-col border-r border-slate-200 bg-white transition-[width,transform] duration-300 ease-out dark:border-slate-800 dark:bg-slate-900 lg:sticky lg:top-0 lg:z-30 ${
        expanded ? "w-64" : "w-[4.5rem]"
      } ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
    >
      <div
        className={`flex h-16 shrink-0 items-center border-b border-slate-200 dark:border-slate-800 ${
          expanded ? "justify-between px-4" : "justify-center"
        }`}
      >
        {expanded ? (
          <>
            <Link
              href={homeHref}
              onClick={closeOnMobile}
              className="flex min-w-0 items-end justify-end rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              <Image src="/images/logo-mark.png" alt="" width={34} height={32} priority className="h-auto w-[34px] shrink-0" />
              <span className="bg-linear-to-r  from-indigo-500 to-purple-500 bg-clip-text text-2xl font-bold tracking-tight text-transparent">
                orvia
              </span>
              {badge && (
                <span className="rounded-md bg-indigo-50 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                  {badge}
                </span>
              )}
            </Link>
            <button
              type="button"
              aria-label="Collapse sidebar"
              className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
              onClick={() => setnavOpen(false)}
            >
              <RiMenuFoldLine className="size-5" />
            </button>
          </>
        ) : (
          <button
            type="button"
            aria-label="Expand sidebar"
            title="Expand sidebar"
            className="group relative flex size-11 items-center justify-center rounded-xl outline-none transition-colors hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-indigo-400 dark:hover:bg-slate-800"
            onClick={() => setnavOpen(true)}
          >
            <Image
              src="/images/logo-mark.png"
              alt=""
              width={30}
              height={28}
              className="h-auto w-[30px] transition-all duration-200 group-hover:scale-50 group-hover:opacity-0 group-focus-visible:scale-50 group-focus-visible:opacity-0"
            />
            <RiMenuFold2Line className="absolute size-5 scale-50 text-slate-700 opacity-0 transition-all duration-200 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100 dark:text-slate-200" />
          </button>
        )}
      </div>

      <nav aria-label={label} className="flex flex-1 flex-col gap-1 overflow-y-auto overflow-x-hidden py-3">
        {groups.map((group, groupIndex) => (
          <div key={group.title ?? groupIndex} className="flex flex-col gap-1">
            {groupIndex > 0 && <div className="mx-4 my-2 h-px shrink-0 bg-slate-200 dark:bg-slate-800" />}
            {group.title && expanded && (
              <p className="px-5 pb-1 pt-2 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
                {group.title}
              </p>
            )}
            {group.items.map((item) => {
              const active = isActive(item.page);
              const Icon = item.icon;
              return (
                <Link
                  key={item.page}
                  href={item.page}
                  title={item.label}
                  onClick={closeOnMobile}
                  aria-current={active ? "page" : undefined}
                  className={`group/item relative mx-2 flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                    expanded ? "" : "lg:justify-center lg:px-0"
                  } ${
                    active
                      ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                  }`}
                >
                  <span
                    aria-hidden
                    className={`absolute -left-2 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-linear-to-b from-[#4a6cf7] to-[#9d6cff] transition-all duration-200 ${
                      active ? "opacity-100" : "scale-y-0 opacity-0"
                    }`}
                  />
                  <Icon className="size-5 shrink-0 transition-transform duration-200 group-hover/item:scale-110" />
                  {expanded && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {footer && expanded && <div className="shrink-0 border-t border-slate-200 p-3 dark:border-slate-800">{footer}</div>}
    </aside>
  );
}
