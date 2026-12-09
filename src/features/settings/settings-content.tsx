"use client";

import { FormEvent, useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/lib/supabase";
import type { AppleFeed, GoogleConnection, Member, MoodCheckin, ThemeMode } from "@/features/home/model";
import { defaultMemberColor, isHexColor, memberColorOptions, moodOptions } from "@/features/home/model";
import { memberCalendarColor } from "@/components/home/calendar";
import { AppIcon, StyledSelect, useAppNotifications } from "@/components/home/shared-ui";
import { NotificationSettings } from "@/components/home/notification-settings";

export type SettingsPageContentProps = {
  householdId?: string | null;
  members: Member[];
  currentUserId: string | null;
  onMemberColorChange: (memberId: string | number, color: string) => Promise<void>;
  onAddMember: (name: string, role: Member["role"]) => Promise<{ error?: string }>;
  onRemoveMember: (member: Member) => Promise<{ error?: string }>;
  onUpdateCurrentMemberName: (name: string) => Promise<{ error?: string }>;
  themeMode: ThemeMode;
  onThemeModeChange: (mode: ThemeMode) => void;
  showChoresTab: boolean;
  showWishlistTab: boolean;
  showMovieNightTab: boolean;
  showFamilyDinnersTab: boolean;
  onTabVisibilityChange: (tab: "chores" | "wishlist" | "movie-night" | "family-dinners", visible: boolean) => void;
  onUnlocked?: () => void;
  googleConnections: GoogleConnection[];
  appleFeeds: AppleFeed[];
  onConnect: () => void;
  onToggleConnection: (connection: GoogleConnection) => void;
  onAddApple: (name: string, url: string) => void;
  onToggleApple: (feed: AppleFeed) => void;
  onInviteAdult: (email: string, displayName: string) => Promise<{ link?: string; error?: string }>;
  onSignOut: () => Promise<{ error?: string }>;
  moodStatsRefreshKey: number;
  moodCheckins: MoodCheckin[];
};

type PinMode = "loading" | "setup" | "locked" | "unlocked";

export function SettingsPageContent({ householdId, members, currentUserId, onMemberColorChange, onAddMember, onRemoveMember, onUpdateCurrentMemberName, themeMode, onThemeModeChange, showChoresTab, showWishlistTab, showMovieNightTab, showFamilyDinnersTab, onTabVisibilityChange, onUnlocked, googleConnections, appleFeeds, onConnect, onToggleConnection, onAddApple, onToggleApple, onInviteAdult, moodStatsRefreshKey, moodCheckins }: SettingsPageContentProps) {
  const { confirm, prompt } = useAppNotifications();
  const [appleName, setAppleName] = useState("Home");
  const [appleUrl, setAppleUrl] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteName, setInviteName] = useState("");
  const [inviteStatus, setInviteStatus] = useState("");
  const [inviting, setInviting] = useState(false);
  const [pinMode, setPinMode] = useState<PinMode>("loading");
  const [settingsPin, setSettingsPin] = useState("");
  const [pinConfirmation, setPinConfirmation] = useState("");
  const [pinMessage, setPinMessage] = useState("");
  const [showAddPerson, setShowAddPerson] = useState(false);
  const [newPersonName, setNewPersonName] = useState("");
  const [newPersonRole, setNewPersonRole] = useState<Member["role"]>("child");
  const [personMessage, setPersonMessage] = useState("");
  const [addingPerson, setAddingPerson] = useState(false);
  const [removingMemberId, setRemovingMemberId] = useState<string | number | null>(null);
  const [memberMessage, setMemberMessage] = useState("");
  const [nicknameMessage, setNicknameMessage] = useState("");
  const [savingNickname, setSavingNickname] = useState(false);
  const currentMember = members.find((member) => currentUserId && String(member.userId) === currentUserId);

  useEffect(() => {
    if (!supabase) {
      // Local/demo mode has no settings PIN.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPinMode("unlocked");
      return;
    }
    supabase.rpc("household_settings_pin_configured").then(({ data, error }) => {
      if (error) { setPinMessage(error.message); setPinMode("locked"); return; }
      setPinMode(data ? "locked" : "setup");
    });
  }, []);

  async function submitPin(event: FormEvent) {
    event.preventDefault();
    if (!supabase) { setPinMode("unlocked"); return; }
    if (pinMode === "setup") {
      if (settingsPin !== pinConfirmation) { setPinMessage("Those PINs do not match."); return; }
      const { error } = await supabase.rpc("set_household_settings_pin", { p_pin: settingsPin });
      if (error) { setPinMessage(error.message); return; }
      setSettingsPin(""); setPinConfirmation(""); setPinMode("unlocked"); onUnlocked?.(); return;
    }
    const { data, error } = await supabase.rpc("verify_household_settings_pin", { p_pin: settingsPin });
    if (error) { setPinMessage(error.message); return; }
    if (!data) { setPinMessage("That PIN is not right. Try again."); setSettingsPin(""); return; }
    setSettingsPin(""); setPinMode("unlocked"); onUnlocked?.();
  }

  function addApple(event: FormEvent) {
    event.preventDefault();
    if (!appleUrl.trim()) return;
    onAddApple(appleName.trim() || "Apple Calendar", appleUrl.trim());
    setAppleUrl("");
  }

  async function inviteAdult(event: FormEvent) {
    event.preventDefault();
    if (inviting) return;
    setInviting(true);
    setInviteStatus("Creating a private invite…");
    try {
      const result = await onInviteAdult(inviteEmail, inviteName);
      if (result.error) { setInviteStatus(result.error); return; }
      setInviteStatus("Invite link copied. Send it only to this email address.");
      setInviteEmail("");
      if (result.link) await prompt("Copy this private invitation link and send it to them:", result.link, { title: "Private invitation link", confirmLabel: "Done" });
    } finally {
      setInviting(false);
    }
  }

  async function saveNickname(event: FormEvent) {
    event.preventDefault();
    setSavingNickname(true);
    setNicknameMessage("");
    const form = new FormData(event.currentTarget as HTMLFormElement);
    const result = await onUpdateCurrentMemberName(String(form.get("nickname") ?? ""));
    setSavingNickname(false);
    setNicknameMessage(result.error ?? "Nickname saved.");
  }

  async function submitNewPerson(event: FormEvent) {
    event.preventDefault();
    if (addingPerson) return;
    setAddingPerson(true);
    setPersonMessage("Adding person…");
    try {
      const result = await onAddMember(newPersonName, newPersonRole);
      if (result.error) { setPersonMessage(result.error); return; }
      setNewPersonName("");
      setNewPersonRole("child");
      setPersonMessage("");
      setShowAddPerson(false);
    } finally {
      setAddingPerson(false);
    }
  }

  async function handleRemoveMember(member: Member) {
    if (currentUserId && String(member.userId) === currentUserId) {
      setMemberMessage("You cannot remove the account you are currently using.");
      return;
    }
    if (!await confirm(`Remove ${member.name} from this family? Their assigned tasks and chores will become unassigned.`, { title: "Remove family member?", destructive: true })) return;
    setRemovingMemberId(member.id);
    setMemberMessage("");
    const result = await onRemoveMember(member);
    setRemovingMemberId(null);
    if (result.error) setMemberMessage(result.error);
  }

  if (pinMode !== "unlocked") return <SettingsPinGate mode={pinMode} settingsPin={settingsPin} pinConfirmation={pinConfirmation} pinMessage={pinMessage} onPinChange={setSettingsPin} onConfirmationChange={setPinConfirmation} onSubmit={submitPin} />;
  if (!currentMember) return <SettingsStatus message="Your family profile is still loading." />;

  return <section className="w-full min-w-0">
    <div className="mx-auto max-w-6xl space-y-6">
      <SettingsGroup id="settings-personal" eyebrow="PERSONAL" title="Your settings" description="Set the way this family home feels for you.">
        <article className="rounded-2xl bg-sky-50 p-5 dark:bg-sky-400/10"><p className="font-bold">Appearance</p><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Auto follows local sunrise and sunset using the weather location.</p><div className="mt-4 flex flex-wrap gap-2">{([ ["auto", "Auto", "settings"], ["light", "Light", "sun"], ["dark", "Dark", "moon"] ] as const).map(([mode, label, icon]) => <button key={mode} type="button" onClick={() => onThemeModeChange(mode)} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold ${themeMode === mode ? "bg-sky-600 text-white shadow-sm" : "bg-white text-sky-800 ring-1 ring-sky-200 hover:bg-sky-100 dark:bg-white/10 dark:text-sky-100 dark:ring-white/10"}`}><AppIcon name={icon} className="size-4" />{label}</button>)}</div></article>
        <article className="rounded-2xl bg-violet-50 p-5 dark:bg-violet-400/10"><p className="font-bold">Your nickname</p><p className="mt-1 text-sm text-slate-500 dark:text-slate-300">This is the name your family sees for your account.</p><form key={currentMember.id} onSubmit={saveNickname} className="mt-4 flex flex-wrap items-end gap-3"><label htmlFor="current-member-nickname" className="min-w-0 flex-1 text-sm font-bold">Nickname<input id="current-member-nickname" name="nickname" required maxLength={60} defaultValue={currentMember.name} onChange={() => setNicknameMessage("")} placeholder="e.g. Kristen" className="mt-1 w-full rounded-xl border border-violet-200 bg-white px-3 py-2 text-sm text-slate-800" /></label><button type="submit" disabled={savingNickname} className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-bold text-white hover:bg-violet-700 disabled:cursor-wait disabled:opacity-60">{savingNickname ? "Saving…" : "Save nickname"}</button></form>{nicknameMessage && <p className="mt-3 text-sm font-semibold text-violet-700 dark:text-violet-200">{nicknameMessage}</p>}</article>
      </SettingsGroup>

      <SettingsGroup id="settings-notifications" eyebrow="NOTIFICATIONS" title="Phone notifications" description="Choose whether this device can receive family updates when the app is closed.">
        <NotificationSettings householdId={householdId} currentMember={currentMember} />
      </SettingsGroup>

      <SettingsGroup id="settings-family" eyebrow="FAMILY" title="People and household" description="Manage the people who share this home and the sections they see.">
        <article className="rounded-2xl bg-violet-50 p-5 dark:bg-violet-400/10"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-bold">People and colors</p><p className="mt-1 text-sm text-slate-500 dark:text-slate-300">Choose a color for each person. It appears on their calendar events and assigned tasks.</p></div><button type="button" onClick={() => { setShowAddPerson((value) => !value); setPersonMessage(""); }} className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-violet-600 px-3 py-2 text-sm font-bold text-white hover:bg-violet-700"><AppIcon name="plus" className="size-4" />Add person</button></div>{showAddPerson && <form onSubmit={submitNewPerson} className="mt-4 grid gap-3 rounded-2xl bg-white/70 p-3 ring-1 ring-violet-100 dark:bg-white/10 dark:ring-white/10 sm:grid-cols-[1fr_9rem_auto]"><label className="text-sm font-bold">Name<input required autoFocus value={newPersonName} onChange={(event) => { setNewPersonName(event.target.value); setPersonMessage(""); }} placeholder="e.g. Grandma" className="mt-1 w-full rounded-xl border border-violet-200 bg-white px-3 py-2 text-sm text-slate-800" /></label><label className="text-sm font-bold">Type<StyledSelect value={newPersonRole} onChange={(event) => setNewPersonRole(event.target.value as Member["role"])}><option value="child">Child</option><option value="adult">Adult</option></StyledSelect></label><div className="flex items-end gap-2"><button type="button" onClick={() => { setShowAddPerson(false); setNewPersonName(""); setPersonMessage(""); }} className="rounded-xl px-3 py-2 text-sm font-bold text-slate-500 hover:bg-slate-100">Cancel</button><button className="rounded-xl bg-violet-600 px-3 py-2 text-sm font-bold text-white hover:bg-violet-700">Add</button></div>{personMessage && <p className="sm:col-span-3 text-sm font-semibold text-rose-600">{personMessage}</p>}</form>}<div className="mt-4 grid gap-3 sm:grid-cols-2">{members.map((member, index) => { const currentColor = isHexColor(member.color ?? "") && member.color !== defaultMemberColor ? member.color! : memberCalendarColor(member, index); return <div key={member.id} className="relative rounded-2xl bg-white/80 p-3 ring-1 ring-violet-100 dark:bg-white/10 dark:ring-white/10"><div className="flex items-center gap-3 pr-10"><span className="size-8 shrink-0 rounded-full ring-2 ring-white" style={{ backgroundColor: currentColor }} /><div className="min-w-0"><p className="truncate font-bold">{member.name}</p><p className="text-xs text-slate-500 dark:text-slate-300">{member.role === "adult" ? "Adult" : "Child"}</p></div></div>{currentUserId && String(member.userId) === currentUserId ? <span className="absolute right-3 top-3 text-xs font-bold text-slate-400">Current</span> : <button type="button" onClick={() => void handleRemoveMember(member)} disabled={String(removingMemberId) === String(member.id)} aria-label={`Remove ${member.name}`} className="absolute right-3 top-3 grid size-8 place-items-center rounded-lg text-rose-600 hover:bg-rose-100 disabled:cursor-wait disabled:opacity-50"><AppIcon name="trash" className="size-4" /></button>}<div className="mt-3 flex flex-wrap items-center gap-2">{memberColorOptions.map((color) => <button key={color} type="button" aria-label={`Set ${member.name}'s color to ${color}`} onClick={() => void onMemberColorChange(member.id, color)} className={`size-7 rounded-full border-2 ${currentColor.toLowerCase() === color ? "border-slate-900 ring-2 ring-white" : "border-white/80 dark:border-white/20"}`} style={{ backgroundColor: color }} />)}<label className="relative grid size-7 cursor-pointer place-items-center overflow-hidden rounded-full border-2 border-dashed border-violet-300 text-xs font-black text-violet-600 dark:border-violet-200 dark:text-violet-200" title={`Choose ${member.name}'s custom color`}><AppIcon name="plus" className="size-4" /><input type="color" aria-label={`Choose ${member.name}'s custom color`} value={currentColor} onChange={(event) => void onMemberColorChange(member.id, event.target.value)} className="absolute inset-0 size-full cursor-pointer opacity-0" /></label></div></div>; })}</div>{members.length === 0 && <p className="mt-4 text-sm text-slate-500">No people have been added yet.</p>}{memberMessage && <p className="mt-3 text-sm font-semibold text-rose-600">{memberMessage}</p>}</article>
        <MoodStatistics householdId={householdId} members={members} currentCheckins={moodCheckins} refreshKey={moodStatsRefreshKey} />
        <article className="rounded-2xl bg-emerald-50 p-5 dark:bg-emerald-400/10"><p className="font-bold">Invite an adult</p><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">They&apos;ll get their own login and see this same family home.</p><form onSubmit={inviteAdult} className="mt-4 grid gap-3 sm:grid-cols-2"><input required type="email" value={inviteEmail} onChange={(event) => setInviteEmail(event.target.value)} placeholder="Adult&apos;s email address" className="rounded-xl border border-emerald-200 bg-white px-3 py-2 text-sm text-slate-800"/><input value={inviteName} onChange={(event) => setInviteName(event.target.value)} placeholder="Name (optional)" className="rounded-xl border border-emerald-200 bg-white px-3 py-2 text-sm text-slate-800"/><button className="sm:col-span-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700">Create private invite</button></form>{inviteStatus && <p className="mt-3 text-sm font-semibold text-emerald-700 dark:text-emerald-200">{inviteStatus}</p>}</article>
        <article className="rounded-2xl bg-amber-50 p-5 dark:bg-amber-400/10"><p className="font-bold">Home tabs</p><p className="mt-1 text-sm text-slate-500 dark:text-slate-300">Hide sections your household does not use. Your data stays saved if you hide a tab.</p><div className="mt-4 space-y-2"><label className="flex cursor-pointer items-center gap-3 rounded-xl bg-white px-3 py-3 text-sm font-bold text-slate-800 shadow-sm dark:bg-white/5 dark:text-slate-100"><input type="checkbox" checked={showChoresTab} onChange={(event) => onTabVisibilityChange("chores", event.target.checked)} className="size-4 accent-amber-600"/><span className="flex-1">Chores</span><span className={showChoresTab ? "text-emerald-600" : "text-slate-400"}>{showChoresTab ? "Shown" : "Hidden"}</span></label><label className="flex cursor-pointer items-center gap-3 rounded-xl bg-white px-3 py-3 text-sm font-bold text-slate-800 shadow-sm dark:bg-white/5 dark:text-slate-100"><input type="checkbox" checked={showWishlistTab} onChange={(event) => onTabVisibilityChange("wishlist", event.target.checked)} className="size-4 accent-amber-600"/><span className="flex-1">Wish lists</span><span className={showWishlistTab ? "text-emerald-600" : "text-slate-400"}>{showWishlistTab ? "Shown" : "Hidden"}</span></label><label className="flex cursor-pointer items-center gap-3 rounded-xl bg-white px-3 py-3 text-sm font-bold text-slate-800 shadow-sm dark:bg-white/5 dark:text-slate-100"><input type="checkbox" checked={showMovieNightTab} onChange={(event) => onTabVisibilityChange("movie-night", event.target.checked)} className="size-4 accent-amber-600"/><span className="flex-1">Movie Night</span><span className={showMovieNightTab ? "text-emerald-600" : "text-slate-400"}>{showMovieNightTab ? "Shown" : "Hidden"}</span></label><label className="flex cursor-pointer items-center gap-3 rounded-xl bg-white px-3 py-3 text-sm font-bold text-slate-800 dark:bg-white/5 dark:text-slate-100"><input type="checkbox" checked={showFamilyDinnersTab} onChange={(event) => onTabVisibilityChange("family-dinners", event.target.checked)} className="size-4 accent-orange-600"/><span className="flex-1">Family Dinners</span><span className={showFamilyDinnersTab ? "text-emerald-600" : "text-slate-400"}>{showFamilyDinnersTab ? "Shown" : "Hidden"}</span></label></div></article>
      </SettingsGroup>

      <SettingsGroup id="settings-calendars" eyebrow="CALENDARS" title="Calendar connections" description="Choose which Google and Apple calendars appear in your family calendar.">
        <article className="rounded-2xl bg-slate-50 p-5 dark:bg-white/5"><div className="flex flex-wrap items-center justify-between gap-4"><div><p className="font-bold">Google Calendar</p><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Choose which Google calendars appear in your family calendar.</p>{googleConnections.length > 0 && <p className="mt-2 max-w-xl text-xs font-semibold text-violet-700 dark:text-violet-200">Reconnect the same Google account to refresh access. Your event assignments stay saved.</p>}</div><button type="button" onClick={onConnect} className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-violet-700">{googleConnections.length ? "Reconnect Google" : "Connect Google"}</button></div>{googleConnections.length > 0 && <div className="mt-5 space-y-2 border-t border-slate-200 pt-4 dark:border-white/10">{googleConnections.map((connection) => <label key={connection.id} className="flex cursor-pointer items-center gap-3 rounded-xl bg-white px-3 py-3 text-sm font-bold text-slate-800 shadow-sm dark:bg-white/5"><input type="checkbox" checked={connection.enabled} onChange={() => onToggleConnection(connection)} className="size-4 accent-violet-600"/><span className="flex-1">{connection.name}</span><span className={connection.enabled ? "text-emerald-600" : "text-slate-400"}>{connection.enabled ? "Included" : "Hidden"}</span></label>)}</div>}</article>
        <article className="rounded-2xl bg-rose-50 p-5 dark:bg-rose-400/10"><div><p className="font-bold">Apple / iCloud Calendar</p><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Paste a public iCloud calendar link for read-only import.</p></div><form onSubmit={addApple} className="mt-4 grid gap-3 sm:grid-cols-[10rem_1fr_auto]"><input value={appleName} onChange={(event) => setAppleName(event.target.value)} placeholder="Calendar name" className="rounded-xl border border-rose-200 bg-white px-3 py-2 text-sm text-slate-800"/><input required value={appleUrl} onChange={(event) => setAppleUrl(event.target.value)} placeholder="Paste public iCloud link" className="rounded-xl border border-rose-200 bg-white px-3 py-2 text-sm text-slate-800"/><button className="rounded-xl bg-rose-500 px-4 py-2 text-sm font-bold text-white">Add</button></form>{appleFeeds.length > 0 && <div className="mt-5 space-y-2 border-t border-rose-200 pt-4">{appleFeeds.map((feed) => <label key={feed.id} className="flex cursor-pointer items-center gap-3 rounded-xl bg-white px-3 py-3 text-sm font-bold text-slate-800 shadow-sm"><input type="checkbox" checked={feed.enabled} onChange={() => onToggleApple(feed)} className="size-4 accent-rose-500"/><span className="flex-1">{feed.name}</span><span className={feed.enabled ? "text-emerald-600" : "text-slate-400"}>{feed.enabled ? "Included" : "Hidden"}</span></label>)}</div>}</article>
      </SettingsGroup>
    </div>
  </section>;
}

function SettingsGroup({ id, eyebrow, title, description, children }: { id: string; eyebrow: string; title: string; description: string; children: ReactNode }) {
  return <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-32 rounded-[2rem] bg-white p-5 shadow-sm ring-1 ring-slate-100 dark:bg-white/5 dark:ring-white/10 md:p-6"><div className="border-b border-slate-100 pb-5 dark:border-white/10"><p className="text-sm font-black uppercase tracking-wide text-indigo-600 dark:text-indigo-300">{eyebrow}</p><h2 id={`${id}-title`} className="mt-1 text-2xl font-black text-slate-900 dark:text-white">{title}</h2><p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-300">{description}</p></div><div className="mt-5 space-y-5">{children}</div></section>;
}

type MoodCountRow = { memberId: string; mood: string; count: number };
type MoodChartSlice = { key: string; label: string; count: number; color: string };

const moodChartColors: Record<string, string> = {
  amazing: "#f59e0b",
  good: "#10b981",
  okay: "#64748b",
  tired: "#6366f1",
  sad: "#0ea5e9",
  depressed: "#4f46e5",
  excited: "#f97316",
  calm: "#14b8a6",
  frustrated: "#f43f5e",
  worried: "#a855f7",
  scared: "#8b5cf6",
  annoyed: "#eab308",
  mad: "#ef4444",
  hurting: "#ec4899",
  sore: "#fb923c",
  hungry: "#84cc16",
  embarrassed: "#d946ef",
  confused: "#06b6d4",
  "bean-butt": "#22c55e",
  fine: "#78716c",
  silly: "#fb7185",
  antsy: "#fbbf24",
  nervous: "#3b82f6",
  wanderlust: "#38bdf8",
  creative: "#d946ef",
  sick: "#84cc16",
  stressed: "#f59e0b",
  overwhelmed: "#8b5cf6",
  gassy: "#10b981",
  "cha-cha-cha": "#78716c",
};

const fallbackMoodChartColors = ["#8b5cf6", "#14b8a6", "#f97316", "#0ea5e9", "#eab308", "#f43f5e"];

function polarPoint(angle: number, radius: number) {
  return { x: 50 + radius * Math.cos(angle), y: 50 + radius * Math.sin(angle) };
}

function pieSlicePath(startAngle: number, endAngle: number) {
  const start = polarPoint(startAngle, 48);
  const end = polarPoint(endAngle, 48);
  const largeArcFlag = endAngle - startAngle > Math.PI ? 1 : 0;
  return `M 50 50 L ${start.x} ${start.y} A 48 48 0 ${largeArcFlag} 1 ${end.x} ${end.y} Z`;
}

function MoodPieChart({ memberName, slices, total }: { memberName: string; slices: MoodChartSlice[]; total: number }) {
  let angle = -Math.PI / 2;
  const paths = slices.length === 1
    ? null
    : slices.map((slice) => {
      const nextAngle = angle + (slice.count / total) * Math.PI * 2;
      const path = { ...slice, d: pieSlicePath(angle, nextAngle) };
      angle = nextAngle;
      return path;
    });
  const description = slices.map((slice) => `${slice.label}: ${slice.count}`).join(", ");

  return <svg viewBox="0 0 100 100" role="img" aria-label={`${memberName}'s mood selections: ${description}`} className="size-36 shrink-0 drop-shadow-sm"><title>{`${memberName}'s mood selections: ${description}`}</title>{paths ? paths.map((slice) => <path key={slice.key} d={slice.d} fill={slice.color} stroke="white" strokeWidth="1.5" />) : <circle cx="50" cy="50" r="48" fill={slices[0]?.color ?? "#cbd5e1"} stroke="white" strokeWidth="1.5" />}<circle cx="50" cy="50" r="25" className="fill-fuchsia-50 dark:fill-[#261d35]" /><text x="50" y="47" textAnchor="middle" className="fill-slate-900 text-[14px] font-black dark:fill-white">{total}</text><text x="50" y="58" textAnchor="middle" className="fill-slate-500 text-[5px] font-bold dark:fill-slate-300">selections</text></svg>;
}

function MoodStatistics({ householdId, members, currentCheckins, refreshKey }: { householdId?: string | null; members: Member[]; currentCheckins: MoodCheckin[]; refreshKey: number }) {
  const [countsByMember, setCountsByMember] = useState<Record<string, Record<string, number>>>({});
  const [resolvedHouseholdId, setResolvedHouseholdId] = useState<string | null>(householdId ?? null);
  const [loading, setLoading] = useState(Boolean(householdId) || Boolean(supabase));
  const [message, setMessage] = useState("");
  const activeHouseholdId = householdId ?? resolvedHouseholdId;

  useEffect(() => {
    if (!supabase) return;

    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    async function loadStats() {
      let targetHouseholdId = householdId ?? resolvedHouseholdId;
      if (!targetHouseholdId) {
        const { data: userData, error: userError } = await supabase!.auth.getUser();
        if (userError) throw userError;
        const { data: membership, error: membershipError } = await supabase!.from("members").select("household_id").eq("user_id", userData.user.id).limit(1);
        if (membershipError) throw membershipError;
        targetHouseholdId = membership?.[0]?.household_id ?? null;
        if (!targetHouseholdId) throw new Error("No household membership was found for this account.");
        if (!cancelled) setResolvedHouseholdId(targetHouseholdId);
      }
      const { data } = await supabase!.auth.getSession();
      const accessToken = data.session?.access_token;
      if (!accessToken) throw new Error("Your session expired. Sign in again to view mood stats.");
      const response = await fetch("/api/mood-stats", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
        body: JSON.stringify({ householdId: targetHouseholdId }),
      });
      const result = await response.json() as { counts?: MoodCountRow[]; error?: string };
      if (!response.ok) throw new Error(result.error ?? "Could not load mood stats.");
      if (cancelled) return;
      const nextCounts: Record<string, Record<string, number>> = {};
      for (const row of result.counts ?? []) {
        nextCounts[row.memberId] ??= {};
        nextCounts[row.memberId][row.mood] = row.count;
      }
      for (const checkin of currentCheckins) {
        const memberKey = String(checkin.memberId);
        nextCounts[memberKey] ??= {};
        nextCounts[memberKey][checkin.mood] = Math.max(1, nextCounts[memberKey][checkin.mood] ?? 0);
      }
      setMessage("");
      setCountsByMember(nextCounts);
      setLoading(false);
    }
    void loadStats().catch((error: unknown) => {
      if (cancelled) return;
      setCountsByMember({});
      setMessage(error instanceof Error ? error.message : "Could not load mood stats.");
      setLoading(false);
    });
    return () => { cancelled = true; };
  }, [currentCheckins, householdId, refreshKey, resolvedHouseholdId]);

  return <article className="rounded-2xl bg-fuchsia-50 p-5 dark:bg-fuchsia-400/10"><div><p className="font-bold">Mood board stats</p><p className="mt-1 text-sm text-slate-500 dark:text-slate-300">Selections by person. Each time an emotion is saved counts once; this does not measure how long it stayed on the board.</p></div>{!supabase ? <p role="alert" className="mt-4 rounded-xl bg-rose-100 px-3 py-2 text-sm font-semibold text-rose-700 dark:bg-rose-400/10 dark:text-rose-200">Mood stats are unavailable because Supabase is not configured in this browser.</p> : !activeHouseholdId ? loading ? <p role="status" className="mt-4 text-sm font-semibold text-slate-500 dark:text-slate-300">Finding your household before loading mood stats…</p> : <p role="alert" className="mt-4 rounded-xl bg-rose-100 px-3 py-2 text-sm font-semibold text-rose-700 dark:bg-rose-400/10 dark:text-rose-200">{message || "No household membership was found for this account."}</p> : loading ? <p role="status" className="mt-4 text-sm font-semibold text-slate-500 dark:text-slate-300">Loading mood stats from the server…</p> : message ? <p role="alert" className="mt-4 rounded-xl bg-rose-100 px-3 py-2 text-sm font-semibold text-rose-700 dark:bg-rose-400/10 dark:text-rose-200">{message}</p> : members.length === 0 ? <p className="mt-4 text-sm text-slate-500 dark:text-slate-300">Add family members to start tracking selections.</p> : <div className="mt-4 grid gap-3 sm:grid-cols-2">{members.map((member) => {
    const counts = countsByMember[String(member.id)] ?? {};
    const slices = moodOptions.map((mood, index) => ({ key: mood.key, label: mood.label, count: counts[mood.key] ?? 0, color: moodChartColors[mood.key] ?? fallbackMoodChartColors[index % fallbackMoodChartColors.length] })).filter((slice) => slice.count > 0).sort((left, right) => right.count - left.count);
    const total = slices.reduce((sum, slice) => sum + slice.count, 0);
    return <div key={member.id} className="rounded-2xl bg-white/80 p-4 ring-1 ring-fuchsia-100 dark:bg-white/10 dark:ring-white/10"><div className="flex items-center justify-between gap-3"><p className="font-black">{member.name}</p><span className="rounded-full bg-fuchsia-100 px-2.5 py-1 text-xs font-black text-fuchsia-800 dark:bg-fuchsia-300/15 dark:text-fuchsia-100">{total} {total === 1 ? "selection" : "selections"}</span></div>{slices.length === 0 ? <p className="mt-3 text-sm font-semibold text-slate-500 dark:text-slate-300">No mood selections recorded yet.</p> : <div className="mt-4 grid items-center gap-4 sm:grid-cols-[9rem_minmax(0,1fr)]"><MoodPieChart memberName={member.name} slices={slices} total={total} /><ul aria-label={`${member.name}'s mood breakdown`} className="space-y-2">{slices.map((slice) => <li key={slice.key} className="flex items-center gap-2 text-sm"><span aria-hidden="true" className="size-3 shrink-0 rounded-full" style={{ backgroundColor: slice.color }} /><span className="min-w-0 flex-1 truncate font-bold">{slice.label}</span><span className="font-black tabular-nums text-fuchsia-800 dark:text-fuchsia-100">{slice.count}</span></li>)}</ul></div>}</div>;
  })}</div>}</article>;
}

function SettingsPinGate({ mode, settingsPin, pinConfirmation, pinMessage, onPinChange, onConfirmationChange, onSubmit }: { mode: PinMode; settingsPin: string; pinConfirmation: string; pinMessage: string; onPinChange: (value: string) => void; onConfirmationChange: (value: string) => void; onSubmit: (event: FormEvent) => void }) {
  return <section className="w-full min-w-0"><div className="max-w-md rounded-[2rem] bg-white p-7 shadow-sm ring-1 ring-slate-100 dark:bg-white/5 dark:ring-white/10"><p className="text-sm font-bold text-violet-600">SETTINGS LOCK</p><h2 className="mt-1 text-3xl font-bold">{mode === "setup" ? "Create a settings PIN" : "Enter settings PIN"}</h2><p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{mode === "setup" ? "Choose a 4–8 digit PIN so little hands cannot change calendar connections or family settings." : "Enter the family PIN to open Settings."}</p>{mode === "loading" ? <p className="mt-6 text-sm font-semibold text-slate-400">Checking lock…</p> : <form onSubmit={onSubmit} className="mt-6 space-y-3"><input required inputMode="numeric" pattern="[0-9]{4,8}" minLength={4} maxLength={8} autoFocus type="password" value={settingsPin} onChange={(event) => onPinChange(event.target.value.replace(/\D/g, ""))} placeholder="4–8 digit PIN" className="w-full rounded-xl border border-violet-200 bg-white px-4 py-3 text-center text-lg tracking-[.35em] text-slate-800"/>{mode === "setup" && <input required inputMode="numeric" pattern="[0-9]{4,8}" minLength={4} maxLength={8} type="password" value={pinConfirmation} onChange={(event) => onConfirmationChange(event.target.value.replace(/\D/g, ""))} placeholder="Confirm PIN" className="w-full rounded-xl border border-violet-200 bg-white px-4 py-3 text-center text-lg tracking-[.35em] text-slate-800"/>}<button className="w-full rounded-xl bg-violet-600 px-4 py-3 font-bold text-white hover:bg-violet-700">{mode === "setup" ? "Save PIN" : "Unlock settings"}</button>{pinMessage && <p className="text-sm font-semibold text-rose-600">{pinMessage}</p>}</form>}</div></section>;
}

function SettingsStatus({ message }: { message: string }) {
  return <section className="w-full min-w-0"><div className="max-w-2xl rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-100 dark:bg-white/5 dark:ring-white/10"><p className="text-sm font-bold text-violet-600">SETTINGS</p><p className="mt-2 text-sm text-slate-500 dark:text-slate-300">{message}</p></div></section>;
}
