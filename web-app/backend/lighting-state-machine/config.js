module.exports = {
    id: 'lighting',
    initial: 'silence',
    context: {
        previousState: 'silence'
    },
    states: {
        silence: {
            on: {
                SILENCE: [
                    { target: 'silence', actions: ['setLightsToIdle'] },
                ],
                INTRO: [
                    { target: 'intro', actions: ['setLightingMoodToSlow'] },
                ],
                INTRO_INTENSE: [
                    { target: 'introIntense', actions: ['setLightingMoodToMedium'] },
                ],
                BUILDUP_SLOW: [
                    { target: 'buildupSlow', actions: ['setLightingMoodToBuildup'] },
                ],
                BUILDUP_FAST: [
                    { target: 'buildupFast', actions: ['setLightingMoodToIntenseBuildup'] },
                ],
                BREAKDOWN: [
                    { target: 'breakdown', actions: ['setLightingMoodToBreakdown'] },
                ],
                BREAKDOWN_INTENSE: [
                    { target: 'breakdownIntense', actions: ['setLightingMoodToIntenseBreakdown'] },
                ],
                INTENSE_RISE: [
                    { target: 'intenseRise', actions: ['setLightingMoodToDramaticRise'] },
                ],
                INTENSE_FALL: [
                    { target: 'intenseFall', actions: ['setLightingMoodToDramaticFall'] },
                ],
            }
        },
        intro: {
            on: {
                SILENCE: [
                    { target: 'silence', actions: ['setLightsToIdle'] },
                ],
                INTRO: [
                    { target: 'intro', actions: ['setLightingMoodToSlow'] },
                ],
                INTRO_INTENSE: [
                    { target: 'introIntense', actions: ['setLightingMoodToMedium'] },
                ],
                BUILDUP_SLOW: [
                    { target: 'buildupSlow', actions: ['setLightingMoodToBuildup'] },
                ],
                BUILDUP_FAST: [
                    { target: 'buildupFast', actions: ['setLightingMoodToIntenseBuildup'] },
                ],
                BREAKDOWN: [
                    { target: 'breakdown', actions: ['setLightingMoodToBreakdown'] },
                ],
                BREAKDOWN_INTENSE: [
                    { target: 'breakdownIntense', actions: ['setLightingMoodToIntenseBreakdown'] },
                ],
                INTENSE_RISE: [
                    { target: 'intenseRise', actions: ['setLightingMoodToDramaticRise'] },
                ],
                INTENSE_FALL: [
                    { target: 'intenseFall', actions: ['setLightingMoodToDramaticFall'] },
                ],
            }
        },
        introIntense: {
            on: {
                SILENCE: [
                    { target: 'silence', actions: ['setLightsToIdle'] },
                ],
                INTRO: [
                    { target: 'intro', actions: ['setLightingMoodToSlow'] },
                ],
                INTRO_INTENSE: [
                    { target: 'introIntense', actions: ['setLightingMoodToMedium'] },
                ],
                BUILDUP_SLOW: [
                    { target: 'buildupSlow', actions: ['setLightingMoodToBuildup'] },
                ],
                BUILDUP_FAST: [
                    { target: 'buildupFast', actions: ['setLightingMoodToIntenseBuildup'] },
                ],
                BREAKDOWN: [
                    { target: 'breakdown', actions: ['setLightingMoodToBreakdown'] },
                ],
                BREAKDOWN_INTENSE: [
                    { target: 'breakdownIntense', actions: ['setLightingMoodToIntenseBreakdown'] },
                ],
                INTENSE_RISE: [
                    { target: 'intenseRise', actions: ['setLightingMoodToDramaticRise'] },
                ],
                INTENSE_FALL: [
                    { target: 'intenseFall', actions: ['setLightingMoodToDramaticFall'] },
                ],
            }
        },
        buildupSlow: {
            on: {
                SILENCE: [
                    { target: 'silence', actions: ['setLightsToIdle'] },
                ],
                INTRO: [
                    { target: 'intro', actions: ['setLightingMoodToSlow'] },
                ],
                INTRO_INTENSE: [
                    { target: 'introIntense', actions: ['setLightingMoodToMedium'] },
                ],
                BUILDUP_SLOW: [
                    { target: 'buildupSlow', actions: ['setLightingMoodToBuildup'] },
                ],
                BUILDUP_FAST: [
                    { target: 'buildupFast', actions: ['setLightingMoodToIntenseBuildup'] },
                ],
                BREAKDOWN: [
                    { target: 'breakdown', actions: ['setLightingMoodToBreakdown'] },
                ],
                BREAKDOWN_INTENSE: [
                    { target: 'breakdownIntense', actions: ['setLightingMoodToIntenseBreakdown'] },
                ],
                INTENSE_RISE: [
                    { target: 'intenseRise', actions: ['setLightingMoodToDramaticRise'] },
                ],
                INTENSE_FALL: [
                    { target: 'intenseFall', actions: ['setLightingMoodToDramaticFall'] },
                ],
            }
        },
        buildupFast: {
            on: {
                SILENCE: [
                    { target: 'silence', actions: ['setLightsToIdle'] },
                ],
                INTRO: [
                    { target: 'intro', actions: ['setLightingMoodToSlow'] },
                ],
                INTRO_INTENSE: [
                    { target: 'introIntense', actions: ['setLightingMoodToMedium'] },
                ],
                BUILDUP_SLOW: [
                    { target: 'buildupSlow', actions: ['setLightingMoodToBuildup'] },
                ],
                BUILDUP_FAST: [
                    { target: 'buildupFast', actions: ['setLightingMoodToIntenseBuildup'] },
                ],
                BREAKDOWN: [
                    { target: 'breakdown', actions: ['setLightingMoodToBreakdown'] },
                ],
                BREAKDOWN_INTENSE: [
                    { target: 'breakdownIntense', actions: ['setLightingMoodToIntenseBreakdown'] },
                ],
                INTENSE_RISE: [
                    { target: 'intenseRise', actions: ['setLightingMoodToDramaticRise'] },
                ],
                INTENSE_FALL: [
                    { target: 'intenseFall', actions: ['setLightingMoodToDramaticFall'] },
                ],
            }
        },
        breakdown: {
            on: {
                SILENCE: [
                    { target: 'silence', actions: ['setLightsToIdle'] },
                ],
                INTRO: [
                    { target: 'intro', actions: ['setLightingMoodToSlow'] },
                ],
                INTRO_INTENSE: [
                    { target: 'introIntense', actions: ['setLightingMoodToMedium'] },
                ],
                BUILDUP_SLOW: [
                    { target: 'buildupSlow', actions: ['setLightingMoodToBuildup'] },
                ],
                BUILDUP_FAST: [
                    { target: 'buildupFast', actions: ['setLightingMoodToIntenseBuildup'] },
                ],
                BREAKDOWN: [
                    { target: 'breakdown', actions: ['setLightingMoodToBreakdown'] },
                ],
                BREAKDOWN_INTENSE: [
                    { target: 'breakdownIntense', actions: ['setLightingMoodToIntenseBreakdown'] },
                ],
                INTENSE_RISE: [
                    { target: 'intenseRise', actions: ['setLightingMoodToDramaticRise'] },
                ],
                INTENSE_FALL: [
                    { target: 'intenseFall', actions: ['setLightingMoodToDramaticFall'] },
                ],
            }
        },
        breakdownIntense: {
            on: {
                SILENCE: [
                    { target: 'silence', actions: ['setLightsToIdle'] },
                ],
                INTRO: [
                    { target: 'intro', actions: ['setLightingMoodToSlow'] },
                ],
                INTRO_INTENSE: [
                    { target: 'introIntense', actions: ['setLightingMoodToMedium'] },
                ],
                BUILDUP_SLOW: [
                    { target: 'buildupSlow', actions: ['setLightingMoodToBuildup'] },
                ],
                BUILDUP_FAST: [
                    { target: 'buildupFast', actions: ['setLightingMoodToIntenseBuildup'] },
                ],
                BREAKDOWN: [
                    { target: 'breakdown', actions: ['setLightingMoodToBreakdown'] },
                ],
                BREAKDOWN_INTENSE: [
                    { target: 'breakdownIntense', actions: ['setLightingMoodToIntenseBreakdown'] },
                ],
                INTENSE_RISE: [
                    { target: 'intenseRise', actions: ['setLightingMoodToDramaticRise'] },
                ],
                INTENSE_FALL: [
                    { target: 'intenseFall', actions: ['setLightingMoodToDramaticFall'] },
                ],
            }
        },
        intenseRise: {
            on: {
                SILENCE: [
                    { target: 'silence', actions: ['setLightsToIdle'] },
                ],
                INTRO: [
                    { target: 'intro', actions: ['setLightingMoodToSlow'] },
                ],
                INTRO_INTENSE: [
                    { target: 'introIntense', actions: ['setLightingMoodToMedium'] },
                ],
                BUILDUP_SLOW: [
                    { target: 'buildupSlow', actions: ['setLightingMoodToBuildup'] },
                ],
                BUILDUP_FAST: [
                    { target: 'buildupFast', actions: ['setLightingMoodToIntenseBuildup'] },
                ],
                BREAKDOWN: [
                    { target: 'breakdown', actions: ['setLightingMoodToBreakdown'] },
                ],
                BREAKDOWN_INTENSE: [
                    { target: 'breakdownIntense', actions: ['setLightingMoodToIntenseBreakdown'] },
                ],
                INTENSE_RISE: [
                    { target: 'intenseRise', actions: ['setLightingMoodToDramaticRise'] },
                ],
                INTENSE_FALL: [
                    { target: 'intenseFall', actions: ['setLightingMoodToDramaticFall'] },
                ],
            }
        },
        intenseFall: {
            on: {
                SILENCE: [
                    { target: 'silence', actions: ['setLightsToIdle'] },
                ],
                INTRO: [
                    { target: 'intro', actions: ['setLightingMoodToSlow'] },
                ],
                INTRO_INTENSE: [
                    { target: 'introIntense', actions: ['setLightingMoodToMedium'] },
                ],
                BUILDUP_SLOW: [
                    { target: 'buildupSlow', actions: ['setLightingMoodToBuildup'] },
                ],
                BUILDUP_FAST: [
                    { target: 'buildupFast', actions: ['setLightingMoodToIntenseBuildup'] },
                ],
                BREAKDOWN: [
                    { target: 'breakdown', actions: ['setLightingMoodToBreakdown'] },
                ],
                BREAKDOWN_INTENSE: [
                    { target: 'breakdownIntense', actions: ['setLightingMoodToIntenseBreakdown'] },
                ],
                INTENSE_RISE: [
                    { target: 'intenseRise', actions: ['setLightingMoodToDramaticRise'] },
                ],
                INTENSE_FALL: [
                    { target: 'intenseFall', actions: ['setLightingMoodToDramaticFall'] },
                ],
            }
        }
    }
}