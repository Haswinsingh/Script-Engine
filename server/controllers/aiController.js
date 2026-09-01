// POST /api/ai/generate
export const generateAI = async (req, res, next) => {
  try {
    const { action, prompt, context = {} } = req.body;
    const { projectTitle = 'Untitled', genre = 'Sci-Fi', currentScene = '' } = context;

    let responseText = '';

    switch (action) {
      case 'logline':
        responseText = `In a dystopian ${genre} world, when ${projectTitle || 'a renegade scientist'} uncovers a fatal quantum decay breach, they must team up with an unlikely ally to prevent humanity's total erasure before the next pulse hits.`;
        break;

      case 'synopsis':
        responseText = `SETTING THE STAGE:\nIn 2088, the boundaries of time and memory blur under the shadow of Titan Dynamics. ${projectTitle} follows the high-stakes confrontation between technological control and human resistance.\n\nACT I:\nDr. Aelia Vane discovers anomalous temporal resonance frequencies inside the core chamber. Despite warnings from her engineering lead, Kai, she initiates the trial sequence.\n\nACT II:\nA catastrophic containment breach causes time localized fluctuations. Pursued by corporate enforcers, Aelia and Kai must navigate fractured timelines to collect key catalyst keys.\n\nACT III:\nAt the apex of the temporal storm, Aelia faces the ultimate dilemma: reset the timeline and erase her own past, or allow the new quantum paradigm to reshape reality.`;
        break;

      case 'scene':
        responseText = `INT. SUB-LEVEL 4 CONTAINMENT CHAMBER - NIGHT\n\nSteam vents into the dark corridor. Neon conduit lines pulse in rhythm with a low-frequency hum.\n\nAELIA\n(whispering)\nIf the energy matrix holds for ten seconds... we rewrite history.\n\nKAI\n(checking holographic readouts)\nConduit temperatures are exceeding maximum thresholds! Aelia, look at the sensor curve!\n\nAelia steps closer to the glowing blue interface, eyes reflecting the cyan brilliance.\n\nAELIA\nWe're not stopping now. Initiate the secondary bypass!`;
        break;

      case 'dialogue':
        responseText = `REFINED CINEMATIC DIALOGUE:\n\nAELIA\n(calm, resolute)\nWe didn't come this far to turn back because the dials turned red. Punch the bypass.\n\nKAI\n(tense, gripping control frame)\nIf this core blows, there won't be a memory left of us to regret it.`;
        break;

      case 'plottwist':
        responseText = `PLOT TWIST SUGGESTION:\nThe mysterious corporate enforcer chasing Aelia throughout the story is actually a future iteration of Kai, sent back in time to prevent the very discovery Aelia is attempting to activate!`;
        break;

      case 'shotlist':
        responseText = `CINEMATIC SHOT LIST:\n\n1. SHOT 1 — EXTREME CLOSE UP (ECU)\nAelia's eyes reflecting the pulsing cyan core. Atmospheric dust particles floating in macro focus.\n\n2. SHOT 2 — MEDIUM WIDE (TRACKING)\nCamera glides alongside Kai as he rushes across the metallic catwalk past steam vents.\n\n3. SHOT 3 — HIGH ANGLE TILT DOWN\nOverhead view of the glowing S-shaped quantum core as energy arcs illuminate the chamber walls.\n\n4. SHOT 4 — LOW ANGLE MEDIUM\nAelia standing before the core interface, framed as heroic against the towering machine.`;
        break;

      default:
        responseText = `AI Screenplay Co-pilot Suggestion for "${prompt || 'Scene Enhancement'}":\n\nEnhance the scene by introducing sensory cues—the metallic taste of ozone in the air, flickering overhead lighting, and an abrupt drop in ambient temperature to heighten suspense before the climax.`;
        break;
    }

    return res.json({
      action,
      result: responseText,
      timestamp: new Date()
    });
  } catch (error) {
    next(error);
  }
};
