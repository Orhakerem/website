export type TourStepId = 'entrance' | 'living' | 'bedroom' | 'kitchen' | 'bathroom' | 'painting';

/** Frames of camera-path.json: `start` = the camera arrives, `end` = it leaves. */
export interface TourStep {
  id: TourStepId;
  start: number;
  end: number;
}

export const LAST_FRAME = 599;

export const TOUR_STEPS: readonly TourStep[] = [
  { id: 'entrance', start: 0, end: 17 },
  { id: 'living', start: 37, end: 60 },
  { id: 'bedroom', start: 138, end: 218 },
  { id: 'kitchen', start: 271, end: 301 },
  { id: 'bathroom', start: 419, end: 456 },
  { id: 'painting', start: 534, end: 599 },
];

// A caption appears slightly before the stop (the camera is slowing down) and
// leaves right after the camera does.
const LEAD = 14;
const TRAIL = 6;

/** Index of the step whose caption shows at this frame, or -1 between two rooms. */
export function getActiveStepIndex(frame: number): number {
  return TOUR_STEPS.findIndex((step) => frame >= step.start - LEAD && frame <= step.end + TRAIL);
}
