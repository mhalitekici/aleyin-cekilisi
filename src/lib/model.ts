import { z } from "zod";
export const themes = {
  winter: {
    label: "Yılbaşı",
    base: "#230d23",
    light: "#763144",
    bag: "#bc1236",
    accent: "#ffda95",
    mark: "❄",
    decor: "pine",
  },
  eid: {
    label: "Bayram",
    base: "#041f23",
    light: "#126157",
    bag: "#f9deaa",
    accent: "#ffd679",
    mark: "☾",
    decor: "lantern",
  },
  birthday: {
    label: "Doğum Günü",
    base: "#21163f",
    light: "#664e98",
    bag: "#28c4ce",
    accent: "#ffd0e3",
    mark: "✦",
    decor: "balloon",
  },
  love: {
    label: "Sevgililer Günü",
    base: "#300e28",
    light: "#953658",
    bag: "#ff729c",
    accent: "#ffd3de",
    mark: "♥",
    decor: "heart",
  },
  classic: {
    label: "Klasik",
    base: "#080f26",
    light: "#273e76",
    bag: "#204a98",
    accent: "#ffe1a0",
    mark: "✧",
    decor: "star",
  },
} as const;
export type Theme = keyof typeof themes;
export const keys = Object.keys(themes) as Theme[];
export const clean = (s: string) =>
  s.normalize("NFC").trim().replace(/\s+/gu, " ");
export const normal = (s: string) =>
  clean(s)
    .normalize("NFKC")
    .toLocaleLowerCase("tr-TR")
    .replace(/[ıİ]/gu, "i")
    .replace(/[\p{P}\p{Z}]/gu, "");
const field = (max: number) =>
  z
    .string()
    .max(max)
    .transform(clean)
    .pipe(
      z
        .string()
        .min(1)
        .regex(/^[^\p{Cc}\p{Cf}]+$/u),
    );
const name = field(60).refine((x) => /\p{L}/u.test(x));
export const namesSchema = z
  .array(name)
  .min(2)
  .max(50)
  .refine((xs) => new Set(xs.map(normal)).size === xs.length);
export const formSchema = z.strictObject({
  title: field(95),
  organizer: name,
  description: z.string().trim().max(500),
  date: z.union([z.literal(""), z.iso.date()]),
  budget: z
    .string()
    .regex(/^(?:\d{1,8}(?:\.\d{1,2})?)?$/)
    .refine((s) => !s || Number(s) > 0),
  currency: z.enum(["TRY", "EUR", "USD", "GBP"]),
  theme: z.enum(keys),
  names: namesSchema,
});
export const createSchema = formSchema.extend({ requestId: z.uuidv4() });
export type Form = z.infer<typeof formSchema>;
export type EventInfo = Omit<Form, "names"> & {
  slug: string;
  closed: boolean;
  expired: boolean;
};
export type Panel = EventInfo & {
  expires: string;
  recovery: string;
  people: { name: string; code: string; done: boolean }[];
};
export type Guest = { name: string; done: boolean };
export const slugPattern = /^[a-z0-9]{16}$/;
export const dateLabel = (v: string) =>
  new Date(v.slice(0, 10) + "T12:00:00Z").toLocaleDateString("tr-TR", {
    dateStyle: "long",
    timeZone: "UTC",
  });
export const money = (v: string, currency: string) =>
  Number(v).toLocaleString("tr-TR", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  });
