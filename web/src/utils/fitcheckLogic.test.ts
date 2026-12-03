import assert from 'node:assert/strict';
import { SEED_DATA } from '../data/seedData.ts';
import {
  filterClosetItems,
  filterFitsByOccasion,
  getColourSwatch,
  pickSuggestedFit,
  wasWornThisWeek,
} from './fitcheckLogic.ts';
import { computeWearStats, getStyleAdvice } from './styleAdvisor.ts';

// Test 1: Occasion suggestion matches exact occasion and rotates cleanly
const formalFirst = pickSuggestedFit(SEED_DATA.fits, 'Formal', 0);
assert.equal(formalFirst.isExactMatch, true);
assert.ok(formalFirst.matchCount >= 2);
assert.equal(formalFirst.fit?.occasion, 'Formal');

const formalSecond = pickSuggestedFit(SEED_DATA.fits, 'Formal', 1);
assert.notEqual(formalFirst.fit?.id, formalSecond.fit?.id);

// Test 2: Fallback when occasion has no exact match
const fallback = pickSuggestedFit(SEED_DATA.fits, 'Gym', 0);
assert.equal(fallback.isExactMatch, false);
assert.ok(fallback.fit !== null);

// Test 3: "Don't repeat this week" 7-day window check
const now = Date.parse('2026-12-03T12:00:00.000Z');
assert.equal(wasWornThisWeek('2026-12-01T12:00:00.000Z', now), true);
assert.equal(wasWornThisWeek('2026-11-20T12:00:00.000Z', now), false);
assert.equal(wasWornThisWeek(null, now), false);

// Test 4: Closet & Fit filtering
assert.equal(filterClosetItems(SEED_DATA.closet, 'All').length, SEED_DATA.closet.length);
assert.ok(filterClosetItems(SEED_DATA.closet, 'Dress').length >= 3);
assert.ok(filterFitsByOccasion(SEED_DATA.fits, 'Uni').length >= 1);

// Test 5: Colour swatch lookup
assert.equal(getColourSwatch('Pink'), '#F472B6');
assert.ok(getColourSwatch('Floral').includes('linear-gradient'));

// Test 6: Style Advisor matches existing fit & falls back to Buy This Style
const dholkiMatch = getStyleAdvice('Dholki', 'Evening', SEED_DATA.fits, SEED_DATA.closet);
assert.ok(dholkiMatch.matchedFit !== null);
assert.equal(dholkiMatch.buyRecommendation, null);

const rainyNoMatch = getStyleAdvice('University', 'Rainy monsoon', SEED_DATA.fits, SEED_DATA.closet);
assert.equal(rainyNoMatch.matchedFit, null);
assert.ok(rainyNoMatch.buyRecommendation !== null);
assert.ok(rainyNoMatch.buyRecommendation.title.includes('Lawn Kurti'));

// Test 7: Weekly summary, most-worn & never-worn stats
const stats = computeWearStats(SEED_DATA.fits, SEED_DATA.wearHistory, now);
assert.equal(stats.totalWearsThisWeek, 2);
assert.equal(stats.uniqueFitsThisWeek, 2);
assert.equal(stats.mostWorn[0]?.wearCount, 2);
assert.equal(stats.neverWorn.length, SEED_DATA.fits.length - 3);

console.log('All FitCheck logic tests passed.');
