// The 2027 sound-upgrade fundraiser. Update AMOUNT_RAISED as donations arrive;
// the /donate page and the floating sticker both read from here.
export const AMOUNT_RAISED = 0;
export const CORE_GOAL = 19200;
export const STRETCH_GOAL = 22400;

export const activeGoal = AMOUNT_RAISED >= CORE_GOAL ? STRETCH_GOAL : CORE_GOAL;
export const progressPct = Math.min((AMOUNT_RAISED / activeGoal) * 100, 100);
