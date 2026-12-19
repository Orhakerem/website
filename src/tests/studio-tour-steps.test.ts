import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import cameraPath from '../components/studio-tour/camera-path.json';
import { getActiveStepIndex, LAST_FRAME, TOUR_STEPS } from '../components/studio-tour/steps';
import { LOCALES } from '../i18n/config';
import { studioTourMessages } from '../i18n/messages/studioTour';

describe('studio tour steps', () => {
  it('covers the whole camera path', () => {
    assert.equal(cameraPath.positions.length, LAST_FRAME + 1);
    assert.equal(cameraPath.targets.length, LAST_FRAME + 1);
    assert.equal(TOUR_STEPS[0].start, 0);
    assert.equal(TOUR_STEPS[TOUR_STEPS.length - 1].end, LAST_FRAME);
  });

  it('shows one caption per stop and none between rooms', () => {
    TOUR_STEPS.forEach((step, index) => {
      assert.equal(getActiveStepIndex(step.start), index);
      assert.equal(getActiveStepIndex(step.end), index);
    });
    assert.equal(getActiveStepIndex(100), -1);
    assert.equal(getActiveStepIndex(360), -1);
  });

  it('names every step in every language', () => {
    for (const locale of LOCALES) {
      for (const step of TOUR_STEPS) {
        assert.ok(studioTourMessages[locale].steps[step.id].name);
      }
    }
  });
});
