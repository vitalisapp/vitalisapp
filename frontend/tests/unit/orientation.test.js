import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeOrientationPref, isCompactDevice, rotateHint,
} from '../../src/features/user/CameraWorkout/hooks/orientation.js';

describe('normalizeOrientationPref', () => {
  it('keeps valid values and defaults everything else to auto', () => {
    for (const v of ['auto', 'portrait', 'landscape']) assert.equal(normalizeOrientationPref(v), v);
    for (const v of [null, undefined, '', 'sideways', 5]) assert.equal(normalizeOrientationPref(v), 'auto');
  });
});

describe('isCompactDevice', () => {
  it('is identical for a phone in portrait and landscape (no camera renegotiation on rotate)', () => {
    assert.equal(isCompactDevice(390, 844), true);
    assert.equal(isCompactDevice(844, 390), true);
  });
  it('treats tablets and desktops as non-compact in either orientation', () => {
    assert.equal(isCompactDevice(1024, 768), false);
    assert.equal(isCompactDevice(768, 1024), false);
    assert.equal(isCompactDevice(1920, 1080), false);
  });
});

describe('rotateHint', () => {
  it('is silent for auto, when locked, or when already in the requested orientation', () => {
    assert.equal(rotateHint('auto', true, false), '');
    assert.equal(rotateHint('landscape', false, true), '');
    assert.equal(rotateHint('landscape', true, false), '');
    assert.equal(rotateHint('portrait', false, false), '');
  });
  it('asks the user to rotate when the lock is unavailable and orientation mismatches', () => {
    assert.match(rotateHint('landscape', false, false), /landscape/i);
    assert.match(rotateHint('portrait', true, false), /portrait/i);
  });
});
