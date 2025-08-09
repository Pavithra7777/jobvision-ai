import { Link, NavLink } from "react-router-dom";
import SettingsDialog from "@/components/SettingsDialog";

export default function NavBar() {
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-14 items-center justify-between">
        <Link to="/" className="font-semibold">
          CareerVision <span className="text-primary">AI</span>
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <NavLink to="/" className={({ isActive }) => isActive ? "story-link text-foreground" : "text-muted-foreground hover:text-foreground"}>Home</NavLink>
          <NavLink to="/about" className={({ isActive }) => isActive ? "story-link text-foreground" : "text-muted-foreground hover:text-foreground"}>About</NavLink>
          <SettingsDialog />
        </nav>
      </div>
    </header>
  );
}
