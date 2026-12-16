import { test, expect } from "vitest";
import { randomBytes } from "node:crypto";
import {
  pair,
  codes,
  formatCode,
  digest,
  seal,
  open,
} from "../../src/server/crypto";
import { active } from "../../src/server/service";
import { normal, clean, namesSchema } from "../../src/lib/model";
for (const key of ["BOX_KEY", "CODE_KEY"])
  process.env[key] = randomBytes(32).toString("hex");
test("5000 tam ve benzersiz permütasyon", () => {
  for (let i = 0; i < 5000; i++) {
    const n = 2 + (i % 49),
      ids = pair(n);
    expect(new Set(ids).size).toBe(n);
    expect(ids.every((v, j) => v >= 0 && v < n && j !== v)).toBe(true);
  }
});
test("iki kişi", () => expect(pair(2)).toEqual([1, 0]));
test("kod sınırları", () => {
  expect(formatCode(7)).toBe("0007");
  expect(formatCode(0)).toBe("0000");
  const numbers = codes(50);
  expect(new Set(numbers).size).toBe(50);
  expect(numbers.every((c) => /^\d{4}$/.test(c))).toBe(true);
});
test("şifre ve kapsam", () => {
  expect(digest("aa", "0001")).not.toBe(digest("bb", "0001"));
  const box = seal("0001", "aa");
  expect(open(box, "aa")).toBe("0001");
  expect(() => open(box, "bb")).toThrow();
  expect(seal("0001", "aa")).not.toBe(box);
});
test("Türkçe ve boşluklar", () => {
  expect(normal("  İPEK  ")).toBe(normal("ipek"));
  expect(clean(" Işıl  Öz ")).toBe("Işıl Öz");
  expect(namesSchema.safeParse(["Şule", " ŞULE "]).success).toBe(false);
  expect(namesSchema.safeParse(["Mehmet E.", "Mehmet K."]).success).toBe(true);
  expect(namesSchema.safeParse(["a"]).success).toBe(false);
  expect(
    namesSchema.safeParse(Array.from({ length: 51 }, (_, i) => "K" + i))
      .success,
  ).toBe(false);
});
test("süre ve kapanma", () => {
  expect(() => active({ expired: true, closed: false })).toThrow(/sona erdi/);
  expect(() => active({ expired: false, closed: true })).toThrow(/kapatıldı/);
});
