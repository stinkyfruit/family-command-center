import clearNightAnimation from "@meteocons/lottie/flat/clear-night.json";
import cloudyAnimation from "../../../public/animations/general/weather/cloudy.json";
import fogAnimation from "@meteocons/lottie/flat/fog.json";
import partlyCloudyDayAnimation from "@meteocons/lottie/fill/partly-cloudy-day.json";
import partlyCloudyNightAnimation from "@meteocons/lottie/fill/partly-cloudy-night.json";
import rainAnimation from "../../../public/animations/general/weather/rain.json";
import snowAnimation from "@meteocons/lottie/flat/snow.json";
import thunderstormsAnimation from "../../../public/animations/general/weather/thunderstorms.json";
import sunnyAnimation from "../../../public/animations/general/weather/sunny.json";
import amazingMoodAnimation from "../../../public/animations/general/moods/1f600.json";
import goodMoodAnimation from "../../../public/animations/general/moods/1f642.json";
import okayMoodAnimation from "../../../public/animations/general/moods/1f610.json";
import tiredMoodAnimation from "../../../public/animations/general/moods/1f634.json";
import sadMoodAnimation from "../../../public/animations/general/moods/1f622.json";
import excitedMoodAnimation from "../../../public/animations/general/moods/1f929.json";
import calmMoodAnimation from "../../../public/animations/general/moods/1f60c.json";
import frustratedMoodAnimation from "../../../public/animations/general/moods/1f624.json";
import worriedMoodAnimation from "../../../public/animations/general/moods/1f61f.json";
import scaredMoodAnimation from "../../../public/animations/general/moods/1f628.json";
import annoyedMoodAnimation from "../../../public/animations/general/moods/1f612.json";
import madMoodAnimation from "../../../public/animations/general/moods/1f621.json";
import hurtingMoodAnimation from "../../../public/animations/general/moods/1f915.json";
import hungryMoodAnimation from "../../../public/animations/general/moods/1f60b.json";
import embarrassedMoodAnimation from "../../../public/animations/general/moods/1f633.json";
import confusedMoodAnimation from "../../../public/animations/general/moods/1f914.json";
import beanButtMoodAnimation from "../../../public/animations/general/moods/1f922.json";
import sillyMoodAnimation from "../../../public/animations/general/moods/1f92a.json";
import antsyMoodAnimation from "../../../public/animations/general/moods/1f62c.json";
import nervousMoodAnimation from "../../../public/animations/general/moods/1f630.json";
import wanderlustMoodAnimation from "../../../public/animations/general/moods/2708.json";
import { isBirthdayEventTitle } from "@/lib/calendar-event-utils";
import { generalCompletionAnimations, halloweenCompletionAnimations } from "@/generated/animation-manifest";
import { fullMoonsForYear as fullMoonsForYearData, skyEventForCalendarDate, skyEventsForYear as skyEventsForYearData } from "@/lib/sky-events";

export const halloweenScreensaverVideos = [
  "/animations/holidays/halloween/screensavers/halloween-screensaver-1.mp4",
  "/animations/holidays/halloween/screensavers/halloween-screensaver-2.mp4",
] as const;

export function isHalloweenSeason() {
  return new Date().getMonth() === 9;
}

export function pickCelebrationAnimation() {
  const animations = isHalloweenSeason() ? halloweenCompletionAnimations : generalCompletionAnimations;
  const storageKey = isHalloweenSeason() ? "family-last-halloween-celebration-animation" : "family-last-celebration-animation";
  const lastAnimation = window.sessionStorage.getItem(storageKey);
  const choices = animations.filter((animation) => animation !== lastAnimation);
  const animation = choices[Math.floor(Math.random() * choices.length)] ?? animations[0];
  window.sessionStorage.setItem(storageKey, animation);
  return animation;
}

export type Event = { id: string | number; title: string; time: string; person: string; color: string; startsAt: string; endsAt?: string | null; notes?: string | null; location?: string | null; category?: string | null; allDay?: boolean; memberIds?: string[]; externalId?: string | null; seriesExternalId?: string | null; generatedHoliday?: boolean; generatedSkyEvent?: boolean; skyEventKind?: "solar" | "lunar"; source?: "app" | "google" | "apple"; sourceName?: string | null; todoId?: string | number; todoDone?: boolean };
export type Todo = { id: string | number; title: string; due: string; dueAt?: string | null; done: boolean; assigneeMemberId?: string | number | null };
export type Weather = { temperature: number; high: number; low: number; summary: string; location: string; code: number; isDay: boolean; windSpeedMph?: number | null; windGustsMph?: number | null; conditionSource?: "forecast" | "observation" };
export type WeatherForecastHour = { time: number; temperature: number; code: number; precipitationProbability: number; windSpeedMph?: number | null; windGustsMph?: number | null };
export type WeatherForecastDay = { date: number; high: number; low: number; summary: string; code: number; precipitationProbability: number; sunrise: number; sunset: number; windSpeedMaxMph?: number | null; windGustsMaxMph?: number | null };
export type WeatherForecast = { hours: WeatherForecastHour[]; days: WeatherForecastDay[] };
export type WeatherAlert = { id: string; event: string; headline: string; severity: string; urgency: string; certainty: string; description: string; instruction: string; onset: string | null; expires: string | null; url: string | null };
export type WeatherPollenType = { code: string; name: string; inSeason: boolean; value: number | null; category: string | null; description: string | null; indexDescription: string | null };
export type WeatherPollenForecast = { available: boolean; configured: boolean; provider: string; message?: string; days: Array<{ date: string; types: WeatherPollenType[] }> };
export type WeatherInsights = { airQuality: { aqi: number | null; pm2_5: number | null; ozone: number | null } | null; uvIndex: number | null; pollen: WeatherPollenForecast | null; alerts: WeatherAlert[]; alertsAvailable: boolean };
export type MoonPhaseKey = "new" | "waxing-crescent" | "first-quarter" | "waxing-gibbous" | "full" | "waning-gibbous" | "last-quarter" | "waning-crescent";
export type MoonPhase = { key: MoonPhaseKey; name: string; illumination: number };
export type MeteorShower = { name: string; peakDate: Date; activeStart: Date; activeEnd: Date };
export type AuroraActivity = { probability: number; forecastTime: string | null };
export type CometCloseApproach = { name: string; date: Date; distanceAu: number | null };
export type NotableSkyEvent = { title: string; date: Date; detail: string; kind?: "solar" | "lunar" };

const synodicMonth = 29.530588853;
const knownNewMoon = Date.UTC(2000, 0, 6, 18, 14);

export function moonPhase(date = new Date()): MoonPhase {
  const daysSinceKnownNewMoon = (date.getTime() - knownNewMoon) / 86_400_000;
  const fraction = ((daysSinceKnownNewMoon % synodicMonth) + synodicMonth) % synodicMonth / synodicMonth;
  const illumination = Math.round((1 - Math.cos(fraction * Math.PI * 2)) / 2 * 100);
  // Phase labels are directional: once the new/full moon moment has passed,
  // stop calling it "tonight" and move into the next visible phase.
  const key: MoonPhaseKey = fraction >= 0.97 ? "new"
      : fraction < 0.22 ? "waxing-crescent"
        : fraction < 0.28 ? "first-quarter"
          : fraction < 0.47 ? "waxing-gibbous"
            // The simple synodic estimate runs a little early in 2026; keep
            // the full-moon label through the observed Aug 28, 04:13 UTC peak.
            : fraction < 0.503 ? "full"
              : fraction < 0.72 ? "waning-gibbous"
              : fraction < 0.78 ? "last-quarter"
                : "waning-crescent";
  const names: Record<MoonPhaseKey, string> = {
    new: "New moon",
    "waxing-crescent": "Waxing crescent",
    "first-quarter": "First quarter",
    "waxing-gibbous": "Waxing gibbous",
    full: "Full moon",
    "waning-gibbous": "Waning gibbous",
    "last-quarter": "Last quarter",
    "waning-crescent": "Waning crescent",
  };
  return { key, name: names[key], illumination };
}

const meteorShowerPeaks = [
  { name: "Quadrantids", month: 0, day: 3, startDays: -6, endDays: 9 },
  { name: "Lyrids", month: 3, day: 22, startDays: -6, endDays: 3 },
  { name: "Eta Aquariids", month: 4, day: 5, startDays: -16, endDays: 23 },
  { name: "Delta Aquariids", month: 6, day: 30, startDays: -18, endDays: 24 },
  { name: "Perseids", month: 7, day: 12, startDays: -26, endDays: 12 },
  { name: "Orionids", month: 9, day: 21, startDays: -19, endDays: 17 },
  { name: "Leonids", month: 10, day: 17, startDays: -11, endDays: 13 },
  { name: "Geminids", month: 11, day: 14, startDays: -10, endDays: 6 },
] as const;

export function nextMeteorShower(date = new Date()): MeteorShower {
  const candidates = [date.getFullYear(), date.getFullYear() + 1].flatMap((year) => meteorShowerPeaks.map((shower) => {
    const peakDate = new Date(year, shower.month, shower.day);
    const activeStart = new Date(peakDate);
    const activeEnd = new Date(peakDate);
    activeStart.setDate(activeStart.getDate() + shower.startDays);
    activeEnd.setDate(activeEnd.getDate() + shower.endDays);
    return { name: shower.name, peakDate, activeStart, activeEnd };
  }));
  const today = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  return candidates.sort((first, second) => first.peakDate.getTime() - second.peakDate.getTime()).find((shower) => shower.peakDate >= today) ?? candidates[0];
}

function eclipseForDate(date = new Date()): NotableSkyEvent | null {
  const event = skyEventForCalendarDate(localDateInputValue(date), date);
  return event ? { ...event, date: new Date(`${event.date}T12:00:00`) } : null;
}

export function cometCloseApproachForPayload(payload: unknown): CometCloseApproach | null {
  if (!payload || typeof payload !== "object") return null;
  const data = payload as { fields?: unknown; data?: unknown };
  if (!Array.isArray(data.fields) || !Array.isArray(data.data)) return null;
  const fields = data.fields.filter((field): field is string => typeof field === "string");
  const fieldIndex = (field: string) => fields.indexOf(field);
  const nameIndex = fieldIndex("fullname");
  const dateIndex = fieldIndex("cd");
  const distanceIndex = fieldIndex("dist");
  const record = data.data.find((item) => Array.isArray(item) && typeof item[dateIndex] === "string");
  if (!Array.isArray(record)) return null;
  const dateText = record[dateIndex] as string;
  const match = dateText.match(/^(\d{4})-([A-Za-z]{3})-(\d{2})/);
  if (!match) return null;
  const month = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].indexOf(match[2]);
  if (month < 0) return null;
  const distance = Number(record[distanceIndex]);
  return { name: typeof record[nameIndex] === "string" ? record[nameIndex].trim() : "Comet close approach", date: new Date(Number(match[1]), month, Number(match[3])), distanceAu: Number.isFinite(distance) ? distance : null };
}

function isSameCalendarDate(first: Date, second: Date) {
  return first.getFullYear() === second.getFullYear() && first.getMonth() === second.getMonth() && first.getDate() === second.getDate();
}

export function notableSkyEventForDate(date = new Date(), comet: CometCloseApproach | null = null): NotableSkyEvent | null {
  const meteorShower = nextMeteorShower(date);
  const candidates: NotableSkyEvent[] = [];
  if (isSameCalendarDate(meteorShower.peakDate, date)) candidates.push({ title: `${meteorShower.name} meteor shower`, date: meteorShower.peakDate, detail: "Peak viewing night" });
  const eclipse = eclipseForDate(date);
  if (eclipse && isSameCalendarDate(eclipse.date, date)) candidates.push(eclipse);
  if (comet && isSameCalendarDate(comet.date, date)) candidates.push({ title: comet.name, date: comet.date, detail: comet.distanceAu === null ? "Comet close approach" : `Close approach at ${comet.distanceAu.toFixed(3)} AU` });
  return candidates[0] ?? null;
}

export function auroraActivityForLocation(payload: unknown, latitude: number, longitude: number): AuroraActivity | null {
  if (!payload || typeof payload !== "object" || !Array.isArray((payload as { coordinates?: unknown }).coordinates)) return null;
  const coordinates = (payload as { coordinates: unknown[] }).coordinates;
  let closest: { distance: number; probability: number } | null = null;
  for (const point of coordinates) {
    if (!Array.isArray(point) || point.length < 3) continue;
    const [pointLongitude, pointLatitude, pointProbability] = point;
    if (typeof pointLongitude !== "number" || typeof pointLatitude !== "number" || typeof pointProbability !== "number") continue;
    const longitudeDistance = Math.abs(((longitude - pointLongitude + 540) % 360) - 180);
    const distance = Math.hypot(latitude - pointLatitude, longitudeDistance * Math.cos(latitude * Math.PI / 180));
    if (!closest || distance < closest.distance) closest = { distance, probability: pointProbability };
  }
  if (!closest) return null;
  const forecastTime = (payload as { "Forecast Time"?: unknown })["Forecast Time"];
  return { probability: Math.round(Math.max(0, Math.min(100, closest.probability))), forecastTime: typeof forecastTime === "string" ? forecastTime : null };
}

export function auroraActivityLabel(probability: number) {
  if (probability >= 50) return "Strong activity";
  if (probability >= 15) return "Possible tonight";
  return "Low activity";
}
export type Member = { id: string | number; name: string; role: "adult" | "child"; color?: string; userId?: string | null };
export type MoodKey = "amazing" | "good" | "okay" | "tired" | "sad" | "depressed" | "excited" | "calm" | "frustrated" | "worried" | "scared" | "annoyed" | "mad" | "hurting" | "sore" | "hungry" | "embarrassed" | "confused" | "bean-butt" | "fine" | "silly" | "antsy" | "nervous" | "wanderlust" | "creative" | "sick" | "stressed" | "overwhelmed" | "gassy" | "cha-cha-cha";
export type MoodCheckin = { id: string | number; memberId: string | number; mood: MoodKey; checkedInAt: string };

export const moodOptions = [
  { key: "amazing", label: "Amazing", emoji: "😀", animation: amazingMoodAnimation, color: "bg-amber-100 text-amber-900 ring-amber-200" },
  { key: "good", label: "Good", emoji: "🙂", animation: goodMoodAnimation, color: "bg-emerald-100 text-emerald-900 ring-emerald-200" },
  { key: "okay", label: "Okay", emoji: "😐", animation: okayMoodAnimation, color: "bg-slate-100 text-slate-800 ring-slate-200" },
  { key: "tired", label: "Tired", emoji: "😴", animation: tiredMoodAnimation, color: "bg-indigo-100 text-indigo-900 ring-indigo-200" },
  { key: "sad", label: "Sad", emoji: "😢", animation: sadMoodAnimation, color: "bg-sky-100 text-sky-900 ring-sky-200" },
  { key: "depressed", label: "Depressed", emoji: "😞", animation: sadMoodAnimation, color: "bg-indigo-100 text-indigo-900 ring-indigo-200" },
  { key: "excited", label: "Excited", emoji: "🤩", animation: excitedMoodAnimation, color: "bg-orange-100 text-orange-900 ring-orange-200" },
  { key: "calm", label: "Calm", emoji: "😌", animation: calmMoodAnimation, color: "bg-teal-100 text-teal-900 ring-teal-200" },
  { key: "frustrated", label: "Frustrated", emoji: "😤", animation: frustratedMoodAnimation, color: "bg-rose-100 text-rose-900 ring-rose-200" },
  { key: "worried", label: "Worried", emoji: "😟", animation: worriedMoodAnimation, color: "bg-purple-100 text-purple-900 ring-purple-200" },
  { key: "scared", label: "Scared", emoji: "😨", animation: scaredMoodAnimation, color: "bg-violet-100 text-violet-900 ring-violet-200" },
  { key: "annoyed", label: "Annoyed", emoji: "😒", animation: annoyedMoodAnimation, color: "bg-yellow-100 text-yellow-900 ring-yellow-200" },
  { key: "mad", label: "Mad", emoji: "😡", animation: madMoodAnimation, color: "bg-red-100 text-red-900 ring-red-200" },
  { key: "hurting", label: "Hurting", emoji: "🤕", animation: hurtingMoodAnimation, color: "bg-pink-100 text-pink-900 ring-pink-200" },
  { key: "sore", label: "Sore", emoji: "🤕", animation: hurtingMoodAnimation, color: "bg-orange-100 text-orange-900 ring-orange-200" },
  { key: "hungry", label: "Hungry", emoji: "😋", animation: hungryMoodAnimation, color: "bg-lime-100 text-lime-900 ring-lime-200" },
  { key: "embarrassed", label: "Embarrassed", emoji: "😳", animation: embarrassedMoodAnimation, color: "bg-fuchsia-100 text-fuchsia-900 ring-fuchsia-200" },
  { key: "confused", label: "Confused", emoji: "🤔", animation: confusedMoodAnimation, color: "bg-cyan-100 text-cyan-900 ring-cyan-200" },
  { key: "bean-butt", label: "Bean Butt", emoji: "🤢", animation: beanButtMoodAnimation, color: "bg-green-100 text-green-900 ring-green-200" },
  { key: "fine", label: "Fine", emoji: "😐", animation: okayMoodAnimation, color: "bg-stone-100 text-stone-800 ring-stone-200" },
  { key: "silly", label: "Silly", emoji: "🤪", animation: sillyMoodAnimation, color: "bg-orange-100 text-orange-900 ring-orange-200" },
  { key: "antsy", label: "Antsy", emoji: "😬", animation: antsyMoodAnimation, color: "bg-amber-100 text-amber-900 ring-amber-200" },
  { key: "nervous", label: "Nervous", emoji: "😰", animation: nervousMoodAnimation, color: "bg-blue-100 text-blue-900 ring-blue-200" },
  { key: "wanderlust", label: "Wanderlust", emoji: "✈️", animation: wanderlustMoodAnimation, color: "bg-sky-100 text-sky-900 ring-sky-200" },
  { key: "creative", label: "Creative", emoji: "🎨", animation: null, color: "bg-fuchsia-100 text-fuchsia-900 ring-fuchsia-200" },
  { key: "sick", label: "Sick", emoji: "🤒", animation: null, color: "bg-lime-100 text-lime-900 ring-lime-200" },
  { key: "stressed", label: "Stressed", emoji: "😫", animation: null, color: "bg-amber-100 text-amber-900 ring-amber-200" },
  { key: "overwhelmed", label: "Overwhelmed", emoji: "🫠", animation: null, color: "bg-violet-100 text-violet-900 ring-violet-200" },
  { key: "gassy", label: "Gassy", emoji: "💨", animation: null, color: "bg-emerald-100 text-emerald-900 ring-emerald-200" },
  { key: "cha-cha-cha", label: "Cha Cha Cha", emoji: "🚽", animation: null, color: "bg-stone-100 text-stone-900 ring-stone-200" },
] as const satisfies ReadonlyArray<{ key: MoodKey; label: string; emoji: string; animation: object | null; color: string }>;

export function isMoodKey(value: unknown): value is MoodKey {
  return moodOptions.some((mood) => mood.key === value);
}

export function moodOption(key: MoodKey) {
  return moodOptions.find((mood) => mood.key === key) ?? moodOptions[2];
}

export function localDateInputValue(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function todoCalendarEvent(todo: Todo): Event | null {
  const calendarDate = todo.dueAt?.slice(0, 10);
  if (!calendarDate || !/^\d{4}-\d{2}-\d{2}$/.test(calendarDate)) return null;
  const startsAt = new Date(`${calendarDate}T00:00:00.000Z`);
  if (Number.isNaN(startsAt.getTime())) return null;
  const endsAt = new Date(startsAt);
  endsAt.setUTCDate(endsAt.getUTCDate() + 1);
  return {
    id: `todo-${todo.id}`,
    todoId: todo.id,
    todoDone: todo.done,
    title: todo.title,
    time: "All day",
    person: "Family",
    color: "bg-violet-400",
    startsAt: startsAt.toISOString(),
    endsAt: endsAt.toISOString(),
    allDay: true,
    category: "Task",
    memberIds: todo.assigneeMemberId === null || todo.assigneeMemberId === undefined ? [] : [String(todo.assigneeMemberId)],
  };
}
export type ChoreRewardMode = "money" | "stars";
export type ChoreEntry = { id: string | number; title: string; emoji: string; assigneeMemberId: string | number | null; completionId?: string | number; completedRewardCents?: number; completedRewardStars?: number; rewardCents: number; rewardStars: number; sortOrder: number; routine: string; isDaily: boolean; isFixed: boolean; scheduledFor?: string | null; weekdaySchedule?: number[] | null };
export type ChoreCreationOptions = { isDaily?: boolean; isFixed?: boolean; scheduledFor?: string | null; weekdaySchedule?: number[] | null };
export const weekdayOptions = [
  { value: 1, label: "Monday", shortLabel: "Mon" },
  { value: 2, label: "Tuesday", shortLabel: "Tue" },
  { value: 3, label: "Wednesday", shortLabel: "Wed" },
  { value: 4, label: "Thursday", shortLabel: "Thu" },
  { value: 5, label: "Friday", shortLabel: "Fri" },
] as const;
export function isDailyRoutineChore(chore: ChoreEntry) {
  return chore.isDaily && chore.isFixed && (chore.routine === "Before school" || chore.routine === "After school");
}
export function isWeeklyChore(chore: ChoreEntry) {
  return Boolean(chore.weekdaySchedule?.length);
}
export function isRecurringChore(chore: ChoreEntry) {
  return chore.isDaily || isWeeklyChore(chore);
}
export function isWeeklyChoreOnDate(chore: ChoreEntry, date: string) {
  if (!isWeeklyChore(chore)) return false;
  return chore.weekdaySchedule?.includes(new Date(`${date}T12:00:00`).getDay()) ?? false;
}
export function weekdayScheduleLabel(chore: ChoreEntry) {
  return (chore.weekdaySchedule ?? []).map((day) => weekdayOptions.find((option) => option.value === day)?.shortLabel).filter(Boolean).join(", ");
}
export function isScheduledRoutineChore(chore: ChoreEntry, today: string) {
  return (isDailyRoutineChore(chore) || (isWeeklyChore(chore) && (chore.routine === "Before school" || chore.routine === "After school"))) && (isDailyRoutineChore(chore) || isWeeklyChoreOnDate(chore, today));
}
export const choreEmojiOptions = ["✨", "🧹", "🧸", "🐾", "🛏️", "🪥", "🍽️", "🧺", "📚", "🫧", "🌟", "🎯", "🐶", "🌈", "🚀", "💪", "🎨", "🧩", "🌱", "🦄", "🦖", "⭐"] as const;
export const choreRoutines = [
  { id: "Before school", label: "Before school", icon: "☀️" },
  { id: "After school", label: "After school & nighttime", icon: "🎒" },
  { id: "To-do", label: "Anytime to-dos", icon: "✨" },
] as const;
export const fixedRoutineChoreKeys = new Set([
  "before school|potty", "before school|eat breakfast", "before school|put on clothes", "before school|brush hair", "before school|put on shoes", "before school|pack backpack", "before school|pack snacks", "before school|pack water", "before school|pack lunch", "before school|give mama a hug and/or kiss",
  "after school|change clothes and put school clothes in laundry basket", "after school|sharpen pencils", "after school|do homework", "after school|move body", "after school|eat dinner", "after school|bring plate to the sink", "after school|help mama and dada clean up dinner", "after school|take a bath/shower", "after school|brush teeth", "after school|read a book",
]);
export function isVisibleRoutineChore(chore: ChoreEntry, today: string) {
  return chore.routine === "To-do" || (chore.isFixed && !isWeeklyChore(chore)) || fixedRoutineChoreKeys.has(`${chore.routine.toLowerCase()}|${chore.title.toLowerCase()}`) || (!chore.isFixed && chore.scheduledFor === today) || isWeeklyChoreOnDate(chore, today);
}
export type SharedListItem = { id: string | number; title: string; done: boolean };
export type SharedList = { id: string | number; title: string; icon: string; items: SharedListItem[] };
export type GoogleConnection = { id: string; name: string; enabled: boolean };
export type AppleFeed = { id: string; name: string; enabled: boolean };
export type ThemeMode = "auto" | "light" | "dark";
export const defaultMemberColor = "#7c3aed";
export const memberColorOptions = ["#f43f5e", "#f97316", "#f59e0b", "#84cc16", "#10b981", "#06b6d4", "#3b82f6", "#6366f1", "#8b5cf6", "#ec4899"] as const;

export function isHexColor(value: string): boolean {
  return /^#[0-9a-f]{6}$/i.test(value);
}

export function displayEventsOnce(events: Event[]) {
  const unique = new Map<string, Event>();
  const score = (event: Event) => ({ app: 30, google: 20, apple: 10 }[event.source ?? "app"] ?? 0) + (event.notes?.length ?? 0) + (event.location?.length ?? 0) + (event.memberIds?.length ?? 0);
  const calendarDay = (event: Event) => {
    const startsAt = new Date(event.startsAt);
    const values = event.allDay
      ? [startsAt.getUTCFullYear(), startsAt.getUTCMonth(), startsAt.getUTCDate()]
      : [startsAt.getFullYear(), startsAt.getMonth(), startsAt.getDate()];
    return values.join("-");
  };
  const birthdayName = (title: string) => title
    .replace(/\b(?:birthday|bday|birth[\s-]+day)\b/gi, " ")
    .replace(/[’']s\b/gi, " ")
    .replace(/[^a-z0-9]+/gi, " ")
    .trim()
    .toLocaleLowerCase();
  for (const event of events) {
    if (event.generatedHoliday) { unique.set(String(event.id), event); continue; }
    const startsAt = new Date(event.startsAt);
    const isBirthday = isBirthdayEventTitle(event.title, event.category);
    const key = isBirthday
      ? ["birthday", birthdayName(event.title) || event.title.trim().toLocaleLowerCase(), calendarDay(event)].join("|")
      : [event.title.trim().toLocaleLowerCase(), startsAt.getTime(), event.endsAt ? new Date(event.endsAt).getTime() : "", Boolean(event.allDay)].join("|");
    const current = unique.get(key);
    if (!current || score(event) > score(current)) unique.set(key, event);
  }
  return [...unique.values()];
}

export const starterEvents: Event[] = [
  { id: 1, title: "School drop-off", time: "8:10 AM", person: "Everyone", color: "bg-sky-400", startsAt: new Date().toISOString() },
  { id: 2, title: "Maya — dance", time: "4:30 PM", person: "Maya", color: "bg-violet-400", startsAt: new Date().toISOString() },
  { id: 3, title: "Soccer practice", time: "5:30 PM", person: "Owen", color: "bg-amber-400", startsAt: new Date().toISOString() },
  { id: 4, title: "Family dinner", time: "6:30 PM", person: "Everyone", color: "bg-rose-400", startsAt: new Date().toISOString() },
];

export const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const monthWeekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function listIcon(title: string) {
  const text = title.toLowerCase();
  if (/groc|shop|market/.test(text)) return "🛒";
  if (/dinner|meal|recipe|food/.test(text)) return "🍽️";
  if (/pack|trip|travel|vacation/.test(text)) return "🧳";
  if (/note|idea/.test(text)) return "📝";
  return "📝";
}

export function listVisualIcon(icon: string) {
  return icon === "☰" || icon === "✦" ? "📝" : icon;
}

export function choreIcon(title: string) {
  const text = title.toLowerCase();
  if (/bed|pillow|blanket/.test(text)) return "🛏️";
  if (/potty|toilet/.test(text)) return "🚽";
  if (/hair|comb/.test(text)) return "🪮";
  if (/teeth|brush|tooth/.test(text)) return "🪥";
  if (/dish|plate|kitchen|table/.test(text)) return "🍽️";
  if (/trash|garbage|bin/.test(text)) return "🗑️";
  if (/laundry|clothes|fold/.test(text)) return "🧺";
  if (/dog|cat|pet|feed/.test(text)) return "🐾";
  if (/room|toy|clean|tidy/.test(text)) return "🧸";
  if (/pencil|sharpen/.test(text)) return "✏️";
  if (/homework|school|read/.test(text)) return "📚";
  if (/shower|bath/.test(text)) return "🫧";
  return "✨";
}

export const notoIconCodes = new Set([
  "2728", "1f373", "1f382", "1f383", "1f384", "1f386", "1f389", "1f392", "1f3c3", "1f371", "1f37d", "1f423", "1f43e", "1f455", "1f497", "1f4a7", "1f4d6", "1f4da", "1f4dd", "1f5d1", "1f6c1", "1f6cf", "1f6d2", "1f968", "1f983", "1f9f3", "1f9f8", "1f9fa", "1faa5", "1fae7",
]);

export function notoIconPath(emoji: string) {
  const code = Array.from(emoji)
    .filter((character) => character !== "\uFE0F" && character !== "\u200D")
    .map((character) => character.codePointAt(0)?.toString(16))
    .join("_");
  return notoIconCodes.has(code) ? `/chore-icons/${code}.svg` : null;
}


export function timeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "GOOD MORNING";
  if (hour < 18) return "GOOD AFTERNOON";
  if (hour < 21) return "GOOD EVENING";
  return "GOOD NIGHT";
}

export function nthWeekday(year: number, month: number, weekday: number, occurrence: number) {
  const date = new Date(year, month, 1);
  date.setDate(1 + ((weekday - date.getDay() + 7) % 7) + (occurrence - 1) * 7);
  return date;
}

export function lastWeekday(year: number, month: number, weekday: number) {
  const date = new Date(year, month + 1, 0);
  date.setDate(date.getDate() - ((date.getDay() - weekday + 7) % 7));
  return date;
}

export function easterSunday(year: number) {
  const a = year % 19; const b = Math.floor(year / 100); const c = year % 100; const d = Math.floor(b / 4); const e = b % 4; const f = Math.floor((b + 8) / 25); const g = Math.floor((b - f + 1) / 3); const h = (19 * a + b - d - g + 15) % 30; const i = Math.floor(c / 4); const k = c % 4; const l = (32 + 2 * e + 2 * i - h - k) % 7; const m = Math.floor((a + 11 * h + 22 * l) / 451);
  return new Date(year, Math.floor((h + l - 7 * m + 114) / 31) - 1, ((h + l - 7 * m + 114) % 31) + 1);
}

export function familyHolidaysForYear(year: number): Event[] {
  const entries: [string, Date, string][] = [
    ["New Year’s Day", new Date(year, 0, 1), "🎉 A fresh family year"], ["Valentine’s Day", new Date(year, 1, 14), "💌 Share the love"], ["Martin Luther King Jr. Day", nthWeekday(year, 0, 1, 3), "A day of service"], ["Presidents’ Day", nthWeekday(year, 1, 1, 3), "Family holiday"], ["St. Patrick’s Day", new Date(year, 2, 17), "🍀 Wear green"], ["Easter", easterSunday(year), "🐣 Family celebration"], ["Mother’s Day", nthWeekday(year, 4, 0, 2), "💐 Celebrate Mom"], ["Memorial Day", lastWeekday(year, 4, 1), "Family holiday"], ["Father’s Day", nthWeekday(year, 5, 0, 3), "🧡 Celebrate Dad"], ["Juneteenth", new Date(year, 5, 19), "Family holiday"], ["Independence Day", new Date(year, 6, 4), "🎆 Fireworks!"], ["Labor Day", nthWeekday(year, 8, 1, 1), "Family holiday"], ["Halloween", new Date(year, 9, 31), "🎃 Costume day"], ["Veterans Day", new Date(year, 10, 11), "Family holiday"], ["Thanksgiving", nthWeekday(year, 10, 4, 4), "🦃 Give thanks"], ["Christmas Eve", new Date(year, 11, 24), "🎄 Family time"], ["Christmas Day", new Date(year, 11, 25), "🎁 Merry Christmas"], ["New Year’s Eve", new Date(year, 11, 31), "✨ Countdown!"],
  ];
  return entries.map(([title, date, notes]) => ({ id: `holiday-${year}-${title}`, title, notes, time: "All day", person: "Family", color: "bg-amber-300", startsAt: new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())).toISOString(), allDay: true, category: "Holiday", generatedHoliday: true }));
}

export function skyEventsForYear(year: number): Event[] {
  return skyEventsForYearData(year).map((event) => ({
    id: `sky-${event.kind}-${event.date}`,
    title: event.title,
    notes: `${event.detail}${event.kind === "solar" ? ". Use certified eclipse glasses; never look directly at the Sun." : ""}`,
    time: "All day",
    person: "Everyone",
    color: "bg-violet-300",
    startsAt: `${event.calendarDate}T00:00:00.000Z`,
    allDay: true,
    category: "Sky event",
    generatedSkyEvent: true,
    skyEventKind: event.kind,
  }));
}

export function fullMoonsForYear(year: number): Event[] {
  return fullMoonsForYearData(year).map((event) => ({
    id: `sky-full-moon-${event.date}`,
    title: event.title,
    notes: event.detail,
    time: "All day",
    person: "Everyone",
    color: "bg-indigo-300",
    startsAt: `${event.calendarDate}T00:00:00.000Z`,
    allDay: true,
    category: "Sky event",
    generatedSkyEvent: true,
    skyEventKind: event.kind,
  }));
}



export function weatherLabel(code: number) {
  if (code === 0) return "Clear";
  if (code === 1) return "Mostly clear";
  if (code === 2) return "Partly cloudy";
  if (code === 3) return "Overcast";
  if (code === 45 || code === 48) return "Foggy";
  if (code === 51 || code === 53 || code === 55) return "Drizzle";
  if (code === 56 || code === 57) return "Freezing drizzle";
  if (code === 61 || code === 63 || code === 65) return "Rain";
  if (code === 66 || code === 67) return "Freezing rain";
  if (code === 71 || code === 73 || code === 75 || code === 77) return "Snow";
  if (code === 80 || code === 81 || code === 82) return "Rain showers";
  if (code === 85 || code === 86) return "Snow showers";
  if (code === 95) return "Thunderstorms";
  if (code === 96) return "Thunderstorms with hail";
  if (code === 99) return "Thunderstorms with heavy hail";
  return "Unknown conditions";
}

export function weatherSummary(code: number) {
  return weatherLabel(code);
}

export function weatherSummaryForConditions(code: number, windSpeedMph?: number | null, windGustsMph?: number | null) {
  const summary = weatherSummary(code);
  const strongestWind = Math.max(windSpeedMph ?? 0, windGustsMph ?? 0);
  // Fast-moving storms are sometimes returned as rain/showers before the model emits a thunderstorm code.
  if (!/freezing/i.test(summary) && /rain|drizzle|showers/i.test(summary) && strongestWind >= 30) return "Thunderstorms with strong winds";
  return /thunderstorm/i.test(summary) && strongestWind >= 30 ? `${summary} with strong winds` : summary;
}

export function weatherWindLabel(weather: Pick<Weather, "windSpeedMph" | "windGustsMph">) {
  const wind = typeof weather.windSpeedMph === "number" ? `Wind ${Math.round(weather.windSpeedMph)} mph` : null;
  const gusts = typeof weather.windGustsMph === "number" ? `gusts ${Math.round(weather.windGustsMph)} mph` : null;
  return [wind, gusts].filter(Boolean).join(" · ") || null;
}

export function weatherOrbClass(weather: Weather | null) {
  if (!weather || weather.code <= 1) return weather?.isDay === false ? "bg-indigo-200/45" : "bg-yellow-200/70";
  if (weather.code <= 3) return "bg-slate-200/60";
  if (weather.code === 45 || weather.code === 48) return "bg-slate-300/60";
  if (weather.code >= 71 && weather.code <= 86) return "bg-white/75";
  if (weather.code >= 95) return "bg-violet-200/60";
  return "bg-sky-200/65";
}

export function weatherAnimation(code: number, isDay: boolean) {
  if (code <= 1) return isDay ? sunnyAnimation : clearNightAnimation;
  if (code <= 2) return isDay ? partlyCloudyDayAnimation : partlyCloudyNightAnimation;
  if (code === 3) return cloudyAnimation;
  if (code === 45 || code === 48) return fogAnimation;
  if (code >= 71 && code <= 77 || code === 85 || code === 86) return snowAnimation;
  if (code >= 95) return thunderstormsAnimation;
  return rainAnimation;
}
