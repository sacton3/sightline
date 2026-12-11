import { useState } from "react";
import { Camera, ClipboardCheck, FileSignature, WifiOff } from "lucide-react";
import { useStore } from "../store";
import { Avatar, Button, cx } from "../ui";
import { Logo } from "./Home";

const slides = [
  { icon: ClipboardCheck, title: "Room-by-room capture", body: "Walk the unit with a template. Rate every item Good, Fair, Poor or Damaged with one tap." },
  { icon: Camera, title: "Photo evidence", body: "Attach photos and notes to any item straight from your camera. Everything is coded, e.g. KIT-CT-01." },
  { icon: FileSignature, title: "Review, sign, send", body: "Select repairs, see the chargeback total, mark it official and collect signatures on the report." },
  { icon: WifiOff, title: "Works offline", body: "Inspections are saved on the device as you go, so a dead basement signal never loses work." },
];

export default function Onboarding() {
  const { state, finishOnboarding, setCurrentUser, currentUser } = useStore();
  const [i, setI] = useState(0);
  const last = i === slides.length;

  return (
    <div className="min-h-full bg-indigo-600 text-white flex flex-col px-6 pt-12 pb-8">
      <div className="flex items-center gap-2">
        <Logo size={34} />
        <span className="font-extrabold text-2xl tracking-tight">Sightline</span>
      </div>
      <div className="text-white/70 mt-1">Property inspections, done in the field.</div>

      <div className="flex-1 flex flex-col justify-center">
        {!last ? (() => {
          const S = slides[i];
          return (
            <div key={i} className="anim-up">
              <div className="w-16 h-16 rounded-2xl bg-white/15 grid place-items-center mb-6"><S.icon size={30} /></div>
              <div className="text-[28px] font-bold leading-tight">{S.title}</div>
              <div className="text-white/80 mt-3 text-[16px]">{S.body}</div>
            </div>
          );
        })() : (
          <div className="anim-up">
            <div className="text-[28px] font-bold leading-tight">Who's inspecting?</div>
            <div className="text-white/80 mt-2 mb-6">Demo workspace: {state.org.name}</div>
            <div className="space-y-3">
              {state.users.map((u) => (
                <button key={u.id} onClick={() => setCurrentUser(u.id)}
                  className={cx("tap w-full flex items-center gap-3 p-4 rounded-card text-left border-2",
                    currentUser.id === u.id ? "bg-white text-ink-900 border-white" : "bg-white/10 border-white/15")}>
                  <Avatar user={u} size={40} />
                  <div><div className="font-bold">{u.name}</div><div className={cx("text-sm", currentUser.id === u.id ? "text-ink-500" : "text-white/70")}>{u.email}</div></div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-center gap-1.5 mb-6">
        {[...slides, null].map((_, k) => <span key={k} className={cx("h-1.5 rounded-pill transition-all", k === i ? "w-6 bg-white" : "w-1.5 bg-white/35")} />)}
      </div>
      <div className="flex gap-3">
        {!last && <Button variant="dark" onClick={() => setI(slides.length)} className="flex-1">Skip</Button>}
        <Button onClick={() => (last ? finishOnboarding() : setI(i + 1))} className="flex-1 !bg-white !text-indigo-600 !shadow-none">
          {last ? "Get started" : "Next"}
        </Button>
      </div>
    </div>
  );
}
