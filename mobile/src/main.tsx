import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter, Routes, Route, NavLink, useLocation } from "react-router-dom";
import { ClipboardList, Building2, LayoutTemplate, Settings as SettingsIcon } from "lucide-react";
import "./index.css";
import { StoreProvider, useStore } from "./store";
import { Toaster, cx } from "./ui";
import Home from "./screens/Home";
import NewInspection from "./screens/NewInspection";
import Capture from "./screens/Capture";
import RoomScreen from "./screens/Room";
import ItemCapture from "./screens/ItemCapture";
import Review from "./screens/Review";
import ReportScreen from "./screens/Report";
import Properties from "./screens/Properties";
import Templates from "./screens/Templates";
import TemplateEditor from "./screens/TemplateEditor";
import Settings from "./screens/Settings";
import Onboarding from "./screens/Onboarding";

const tabs = [
  { to: "/", label: "Inspections", icon: ClipboardList },
  { to: "/properties", label: "Properties", icon: Building2 },
  { to: "/templates", label: "Templates", icon: LayoutTemplate },
  { to: "/settings", label: "Settings", icon: SettingsIcon },
];

function TabBar() {
  const { pathname } = useLocation();
  if (!tabs.some((t) => t.to === pathname)) return null;
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur border-t border-border pb-safe no-print">
      <div className="grid grid-cols-4 h-16">
        {tabs.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end replace className={({ isActive }) => cx(
            "flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold",
            isActive ? "text-indigo-600" : "text-ink-500",
          )}>
            {({ isActive }) => (<>
              <span className={cx("px-4 py-1 rounded-pill transition-colors", isActive && "bg-indigo-50")}><Icon size={21} /></span>
              {label}
            </>)}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

function Shell() {
  const { state } = useStore();
  if (!state.onboarded) return <Onboarding />;
  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/new" element={<NewInspection />} />
        <Route path="/i/:id" element={<Capture />} />
        <Route path="/i/:id/room/:roomId" element={<RoomScreen />} />
        <Route path="/i/:id/item/:itemId" element={<ItemCapture />} />
        <Route path="/i/:id/review" element={<Review />} />
        <Route path="/i/:id/report" element={<ReportScreen />} />
        <Route path="/properties" element={<Properties />} />
        <Route path="/templates" element={<Templates />} />
        <Route path="/templates/:id" element={<TemplateEditor />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Home />} />
      </Routes>
      <TabBar />
      <Toaster />
    </>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <StoreProvider>
      <HashRouter>
        <Shell />
      </HashRouter>
    </StoreProvider>
  </StrictMode>,
);
