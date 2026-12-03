// Camera shots cut from the user's comic page (public/oos/comic4x.jpg, 4x of a 1024x1536 page).
// All numbers are in page pixels (1024x1536). cx/cy = point to centre on, h = visible height.
// A shot never shows outside its own panel: the frame slides or zooms in to stay inside.

export type Panel = [number, number, number, number];
export const PANELS: Panel[] = [
  [10, 10, 501, 503], [517, 10, 1014, 503], [10, 517, 501, 1008],
  [517, 517, 1014, 1008], [10, 1024, 501, 1528], [517, 1024, 1014, 1528],
];

export type Shot = { p: number; cx: number; cy: number; h: number; who?: string };
export const SHOTS: Record<string, Shot> = {
  A_think: { p: 0, cx: 285, cy: 240, h: 330, who: 'amira' },
  A_tired: { p: 1, cx: 620, cy: 230, h: 330, who: 'amira' },
  A_laugh: { p: 2, cx: 395, cy: 785, h: 300, who: 'amira' },
  A_shock: { p: 3, cx: 930, cy: 760, h: 330, who: 'amira' },
  A_giggle: { p: 4, cx: 275, cy: 1245, h: 340, who: 'amira' },
  A_joy: { p: 5, cx: 885, cy: 1370, h: 300, who: 'amira' },
  H_worry: { p: 1, cx: 795, cy: 310, h: 270, who: 'hanis' },
  H_giggle: { p: 4, cx: 58, cy: 1250, h: 250, who: 'hanis' },
  H_facepalm: { p: 5, cx: 665, cy: 1250, h: 260, who: 'hanis' },
  L_mad: { p: 3, cx: 645, cy: 715, h: 330, who: 'liza' },
  L_flat: { p: 5, cx: 952, cy: 1215, h: 210, who: 'liza' },
  M_think: { p: 2, cx: 130, cy: 760, h: 330, who: 'manager' },
  M_smirk: { p: 4, cx: 440, cy: 1200, h: 280, who: 'manager' },
  I_shock: { p: 1, cx: 945, cy: 260, h: 300, who: 'aiman' },
  I_smirk: { p: 4, cx: 140, cy: 1230, h: 240, who: 'aiman' },
  I_facepalm: { p: 5, cx: 570, cy: 1180, h: 250, who: 'aiman' },
  RACK: { p: 0, cx: 80, cy: 290, h: 230 },
  W_freeze: { p: 5, cx: 765, cy: 1276, h: 504 },
};

/** Visible page rectangle for a shot in a frame of aspect a (w/h), with extra zoom z (>=1). */
export const viewOf = (s: Shot, a: number, z = 1) => {
  const [x0, y0, x1, y1] = PANELS[s.p];
  const pw = x1 - x0, ph = y1 - y0;
  let h = Math.min(s.h, ph, pw / a) / z;
  const w = h * a;
  const x = Math.min(Math.max(s.cx - w / 2, x0), x1 - w);
  const y = Math.min(Math.max(s.cy - h / 2, y0), y1 - h);
  return { x, y, w, h };
};
