import { describe, expect, it } from "vitest";
import { hashIp, ipDepuisEnTetes } from "@/lib/audit/ip";

describe("hashIp", () => {
  it("est stable et ne contient pas l'IP", () => {
    const h = hashIp("41.158.1.2", "sel");
    expect(h).toBe(hashIp("41.158.1.2", "sel"));
    expect(h).toMatch(/^[a-f0-9]{64}$/);
    expect(h).not.toContain("41.158");
  });
  it("change avec le sel", () => {
    expect(hashIp("1.1.1.1", "a")).not.toBe(hashIp("1.1.1.1", "b"));
  });
});

describe("ipDepuisEnTetes", () => {
  it("prend la première IP de x-forwarded-for", () => {
    expect(ipDepuisEnTetes(new Headers({ "x-forwarded-for": "41.158.1.2, 10.0.0.1" }))).toBe("41.158.1.2");
  });
  it("ignore une valeur vide ou trop longue", () => {
    expect(ipDepuisEnTetes(new Headers({ "x-forwarded-for": " , 10.0.0.1", "x-real-ip": "5.6.7.8" }))).toBe("5.6.7.8");
    expect(ipDepuisEnTetes(new Headers({ "x-forwarded-for": "a".repeat(200) }))).toBe("inconnue");
  });
  it("se replie sur x-real-ip puis « inconnue »", () => {
    expect(ipDepuisEnTetes(new Headers({ "x-real-ip": "5.6.7.8" }))).toBe("5.6.7.8");
    expect(ipDepuisEnTetes(new Headers())).toBe("inconnue");
  });
});
