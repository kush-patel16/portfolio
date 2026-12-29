// Run with: node --test app/season-theme.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { calendarTheme, isTheme, pickTheme } from "./season-theme.ts";

test("calendar seasons near the tropics follow summer, monsoon, winter", () => {
  assert.equal(calendarTheme(11, 22), "winter"); // December, Gujarat
  assert.equal(calendarTheme(4, 22), "summer"); // May
  assert.equal(calendarTheme(7, 22), "monsoon"); // August
});

test("calendar seasons elsewhere are a warm half and a cold half, flipped south of the equator", () => {
  assert.equal(calendarTheme(0, 51), "winter"); // January, London
  assert.equal(calendarTheme(3, 51), "summer"); // April
  assert.equal(calendarTheme(6, 51), "summer");
  assert.equal(calendarTheme(9, 51), "winter"); // October
  assert.equal(calendarTheme(0, -34), "summer"); // January, Sydney
  assert.equal(calendarTheme(6, -34), "winter");
});

test("live weather overrides the calendar", () => {
  assert.equal(pickTheme({ month: 11, lat: 22, weatherCode: 63, tempC: 24 }), "monsoon"); // raining in winter
  assert.equal(pickTheme({ month: 6, lat: 51, weatherCode: 73, tempC: 1 }), "winter"); // snowing
  assert.equal(pickTheme({ month: 0, lat: 22, weatherCode: 0, tempC: 36 }), "summer"); // heat
  assert.equal(pickTheme({ month: 6, lat: 51, weatherCode: 0, tempC: -2 }), "winter"); // frost
});

test("unremarkable or missing weather falls back to the calendar", () => {
  assert.equal(pickTheme({ month: 11, lat: 22, weatherCode: 1, tempC: 24 }), "winter");
  assert.equal(pickTheme({ month: 6, lat: 51 }), "summer");
  assert.equal(pickTheme({ month: 6, lat: 51, weatherCode: Number.NaN, tempC: Number.NaN }), "summer");
});

test("isTheme only accepts the three known themes", () => {
  assert.ok(isTheme("monsoon"));
  assert.ok(!isTheme("spring"));
  assert.ok(!isTheme(null));
});
