"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { TeamSelector } from "@/components/coach/TeamSelector";

interface NavbarProps {
  role: "coach" | "parent";
  userName?: string;
  teams?: { id: string; name: string }[];
  activeTeamId?: string | null;
}

export function Navbar({ role, userName, teams = [], activeTeamId }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  const basePath = role === "coach" ? "/coach" : "/parent";
  const navItems =
    role === "coach"
      ? [
          { href: `${basePath}/dashboard`, label: "Tableau de bord" },
          { href: `${basePath}/teams`, label: "Équipes" },
          { href: `${basePath}/events`, label: "Événements" },
          { href: `${basePath}/players`, label: "Joueurs" },
          { href: `${basePath}/results`, label: "Résultats" },
          { href: `${basePath}/profile`, label: "Profil" },
        ]
      : [
          { href: `${basePath}/dashboard`, label: "Tableau de bord" },
          { href: `${basePath}/events`, label: "Événements" },
          { href: `${basePath}/results`, label: "Résultats" },
          { href: `${basePath}/profile`, label: "Profil" },
        ];

  return (
    <nav className="border-b border-gray-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-8">
            <Link
              href={basePath}
              className="flex items-center gap-2 text-xl font-bold text-hockey-blue"
            >
              <img
                src="https://ahmverdun.com/assets/images/hockey/logo.png"
                alt="AHM Verdun"
                className="h-10 w-10 object-contain"
              />
              <span>Hockey Manager</span>
            </Link>
            {role === "coach" && activeTeamId && (
              <TeamSelector teams={teams} activeTeamId={activeTeamId} />
            )}
            <div className="hidden gap-4 md:flex">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={` rounded px-3 py-2 text-sm font-medium transition ${
                    pathname === item.href
                      ? "bg-hockey-blue/10 text-hockey-blue"
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4">
            {userName && (
              <Link
                href={`${basePath}/profile`}
                className="text-sm text-gray-600 hover:text-hockey-blue hover:underline"
              >
                {userName}
              </Link>
            )}
            <button
              onClick={handleLogout}
              className="rounded-lg px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900"
            >
              Déconnexion
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <div className="border-t border-gray-200 md:hidden">
        <div className="flex flex-col gap-1 px-4 py-3">
          {role === "coach" && activeTeamId && (
            <div className="border-b border-gray-100 pb-3 mb-2">
              <TeamSelector teams={teams} activeTeamId={activeTeamId} />
            </div>
          )}
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded px-3 py-2 text-sm font-medium ${
                pathname === item.href
                  ? "bg-hockey-blue/10 text-hockey-blue"
                  : "text-gray-600"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
