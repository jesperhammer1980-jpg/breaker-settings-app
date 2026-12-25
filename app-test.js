const NOT_DOCUMENTED = "Ikke dokumenteret af producent";
const VERIFY = NOT_DOCUMENTED;
const stepValues = (start, end, step) => {
  const precision = (String(step).split(".")[1] || "").length + 2;
  const values = [];
  for (let v = start; v <= end + step / 2; v += step) {
    values.push(Number(v.toFixed(precision)));
  }
  return values;
};
const dkDecimal = (value) => String(value).replace(".", ",");
const secondsText = (value) => `${dkDecimal(value)} s`;
const msText = (value) => `${dkDecimal(value)} ms`;
const TSD_I2T_OFF = "I²t OFF";
const TSD_I2T_ON = "I²t ON";
const tsdOption = (time, curve) => ({
  value: `${time} - ${curve}`,
  label: `${time} - ${curve}`,
});
const tsdCurveOptions = (
  offTimes,
  onTimes = [],
  offCurve = TSD_I2T_OFF,
  onCurve = TSD_I2T_ON,
) => [
  ...offTimes.map((time) => tsdOption(time, offCurve)),
  ...onTimes.map((time) => tsdOption(time, onCurve)),
];
const secondsOptions = (start, end, step) =>
  stepValues(start, end, step).map(secondsText);
const siemens3wlEtu76FixedTsdTimes = () => {
  const values = ["20 ms (M)"];
  for (let ms = 80; ms <= 4000; ) {
    values.push(msText(ms));
    if (ms < 100) ms += 1;
    else if (ms < 500) ms += 5;
    else if (ms < 1000) ms += 10;
    else if (ms < 1600) ms += 50;
    else ms += 100;
  }
  return values;
};
const ratios = (inA, values) =>
  values.map((value) => Number((value / inA).toFixed(6)));
const keyed = (keys, values) =>
  Object.fromEntries(keys.map((key) => [key, values]));
const ampValues = (start, end) => {
  const values = [];
  for (let v = start; v <= end + 0.25; v += v < 50 ? 0.5 : 1) {
    values.push(Number(v.toFixed(3)));
  }
  return values;
};
const ampRatios = (inA, start, end) => ratios(inA, ampValues(start, end));
const ampRatiosStep = (inA, start, end, step = 1) =>
  ratios(inA, stepValues(start, end, step));
const settingsByRow = (rows, selector) =>
  Object.fromEntries(
    rows.map((row) => [`${row.frame}|${row.inA}`, selector(row)]),
  );
const SCHNEIDER_NSX_MICROLOGIC_IO = {
  40: ratios(40, [16, 18, 20, 23, 25, 28, 32, 36, 40]),
  100: ratios(100, [40, 45, 50, 63, 70, 80, 90, 100]),
  160: ratios(160, [63, 70, 80, 90, 100, 110, 125, 140, 160]),
  250: ratios(250, [100, 110, 125, 140, 160, 175, 200, 225, 250]),
  400: ratios(400, [160, 180, 200, 230, 250, 280, 320, 360, 400]),
  630: ratios(630, [250, 280, 320, 350, 400, 450, 500, 570, 630]),
};
const SCHNEIDER_NSX_MICROLOGIC_IR = [
  0.9, 0.92, 0.93, 0.94, 0.95, 0.96, 0.97, 0.98, 1,
];
const SCHNEIDER_NSX_TMD_IR = Object.fromEntries(
  Object.entries({
    16: [11, 13, 14, 16], 25: [18, 20, 23, 25], 32: [22, 26, 29, 32],
    40: [28, 32, 36, 40], 50: [35, 40, 45, 50], 63: [44, 50, 57, 63],
    80: [56, 64, 72, 80], 100: [70, 80, 90, 100],
    125: [88, 100, 113, 125], 160: [112, 128, 144, 160],
    200: [140, 160, 180, 200], 250: [175, 200, 225, 250],
  }).map(([rating, values]) => [rating, values.map((value) => value / Number(rating))]),
);
// MicroLogic 2 has frame-specific physical Io dial positions. Do not reuse the
// later MicroLogic 5/6/7 keypad model here: its Ir adjustment is mechanical.
const SCHNEIDER_NSX_MICROLOGIC_2_IO = settingsByRow(
  [
    { frame: "NSX100", inA: 40, values: [18, 20, 23, 25, 28, 32, 36, 40] },
    { frame: "NSX100", inA: 100, values: [40, 45, 50, 55, 63, 70, 80, 90, 100] },
    { frame: "NSX160", inA: 40, values: [18, 20, 23, 25, 28, 32, 36, 40] },
    { frame: "NSX160", inA: 100, values: [40, 45, 50, 55, 63, 70, 80, 90, 100] },
    { frame: "NSX160", inA: 160, values: [63, 70, 80, 90, 100, 110, 125, 150, 160] },
    { frame: "NSX250", inA: 40, values: [18, 20, 23, 25, 28, 32, 36, 40] },
    { frame: "NSX250", inA: 100, values: [40, 45, 50, 55, 63, 70, 80, 90, 100] },
    { frame: "NSX250", inA: 160, values: [63, 70, 80, 90, 100, 110, 125, 150, 160] },
    { frame: "NSX250", inA: 250, values: [100, 110, 125, 140, 160, 175, 200, 225, 250] },
    { frame: "NSX400", inA: 250, values: [70, 100, 125, 140, 160, 175, 200, 225, 250] },
    { frame: "NSX400", inA: 400, values: [160, 180, 200, 230, 250, 280, 320, 360, 400] },
    { frame: "NSX630", inA: 250, values: [70, 100, 125, 140, 160, 175, 200, 225, 250] },
    { frame: "NSX630", inA: 400, values: [160, 180, 200, 230, 250, 280, 320, 360, 400] },
    { frame: "NSX630", inA: 630, values: [250, 280, 320, 350, 400, 450, 500, 570, 630] },
  ],
  (row) => ratios(row.inA, row.values),
);
// MicroLogic 5/6/7 has an Ir dial preset plus keypad fine-tuning. The dial is
// the maximum permitted Ir; the final effective Ir is selected in 1 A steps.
const SCHNEIDER_NSX_MICROLOGIC_567_IR_DIAL = {
  40: ratios(40, [18, 20, 23, 25, 28, 32, 36, 40]),
  100: ratios(100, [40, 45, 50, 55, 63, 70, 80, 90, 100]),
  160: ratios(160, [63, 70, 80, 90, 100, 110, 125, 150, 160]),
  250: ratios(250, [100, 110, 125, 140, 175, 200, 225, 250]),
  400: SCHNEIDER_NSX_MICROLOGIC_IO[400],
  630: ratios(630, [250, 280, 320, 400, 450, 500, 630]),
};
const SCHNEIDER_NSX_MICROLOGIC_567_FINE_IR = {
  100: { min: 36, step: 1 },
  250: { min: 90, step: 1 },
  400: { min: 100, step: 1 },
  630: { min: 225, step: 1 },
};
const SCHNEIDER_NSX_567_ISD = stepValues(1.5, 10, 0.5);
const SCHNEIDER_NSX_567_ISD_DIAL = [1.5, 2, 3, 4, 5, 6, 7, 8, 10];
const SCHNEIDER_NSX_567_II = {
  40: stepValues(1.5, 15, 0.5),
  100: stepValues(1.5, 15, 0.5),
  160: stepValues(1.5, 15, 0.5),
  250: stepValues(1.5, 12, 0.5),
  400: stepValues(1.5, 12, 0.5),
  630: stepValues(1.5, 11, 0.5),
};
const SCHNEIDER_NSXM_MICROLOGIC_41_IR = {
  25: ratios(25, [10, 11, 12, 14, 16, 18, 20, 22, 25]),
  50: ratios(50, [20, 22, 25, 28, 32, 36, 40, 45, 50]),
  100: ratios(100, [40, 45, 50, 56, 63, 70, 80, 90, 100]),
  160: ratios(160, [63, 70, 80, 90, 100, 115, 130, 145, 160]),
};
const SCHNEIDER_NSXM_MICROLOGIC_41_II = {
  25: "375A",
  50: "750A",
  100: "1500A",
  160: "2000A",
};
const SCHNEIDER_NSX_VIGI_SENS = {
  default: ["30 mA", "100 mA", "300 mA", "500 mA", "1 A", "3 A", "5 A", "OFF"],
  400: ["300 mA", "500 mA", "1 A", "3 A", "5 A", "10 A", "OFF"],
  570: ["300 mA", "500 mA", "1 A", "3 A", "5 A", "10 A", "OFF"],
  630: ["300 mA", "500 mA", "1 A", "3 A", "5 A", "10 A", "OFF"],
};
const SCHNEIDER_NSX_VIGI_DELAY = ["0 ms", "60 ms", "150 ms", "500 ms", "1 s"];
const SCHNEIDER_NSX_VIGIPACT_SENS = [
  "30 mA",
  "100 mA",
  "300 mA",
  "500 mA",
  "1 A",
  "3 A",
  "10 A",
  "30 A",
];
const SCHNEIDER_NSX_VIGIPACT_DELAY = [
  "0 ms",
  "60 ms",
  "150 ms",
  "300 ms",
  "500 ms",
  "800 ms",
  "1,2 s",
  "4 s",
];
const SCHNEIDER_NSXM_RCD_SENS = ["30 mA", "100 mA", "300 mA", "500 mA", "1 A"];
const SCHNEIDER_NSXM_RCD_DELAY = ["0 ms", "60 ms", "150 ms", "500 ms", "1 s"];
const SCHNEIDER_MTZ_MICROLOGIC_X_IR_QUICK = [
  0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 0.95, 0.98, 1,
];
const SCHNEIDER_MTZ_FINE_IR_FACTORS = (inA) =>
  stepValues(inA * 0.4, inA, 1).map((value) =>
    Number((value / inA).toFixed(9)),
  );
const SCHNEIDER_MTZ_RCD_SENS = ["0,5 ... 30 A (0,1 A trin)"];
const SCHNEIDER_MTZ_RCD_DELAY = ["0,06 s", "0,15 s", "0,23 s", "0,35 s", "0,80 s"];
const SCHNEIDER_TSD_10IR = {
  adjustable: true,
  summary: "I²t OFF: 0/0,1/0,2/0,3/0,4 s; I²t ON: 0,1/0,2/0,3/0,4 s",
  reference: "10 x Ir",
  options: tsdCurveOptions(
    ["0 s", "0,1 s", "0,2 s", "0,3 s", "0,4 s"],
    ["0,1 s", "0,2 s", "0,3 s", "0,4 s"],
  ),
};
const SCHNEIDER_NSX_567_TSD = { ...SCHNEIDER_TSD_10IR, reference: "" };

const ABB_DIP_L = [
  0.4, 0.42, 0.45, 0.47, 0.5, 0.52, 0.55, 0.57, 0.6, 0.62, 0.65, 0.67,
  0.7, 0.72, 0.75, 0.77, 0.8, 0.82, 0.85, 0.87, 0.9, 0.92, 0.95, 0.97,
  1,
];
// ABB Ekip Dip uses distinct physical DIP tables for LS/I and LSI families.
const ABB_EKIP_DIP_LS_I_L = stepValues(0.4, 1, 0.04);
const ABB_EKIP_DIP_LSI_L_XT2_XT6 = stepValues(0.4, 1, 0.02);
const ABB_DIP_S_XT2_XT6 = [
  1, 1.5, 2, 2.5, 3, 3.5, 4.5, 5.5, 6.5, 7, 7.5, 8, 8.5, 9, 10,
];
const ABB_DIP_S_XT7_EMAX = [
  0.6, 0.8, 1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 7, 8, 9, 10,
];
const ABB_DIP_I_XT2_XT6 = [
  1, 1.5, 2, 2.5, 3, 3.5, 4.5, 5.5, 6.5, 7, 7.5, 8, 8.5, 9, 10,
];
const ABB_DIP_I_XT7_EMAX = [
  1.5, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15,
];
const ABB_EKIP_DIP_G_XT2_XT6 = [0.2, 0.25, 0.45, 0.55, 0.75, 0.8, 1];
const ABB_EKIP_DIP_G_LIG_XT7 = [0.2, 0.3, 0.4, 0.6, 0.8, 0.9, 1];
const ABB_EKIP_DIP_G_LSIG_XT7 = [0.1, 0.2, 0.3, 0.4, 0.6, 0.8, 0.9, 1];
const ABB_TOUCH_L = stepValues(0.4, 1, 0.001);
const ABB_TOUCH_S = stepValues(0.6, 10, 0.1);
const ABB_TOUCH_I_XT2_XT5 = stepValues(1.5, 10, 0.1);
const ABB_TOUCH_I_XT7_EMAX = stepValues(1.5, 15, 0.1);
const ABB_EMAX2_DIP_TR = [3, 12, 24, 36, 48, 72, 108, 144];
const ABB_RC_SENS = ["3 A", "5 A", "7 A", "10 A", "20 A", "30 A"];
const ABB_RC_DELAY = ["0,06 s", "0,1 s", "0,2 s", "0,3 s", "0,4 s", "0,5 s", "0,8 s"];
const ABB_XT_RC_INST_SENS = ["0,03 A", "0,1 A", "0,3 A", "0,5 A", "1 A", "3 A"];
const ABB_XT_RC_SEL_SENS = [
  "0,03 A",
  "0,05 A",
  "0,1 A",
  "0,3 A",
  "0,5 A",
  "1 A",
  "3 A",
  "5 A",
  "10 A",
];
const ABB_XT_RC_B_SENS = ["0,03 A", "0,05 A", "0,1 A", "0,3 A", "0,5 A", "1 A"];
const ABB_XT_RC_INST_DELAY = ["Instantaneous"];
const ABB_XT_RC_SEL_DELAY = [
  "Instantaneous",
  "0,1 s",
  "0,2 s",
  "0,3 s",
  "0,5 s",
  "1 s",
  "2 s",
  "3 s",
];
const ABB_XT_RC_B_DELAY = ["0 s", "0,1 s", "0,2 s", "0,3 s", "0,5 s", "1 s", "2 s", "3 s"];
const ABB_EMAX2_RC_SENS = ["3 ... 30 A"];
const ABB_EMAX2_RC_DELAY = ["0,05 ... 0,8 s"];
const ABB_TM_STEP_NAMES = ["MIN", "MED", "MAX"];
const ABB_TM_L_FACTORS = [0.7, 0.85, 1];
const ABB_TMD_L_STEPS = {
  "XT1|25": [17.5, 21.25, 25],
  "XT1|32": [22.4, 27.2, 32],
  "XT1|40": [28, 34, 40],
  "XT1|50": [35, 42.5, 50],
  "XT1|63": [44.1, 53.55, 63],
  "XT1|80": [56, 68, 80],
  "XT1|100": [70, 85, 100],
  "XT1|125": [87.5, 106.25, 125],
  "XT1|160": [112, 136, 160],
  "XT2|1.6": [1.1, 1.3, 1.6],
  "XT2|2": [1.4, 1.7, 2],
  "XT2|2.5": [1.7, 2.1, 2.5],
  "XT2|3.2": [2.2, 2.7, 3.2],
  "XT2|4": [2.8, 3.4, 4],
  "XT2|5": [3.5, 4.2, 5],
  "XT2|6.3": [4.4, 5.3, 6.3],
  "XT2|8": [5.6, 6.8, 8],
  "XT2|10": [7, 8.5, 10],
  "XT2|12.5": [8.7, 10.6, 12.5],
  "XT2|16": [11, 14, 16],
  "XT2|20": [14, 17, 20],
  "XT2|25": [18, 21, 25],
  "XT2|32": [22, 27, 32],
  "XT3|63": [44.1, 53.55, 63],
  "XT3|80": [56, 68, 80],
  "XT3|100": [70, 85, 100],
  "XT3|125": [87.5, 106.25, 125],
  "XT3|160": [112, 136, 160],
  "XT3|200": [140, 170, 200],
  "XT3|250": [175, 212.5, 250],
  "XT4|16": [11, 14, 16],
  "XT4|20": [14, 17, 20],
  "XT4|25": [18, 21, 25],
  "XT4|32": [22, 27, 32],
};
const ABB_TMA_L_STEPS = {
  "XT2|40": [28, 34, 40],
  "XT2|50": [35, 43, 50],
  "XT2|63": [44, 54, 63],
  "XT2|80": [56, 68, 80],
  "XT2|100": [70, 85, 100],
  "XT2|125": [88, 106, 125],
  "XT2|160": [112, 136, 160],
  "XT4|40": [28, 34, 40],
  "XT4|50": [35, 43, 50],
  "XT4|63": [44, 54, 63],
  "XT4|80": [56, 68, 80],
  "XT4|100": [70, 85, 100],
  "XT4|125": [88, 106, 125],
  "XT4|160": [112, 136, 160],
  "XT4|200": [140, 170, 200],
  "XT4|225": [158, 191, 225],
  "XT4|250": [175, 213, 250],
  "XT5|320": [224, 272, 320],
  "XT5|400": [280, 340, 400],
  "XT5|500": [350, 425, 500],
  "XT5|630": [441, 535.5, 630],
  "XT6|630": [441, 536, 630],
  "XT6|800": [560, 680, 800],
};
const ABB_TMA_I_STEPS = {
  "XT2|40": [300, 350, 400],
  "XT2|50": [300, 400, 500],
  "XT2|63": [300, 465, 630],
  "XT2|80": [400, 600, 800],
  "XT2|100": [500, 750, 1000],
  "XT2|125": [625, 940, 1250],
  "XT2|160": [800, 1200, 1600],
  "XT4|40": [300, 350, 400],
  "XT4|50": [300, 400, 500],
  "XT4|63": [315, 473, 630],
  "XT4|80": [400, 600, 800],
  "XT4|100": [500, 750, 1000],
  "XT4|125": [625, 938, 1250],
  "XT4|160": [800, 1200, 1600],
  "XT4|200": [1000, 1500, 2000],
  "XT4|225": [1125, 1688, 2250],
  "XT4|250": [1250, 1875, 2500],
  "XT5|320": [1600, 2400, 3200],
  "XT5|400": [2000, 3000, 4000],
  "XT5|500": [2500, 3750, 5000],
  "XT5|630": [3150, 4725, 6300],
  "XT6|630": [3150, 4725, 6300],
  "XT6|800": [4000, 6000, 8000],
};
const ABB_TMD_I_FIXED = {
  "XT1|25": 450,
  "XT1|32": 450,
  "XT1|40": 450,
  "XT1|50": 500,
  "XT1|63": 630,
  "XT1|80": 800,
  "XT1|100": 1000,
  "XT1|125": 1250,
  "XT1|160": 1600,
  "XT2|1.6": 16,
  "XT2|2": 20,
  "XT2|2.5": 25,
  "XT2|3.2": 32,
  "XT2|4": 40,
  "XT2|5": 50,
  "XT2|6.3": 63,
  "XT2|8": 80,
  "XT2|10": 100,
  "XT2|12.5": 125,
  "XT2|16": 300,
  "XT2|20": 300,
  "XT2|25": 300,
  "XT2|32": 320,
  "XT3|63": 630,
  "XT3|80": 800,
  "XT3|100": 1000,
  "XT3|125": 1250,
  "XT3|160": 1600,
  "XT3|200": 2000,
  "XT3|250": 2500,
  "XT4|16": 300,
  "XT4|20": 300,
  "XT4|25": 300,
  "XT4|32": 320,
};
const ABB_TSD_FIXED_CURVE = `${TSD_I2T_OFF} (t=k)`;
const ABB_TSD_INVERSE_CURVE = `${TSD_I2T_ON} (t=k/I²)`;
const ABB_TMAX_DIP_TSD_XT2_XT6 = {
  adjustable: true,
  summary: "t=k: 0,05/0,1/0,2/0,4 s; t=k/I²: 0,05/0,1/0,2/0,4 s",
  reference: "10 x In for t=k/I²",
  options: tsdCurveOptions(
    ["0,05 s", "0,1 s", "0,2 s", "0,4 s"],
    ["0,05 s", "0,1 s", "0,2 s", "0,4 s"],
    ABB_TSD_FIXED_CURVE,
    ABB_TSD_INVERSE_CURVE,
  ),
};
const ABB_TMAX_DIP_TSD_LS_I_XT2_XT6 = {
  adjustable: true,
  summary: "t=k: 0,1/0,2 s",
  options: tsdCurveOptions(["0,1 s", "0,2 s"], [], ABB_TSD_FIXED_CURVE),
};
const ABB_TMAX_DIP_TSD_LS_I_XT7 = {
  adjustable: true,
  summary: "t=k: 0,1/0,2 s; t=k/I²: 0,1/0,2 s",
  reference: "10 x In for t=k/I²",
  options: tsdCurveOptions(
    ["0,1 s", "0,2 s"],
    ["0,1 s", "0,2 s"],
    ABB_TSD_FIXED_CURVE,
    ABB_TSD_INVERSE_CURVE,
  ),
};
const ABB_EKIP_DIP_T4_XT2_XT6 = {
  adjustable: true,
  summary: "t=k: 0,1/0,2/0,4/0,8 s",
  options: tsdCurveOptions(
    ["0,1 s", "0,2 s", "0,4 s", "0,8 s"],
    [],
    ABB_TSD_FIXED_CURVE,
  ),
};
const ABB_EKIP_DIP_T4_XT7 = {
  adjustable: true,
  summary: "t=k: 0,1/0,2/0,4/0,8 s; t=k/I²: 0,1/0,2/0,4/0,8 s",
  reference: "3 x In for t=k/I²",
  options: tsdCurveOptions(
    ["0,1 s", "0,2 s", "0,4 s", "0,8 s"],
    ["0,1 s", "0,2 s", "0,4 s", "0,8 s"],
    ABB_TSD_FIXED_CURVE,
    ABB_TSD_INVERSE_CURVE,
  ),
};
const ABB_TMAX_DIP_TSD_XT7 = {
  adjustable: true,
  summary: "t=k: 0,1 ... 0,8 s; t=k/I²: 0,1 ... 0,8 s",
  reference: "10 x In for t=k/I²",
  options: tsdCurveOptions(
    ["0,1 s", "0,2 s", "0,3 s", "0,4 s", "0,5 s", "0,6 s", "0,7 s", "0,8 s"],
    ["0,1 s", "0,2 s", "0,3 s", "0,4 s", "0,5 s", "0,6 s", "0,7 s", "0,8 s"],
    ABB_TSD_FIXED_CURVE,
    ABB_TSD_INVERSE_CURVE,
  ),
};
const ABB_TMAX_TOUCH_TSD_XT2_XT4 = {
  adjustable: true,
  summary: "t=k/t=k/I²: 0,05 ... 0,4 s i 0,01 s trin",
  reference: "10 x In for t=k/I²",
  options: tsdCurveOptions(
    secondsOptions(0.05, 0.4, 0.01),
    secondsOptions(0.05, 0.4, 0.01),
    ABB_TSD_FIXED_CURVE,
    ABB_TSD_INVERSE_CURVE,
  ),
};
const ABB_TMAX_TOUCH_TSD_XT5 = {
  adjustable: true,
  summary: "t=k/t=k/I²: 0,05 ... 0,5 s i 0,01 s trin",
  reference: "10 x In for t=k/I²",
  options: tsdCurveOptions(
    secondsOptions(0.05, 0.5, 0.01),
    secondsOptions(0.05, 0.5, 0.01),
    ABB_TSD_FIXED_CURVE,
    ABB_TSD_INVERSE_CURVE,
  ),
};
const ABB_TMAX_TOUCH_TSD_XT7 = {
  adjustable: true,
  summary: "t=k/t=k/I²: 0,05 ... 0,8 s i 0,01 s trin",
  reference: "10 x In for t=k/I²",
  options: tsdCurveOptions(
    secondsOptions(0.05, 0.8, 0.01),
    secondsOptions(0.05, 0.8, 0.01),
    ABB_TSD_FIXED_CURVE,
    ABB_TSD_INVERSE_CURVE,
  ),
};
const ABB_EMAX2_DIP_TSD = {
  adjustable: true,
  summary: "t=k/t=k/I²: 0,1/0,2/0,4/0,8 s",
  reference: "10 x In for t=k/I²",
  options: tsdCurveOptions(
    ["0,1 s", "0,2 s", "0,4 s", "0,8 s"],
    ["0,1 s", "0,2 s", "0,4 s", "0,8 s"],
    ABB_TSD_FIXED_CURVE,
    ABB_TSD_INVERSE_CURVE,
  ),
};
const ABB_EMAX2_TOUCH_TSD = {
  adjustable: true,
  summary: "t=k/t=k/I²: 0,05 ... 0,8 s i 0,01 s trin",
  reference: "10 x In for t=k/I²",
  options: tsdCurveOptions(
    secondsOptions(0.05, 0.8, 0.01),
    secondsOptions(0.05, 0.8, 0.01),
    ABB_TSD_FIXED_CURVE,
    ABB_TSD_INVERSE_CURVE,
  ),
};

const SIEMENS_3VA2_ETU3_IR = {
  25: ratios(25, [10, 12, 14, 16, 18, 20, 22, 23, 24, 25]),
  40: ratios(40, [16, 20, 24, 28, 30, 32, 34, 36, 38, 40]),
  63: ratios(63, [25, 30, 35, 40, 45, 50, 54, 57, 60, 63]),
  100: ratios(100, [40, 50, 63, 70, 75, 80, 85, 90, 95, 100]),
  160: ratios(160, [63, 80, 95, 110, 125, 140, 145, 150, 155, 160]),
  250: ratios(250, [100, 125, 150, 175, 200, 210, 220, 230, 240, 250]),
  400: ratios(400, [160, 200, 240, 280, 300, 320, 340, 360, 380, 400]),
  630: ratios(630, [250, 315, 400, 450, 500, 525, 550, 575, 600, 630]),
  800: ratios(800, [320, 400, 500, 550, 600, 630, 680, 720, 760, 800]),
  1000: ratios(1000, [400, 500, 630, 700, 750, 800, 850, 900, 950, 1000]),
};
const SIEMENS_3VA2_ETU3_TR_DEFAULT = [0.5, 0.75, 1, 2, 3, 5, 8, 10, 14, 17];
const SIEMENS_3VA2_ETU3_DEFAULT_KEYS = [
  "3VA20 100|25",
  "3VA20 100|40",
  "3VA20 100|63",
  "3VA20 100|100",
  "3VA21 160|25",
  "3VA21 160|40",
  "3VA21 160|63",
  "3VA21 160|100",
  "3VA21 160|160",
  "3VA22 250|160",
  "3VA23 400|250",
  "3VA23 400|400",
  "3VA24 630|400",
  "3VA25 1000|630",
  "3VA25 1000|800",
  "3VA25 1000|1000",
];
const SIEMENS_3VA_NOT_DOCUMENTED_KEYS = [
  "3VA20 100|80",
  "3VA21 160|80",
  "3VA21 160|125",
  "3VA22 250|200",
  "3VA23 400|320",
  "3VA24 630|500",
  "3VA26 1250|1250",
];
const SIEMENS_3VA2_ETU320_II_DEFAULT_KEYS = [
  "3VA20 100|25",
  "3VA20 100|40",
  "3VA20 100|63",
  "3VA20 100|100",
  "3VA21 160|25",
  "3VA21 160|40",
  "3VA21 160|63",
  "3VA21 160|100",
  "3VA22 250|160",
  "3VA23 400|250",
  "3VA24 630|400",
  "3VA25 1000|630",
];
const SIEMENS_3VA27_ETU3_IR = [0.4, 0.5, 0.6, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95, 1];
const SIEMENS_3VA27_ETU3_TR = [0.75, 1, 2, 5, 8, 10, 14, 17, 21, 25];
const SIEMENS_3VA27_ETU3_ISD = [1, 1.5, 2, 2.5, 3, 4, 6, 8, 10];
const SIEMENS_3VA27_ETU3_II = [1.5, 2, 3, 4, 6, 8, 10, 12, 15];
const SIEMENS_3VA_ETU3_IR = {
  ...SIEMENS_3VA2_ETU3_IR,
  default: [NOT_DOCUMENTED],
  ...keyed(SIEMENS_3VA_NOT_DOCUMENTED_KEYS, [NOT_DOCUMENTED]),
  "3VA27 1600": SIEMENS_3VA27_ETU3_IR,
};
const SIEMENS_3VA_ETU3_TR = {
  default: [NOT_DOCUMENTED],
  ...keyed(SIEMENS_3VA2_ETU3_DEFAULT_KEYS, SIEMENS_3VA2_ETU3_TR_DEFAULT),
  "3VA22 250|250": [0.5, 0.75, 1, 2, 3, 5, 8, 10, 14, 15],
  "3VA24 630|630": [0.5, 0.75, 1, 2, 3, 5, 8, 10, 11, 12],
  ...keyed(SIEMENS_3VA_NOT_DOCUMENTED_KEYS, [NOT_DOCUMENTED]),
  "3VA27 1600": SIEMENS_3VA27_ETU3_TR,
};
const SIEMENS_3VA_ETU320_II = {
  default: [NOT_DOCUMENTED],
  ...keyed(SIEMENS_3VA2_ETU320_II_DEFAULT_KEYS, [
    1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12,
  ]),
  "3VA21 160|160": [1.5, 2, 2.5, 3, 4, 5, 6, 8, 9, 10],
  "3VA22 250|250": [1.5, 2, 2.5, 3, 4, 5, 6, 8, 9, 10],
  "3VA23 400|400": [1.5, 2, 2.5, 3, 4, 5, 6, 8, 9, 10],
  "3VA24 630|630": [1.5, 2, 2.5, 3, 4, 5, 6, 7, 8, 9],
  "3VA25 1000|800": [1.5, 2, 2.5, 3, 4, 5, 6, 8, 9, 10],
  "3VA25 1000|1000": [1.5, 2, 2.5, 3, 4, 5, 6, 8, 9, 10],
  ...keyed(SIEMENS_3VA_NOT_DOCUMENTED_KEYS, [NOT_DOCUMENTED]),
  "3VA27 1600": SIEMENS_3VA27_ETU3_II,
};
const SIEMENS_3VA_ETU350_ISD = {
  default: [NOT_DOCUMENTED],
  ...keyed(SIEMENS_3VA2_ETU3_DEFAULT_KEYS, [
    1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 8, 10,
  ]),
  "3VA22 250|250": [1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 8, 10],
  "3VA24 630|630": [1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 8, 9],
  ...keyed(SIEMENS_3VA_NOT_DOCUMENTED_KEYS, [NOT_DOCUMENTED]),
  "3VA27 1600": SIEMENS_3VA27_ETU3_ISD,
};
const SIEMENS_3VA_ETU350_II_FIXED = {
  "3VA20 100|25": "300A",
  "3VA20 100|40": "480A",
  "3VA20 100|63": "756A",
  "3VA20 100|100": "1200A",
  "3VA21 160|25": "300A",
  "3VA21 160|40": "480A",
  "3VA21 160|63": "756A",
  "3VA21 160|100": "1200A",
  "3VA21 160|160": "1600A",
  "3VA22 250|160": "1920A",
  "3VA22 250|250": "2500A",
  "3VA23 400|250": "3000A",
  "3VA23 400|400": "4000A",
  "3VA24 630|400": "4800A",
  "3VA24 630|630": "5670A",
  "3VA25 1000|630": "7560A",
  "3VA25 1000|800": "8000A",
  "3VA25 1000|1000": "10000A",
};
const SIEMENS_3VA_ETU350_II = {
  ...keyed(SIEMENS_3VA_NOT_DOCUMENTED_KEYS, [NOT_DOCUMENTED]),
  "3VA27 1600": SIEMENS_3VA27_ETU3_II,
};
const SIEMENS_3VA_ETU850_RATINGS_BY_FRAME = {
  "3VA20 100": [25, 40, 63, 100],
  "3VA21 160": [25, 40, 63, 100, 160],
  "3VA22 250": [160, 250],
  "3VA23 400": [250, 400],
  "3VA24 630": [400, 500, 630],
  "3VA25 1000": [630, 800, 1000],
};
const SIEMENS_3VA_ETU850_ROWS = [
  {
    frame: "3VA20 100",
    inA: 25,
    ir: [10, 25],
    trMax: 25,
    isd: [15, 250],
    ii: [38, 300],
  },
  {
    frame: "3VA20 100",
    inA: 40,
    ir: [16, 40],
    trMax: 25,
    isd: [24, 400],
    ii: [60, 480],
  },
  {
    frame: "3VA20 100",
    inA: 63,
    ir: [25, 63],
    trMax: 25,
    isd: [38, 630],
    ii: [95, 756],
  },
  {
    frame: "3VA20 100",
    inA: 100,
    ir: [40, 100],
    trMax: 25,
    isd: [60, 1000],
    ii: [150, 1200],
  },
  {
    frame: "3VA21 160",
    inA: 25,
    ir: [10, 25],
    trMax: 25,
    isd: [15, 250],
    ii: [38, 300],
  },
  {
    frame: "3VA21 160",
    inA: 40,
    ir: [16, 40],
    trMax: 25,
    isd: [24, 400],
    ii: [60, 480],
  },
  {
    frame: "3VA21 160",
    inA: 63,
    ir: [25, 63],
    trMax: 25,
    isd: [38, 630],
    ii: [95, 756],
  },
  {
    frame: "3VA21 160",
    inA: 100,
    ir: [40, 100],
    trMax: 25,
    isd: [60, 1000],
    ii: [150, 1200],
  },
  {
    frame: "3VA21 160",
    inA: 160,
    ir: [63, 160],
    trMax: 20,
    isd: [96, 1600],
    ii: [240, 1600],
  },
  {
    frame: "3VA22 250",
    inA: 160,
    ir: [63, 160],
    trMax: 25,
    isd: [96, 1600],
    ii: [240, 1920],
  },
  {
    frame: "3VA22 250",
    inA: 250,
    ir: [100, 250],
    trMax: 15,
    isd: [150, 2500],
    ii: [375, 2500],
  },
  {
    frame: "3VA23 400",
    inA: 250,
    ir: [100, 250],
    trMax: 25,
    isd: [150, 2500],
    ii: [375, 3000],
  },
  {
    frame: "3VA23 400",
    inA: 400,
    ir: [160, 400],
    trMax: 17,
    isd: [240, 4000],
    ii: [600, 4000],
  },
  {
    frame: "3VA24 630",
    inA: 400,
    ir: [160, 400],
    trMax: 25,
    isd: [240, 4000],
    ii: [600, 6000],
  },
  {
    frame: "3VA24 630",
    inA: 500,
    ir: [200, 500],
    trMax: 20,
    isd: [300, 5000],
    ii: [750, 7000],
  },
  {
    frame: "3VA24 630",
    inA: 630,
    ir: [250, 630],
    trMax: 12,
    isd: [378, 5670],
    ii: [945, 5670],
  },
  {
    frame: "3VA25 1000",
    inA: 630,
    ir: [250, 630],
    trMax: 25,
    isd: [378, 6300],
    ii: [945, 7560],
  },
  {
    frame: "3VA25 1000",
    inA: 800,
    ir: [320, 800],
    trMax: 25,
    isd: [480, 8000],
    ii: [1200, 8000],
  },
  {
    frame: "3VA25 1000",
    inA: 1000,
    ir: [400, 1000],
    trMax: 25,
    isd: [600, 10000],
    ii: [1500, 12000],
  },
];
const SIEMENS_3VA_ETU850_IR = settingsByRow(
  SIEMENS_3VA_ETU850_ROWS,
  (row) => ampRatios(row.inA, row.ir[0], row.ir[1]),
);
const SIEMENS_3VA_ETU850_TR = settingsByRow(
  SIEMENS_3VA_ETU850_ROWS,
  (row) => stepValues(0.5, row.trMax, 0.1),
);
const SIEMENS_3VA_ETU850_ISD = settingsByRow(
  SIEMENS_3VA_ETU850_ROWS,
  (row) => ampRatios(row.inA, row.isd[0], row.isd[1]),
);
const SIEMENS_3VA_ETU850_II = settingsByRow(
  SIEMENS_3VA_ETU850_ROWS,
  (row) => ampRatiosStep(row.inA, row.ii[0], row.ii[1], 1),
);
const SIEMENS_3VA_ETU6_IR = stepValues(0.4, 1, 0.001);
const SIEMENS_3VA_ETU6_TR = stepValues(0.75, 36, 0.25);
const SIEMENS_3VA_ETU6_ISD = stepValues(0.6, 10, 0.1);
const SIEMENS_3VA_ETU6_II = stepValues(1.5, 15, 0.1);
const SIEMENS_TSD_I2T_CURVE = "I²t";
const SIEMENS_TSD_FIXED_CURVE = `${TSD_I2T_OFF} (t=const.)`;
const SIEMENS_TSD_INVERSE_CURVE = TSD_I2T_ON;
const SIEMENS_3VA_ETU350_TSD = {
  adjustable: true,
  summary: "I²t: 0/0,08/0,15/0,22/0,3/0,4 s",
  reference: "8 x Ir",
  options: ["0 s", "0,08 s", "0,15 s", "0,22 s", "0,3 s", "0,4 s"].map((time) =>
    tsdOption(time, SIEMENS_TSD_I2T_CURVE),
  ),
};
const SIEMENS_3VA27_ETU3_TSD = {
  adjustable: true,
  summary: "t=const.: 0,08/0,15/0,22/0,3/0,4 s; I²t: 0,1/0,2/0,3/0,4/0,5 s",
  reference: "10 x In for I²t",
  options: tsdCurveOptions(
    ["0,08 s", "0,15 s", "0,22 s", "0,3 s", "0,4 s"],
    ["0,1 s", "0,2 s", "0,3 s", "0,4 s", "0,5 s"],
    SIEMENS_TSD_FIXED_CURVE,
    SIEMENS_TSD_INVERSE_CURVE,
  ),
};
const SIEMENS_3VA_ETU850_TSD = {
  adjustable: true,
  summary: "I²t OFF/ON: 0,05 ... 0,5 s i 0,01 s trin",
  reference: "8 x Ir",
  options: tsdCurveOptions(
    secondsOptions(0.05, 0.5, 0.01),
    secondsOptions(0.05, 0.5, 0.01),
    SIEMENS_TSD_FIXED_CURVE,
    SIEMENS_TSD_INVERSE_CURVE,
  ),
};
const SIEMENS_3VA_ETU6_TSD = {
  adjustable: true,
  summary: "t=const.: 0,05 ... 0,4 s; I²t: 0,05 ... 0,5 s i 0,01 s trin",
  reference: "10 x In for I²t",
  options: tsdCurveOptions(
    secondsOptions(0.05, 0.4, 0.01),
    secondsOptions(0.05, 0.5, 0.01),
    SIEMENS_TSD_FIXED_CURVE,
    SIEMENS_TSD_INVERSE_CURVE,
  ),
};

const SIEMENS_3WL_ETU15_IR = [0.5, 0.6, 0.7, 0.8, 0.9, 1];
const SIEMENS_3WL_ETU25_IR = [0.4, 0.45, 0.5, 0.55, 0.6, 0.65, 0.7, 0.8, 0.9, 1];
const SIEMENS_3WL_ETU25_ISD = [1.25, 1.5, 2, 2.5, 3, 4, 6, 8, 10, 12];
const SIEMENS_3WL_ETU45_TR = [2, 3.5, 5.5, 8, 10, 14, 17, 21, 25, 30];
const SIEMENS_3WL_ETU45_II = [1.5, 2.2, 3, 4, 6, 8, 10, 12];
const SIEMENS_3VA_RCD820_SENS = ["0,03 ... 30 A (10 trin)"];
const SIEMENS_3VA_RCD820_TYPES = ["A (0,03-10 A)", "AC (30 A)"];
const SIEMENS_3VA_RCD820_DELAY = ["0 ... 10000 ms (10 trin)"];
const SIEMENS_3WA_ETU300_IR = [
  0.4, 0.5, 0.6, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95, 1,
];
const SIEMENS_3WA_ETU300_TR = [0.75, 1, 2, 5, 8, 10, 14, 17, 21, 25];
const SIEMENS_3WA_ETU300_ISD = [1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
const SIEMENS_3WA_ETU300_II = [1.5, 2, 3, 4, 5, 6, 8, 10, 12, 15];
const SIEMENS_3WA_ETU600_IR = [0.5, 0.6, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95, 1];
const SIEMENS_3WA_ETU600_TR = [1, 2, 5, 8, 10, 14, 17, 21, 25];
const SIEMENS_3WA_ETU600_ISD = [1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
const SIEMENS_3WA_ETU600_II = [1.5, 2, 3, 4, 6, 8, 10, 12, 15];
const SIEMENS_3WA_ETU300_TSD = {
  adjustable: true,
  summary: "I0t/I²t: 0,08/0,15/0,22/0,3/0,4 s",
  reference: "8 x Ir",
  options: tsdCurveOptions(
    ["0,08 s", "0,15 s", "0,22 s", "0,3 s", "0,4 s"],
    ["0,08 s", "0,15 s", "0,22 s", "0,3 s", "0,4 s"],
    "I²t OFF (I0t)",
    SIEMENS_TSD_INVERSE_CURVE,
  ),
};
const SIEMENS_3WA_ETU600_TSD = {
  adjustable: true,
  summary: "I²t OFF: 0,08/0,15/0,22/0,3/0,4 s; I²t ON: 0,1/0,2/0,3/0,4 s",
  reference: "I²t-reference 6-12 x Ir; faktisk valg ikke modelleret",
  options: tsdCurveOptions(
    ["0,08 s", "0,15 s", "0,22 s", "0,3 s", "0,4 s"],
    ["0,1 s", "0,2 s", "0,3 s", "0,4 s"],
    "I²t OFF (I0t)",
    SIEMENS_TSD_INVERSE_CURVE,
  ),
};
const SIEMENS_3WL_ETU25_TSD = {
  adjustable: true,
  summary: "0/20(M)/100/200/300/400 ms",
  reference: "direkte tsd-indstilling",
  options: ["0 ms", "20 ms (M)", "100 ms", "200 ms", "300 ms", "400 ms"].map((time) =>
    tsdOption(time, time.includes("(M)") ? "motorfunktion, ikke selektiv tidsforsinkelse" : "fast delay"),
  ),
};
const SIEMENS_3WL_ETU45_TSD = {
  adjustable: true,
  summary: "fast delay: 20(M)/100/200/300/400 ms; I²t: 100/200/300/400 ms",
  reference: "direkte tsd-indstilling",
  options: tsdCurveOptions(
    ["20 ms (M)", "100 ms", "200 ms", "300 ms", "400 ms"],
    ["100 ms", "200 ms", "300 ms", "400 ms"],
    "fast delay",
    SIEMENS_TSD_INVERSE_CURVE,
  ).map((option) => option.label.startsWith("20 ms (M)")
    ? tsdOption("20 ms (M)", "motorfunktion, ikke selektiv tidsforsinkelse") : option),
};
const SIEMENS_3WL_ETU76_TSD = {
  adjustable: true,
  summary: "fast delay: M og 80 ... 4000 ms; I²t: 100 ... 400 ms",
  reference: "direkte tsd-indstilling",
  options: tsdCurveOptions(
    siemens3wlEtu76FixedTsdTimes(),
    stepValues(100, 400, 5).map(msText),
    "fast delay",
    SIEMENS_TSD_INVERSE_CURVE,
  ).map((option) => option.label.startsWith("20 ms (M)")
    ? tsdOption("20 ms (M)", "motorfunktion, ikke selektiv tidsforsinkelse") : option),
};
const SIEMENS_3WA_RATINGS_BY_FRAME = {
  "3WA11 Size 1": [250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000, 2500],
  "3WA12 Size 2": [
    250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000, 2500, 3200, 4000,
  ],
  "3WA13 Size 3": [800, 1000, 1250, 1600, 2000, 2500, 3200, 4000, 5000, 6300],
};

const DATA = [
  {
    brand: "Schneider Electric",
    series: "ComPacT NSX",
    image: "assets/schneider-nsx.svg",
    status: "Lukket",
    statusClass: "ok",
    frames: [
      {
        frame: "NSX100",
        classes: [
          ["B", 25],
          ["F", 36],
          ["N", 50],
          ["H", 70],
          ["S", 100],
          ["L", 150],
          ["R", 200],
        ],
        poles: ["3P", "4P"],
        ratings: [16, 25, 32, 40, 50, 63, 80, 100],
      },
      {
        frame: "NSX160",
        classes: [
          ["B", 25],
          ["F", 36],
          ["N", 50],
          ["H", 70],
          ["S", 100],
          ["L", 150],
        ],
        poles: ["3P", "4P"],
        ratings: [32, 40, 50, 63, 80, 100, 125, 160],
      },
      {
        frame: "NSX250",
        classes: [
          ["B", 25],
          ["F", 36],
          ["N", 50],
          ["H", 70],
          ["S", 100],
          ["L", 150],
          ["R", 200],
        ],
        poles: ["3P", "4P"],
        ratings: [100, 160, 200, 250],
      },
      {
        frame: "NSX400",
        classes: [
          ["F", 36],
          ["N", 50],
          ["H", 70],
          ["S", 100],
          ["L", 150],
          ["R", 200],
        ],
        poles: ["3P", "4P"],
        ratings: [160, 250, 400],
      },
      {
        frame: "NSX630",
        classes: [
          ["F", 36],
          ["N", 50],
          ["H", 70],
          ["S", 100],
          ["L", 150],
          ["R", 200],
        ],
        poles: ["3P", "4P"],
        ratings: [250, 400, 630],
      },
    ],
    relays: [
      {
        name: "TM-D",
        frames: ["NSX100", "NSX160", "NSX250"],
        ratingsByFrame: {
          NSX100: [16, 25, 32, 40, 50, 63, 80, 100],
          NSX160: [32, 40, 50, 63, 80, 100, 125, 160],
          NSX250: [63, 80, 100, 125, 160, 200, 250],
        },
        ir: SCHNEIDER_NSX_TMD_IR,
        irAmpDisplay: true,
        trFixed: "15s ved 6 × Ir (ikke indstillelig)",
        ii: { 200: [5, 6, 7, 8, 9, 10], 250: [5, 6, 7, 8, 9, 10] },
        imByRating: {
          16: "190A",
          25: "300A",
          32: "400A",
          40: "500A",
          50: "500A",
          63: "500A",
          80: "640A",
          100: "800A",
          125: "1250A",
          160: "1250A",
        },
        sourceNote:
          "Schneider Electric ComPacT NSX User Guide DOCA0187EN-03, TM-D thermal-magnetic trip unit tables for 3P/4P circuit breakers up to 63 A and from 80 A to 250 A: Ir, fixed tr and Ii/Im values verified.",
      },
      {
        name: "MicroLogic 2.2",
        frames: ["NSX100", "NSX160", "NSX250"],
        ratingsByFrame: {
          NSX100: [40, 100],
          NSX160: [40, 100, 160],
          NSX250: [40, 100, 160, 250],
        },
        io: SCHNEIDER_NSX_MICROLOGIC_2_IO,
        ir: SCHNEIDER_NSX_MICROLOGIC_IR,
        trFixed: "16 s (fast, ved 6 × Ir)",
        isd: [1.5, 2, 3, 4, 5, 6, 7, 8, 10],
        iiByRating: { 40: "600A", 100: "1500A", 160: "2400A", 250: "3000A" },
        sourceNote:
          "Schneider Electric ComPacT NSX User Guide DOCA0187EN-04 and NNZ4765207 p. 9, MicroLogic 2.2: frame/rating-specific Io positions, Ir factors 0.90-1.00, fixed 16 s long-time point, Isd 1.5-10 x Ir including 7 x Ir, 20/80 ms short-time behavior and fixed Ii values verified.",
      },
      {
        name: "MicroLogic Vigi 4.2",
        excludedClasses: ["R", "HB1", "HB2", "K"],
        frames: ["NSX100", "NSX160", "NSX250"],
        ratingsByFrame: {
          NSX100: [40, 100],
          NSX160: [40, 100, 160],
          NSX250: [40, 100, 160, 250],
        },
        io: { ...SCHNEIDER_NSX_MICROLOGIC_IO, 40: ratios(40, [18, 20, 23, 25, 28, 32, 36, 40]), 100: ratios(100, [40, 45, 50, 55, 63, 70, 80, 90, 100]), 160: ratios(160, [63, 70, 80, 90, 100, 110, 125, 150, 160]) },
        ir: SCHNEIDER_NSX_MICROLOGIC_IR,
        trFixed: "16s ved 6 x Ir (ikke indstillelig)",
        isd: [1.5, 2, 3, 4, 5, 6, 7, 8, 10],
        iiByRating: { 40: "600A", 100: "1500A", 160: "2400A", 250: "3000A" },
        residualCurrent: {
          kind: "integrated",
          device: "MicroLogic Vigi 4.2",
          instantAt30mA: true,
          sensitivities: SCHNEIDER_NSX_VIGI_SENS,
          types: ["A"],
          delays: SCHNEIDER_NSX_VIGI_DELAY,
          sourceNote:
            "Schneider Electric ComPacT NSX User Guide DOCA0187EN-03, MicroLogic 4 earth-leakage settings: I\\u0394n pickup values by rating and time-delay values verified.",
        },
        sourceNote:
          "Schneider Electric LVPED217032EN p. 53 and DOCA0187EN-04: MicroLogic Vigi 4.2 Io/Ir, fixed tr, Isd and Ii. NNZ4766907-01 p. 10 documents neutral settings.",
      },
      {
        name: "MicroLogic 5.2 E",
        frames: ["NSX100", "NSX160", "NSX250"],
        ratingsByFrame: {
          NSX100: [40, 100],
          NSX160: [40, 100, 160],
          NSX250: [40, 100, 160, 250],
        },
        io: SCHNEIDER_NSX_MICROLOGIC_567_IR_DIAL,
        ir: [1],
        irDialPreset: true,
        irFine: SCHNEIDER_NSX_MICROLOGIC_567_FINE_IR,
        tr: [0.5, 1, 2, 4, 8, 16],
        isd: SCHNEIDER_NSX_567_ISD,
        isdDial: SCHNEIDER_NSX_567_ISD_DIAL,
        tsd: SCHNEIDER_NSX_567_TSD,
        ii: SCHNEIDER_NSX_567_II,
        sourceNote:
          "Schneider Electric ComPacT NSX MicroLogic 5/6/7 Electronic Trip Units User Guide DOCA0141EN-03, Long-Time, Short-Time and Instantaneous protection setting tables: Io/Ir, tr, Isd and Ii values verified.",
      },
      {
        name: "MicroLogic 6.2 E",
        frames: ["NSX100", "NSX160", "NSX250"],
        ratingsByFrame: {
          NSX100: [40, 100],
          NSX160: [40, 100, 160],
          NSX250: [40, 100, 160, 250],
        },
        io: SCHNEIDER_NSX_MICROLOGIC_567_IR_DIAL,
        ir: [1],
        irDialPreset: true,
        irFine: SCHNEIDER_NSX_MICROLOGIC_567_FINE_IR,
        tr: [0.5, 1, 2, 4, 8, 16],
        isd: SCHNEIDER_NSX_567_ISD,
        tsd: SCHNEIDER_NSX_567_TSD,
        ii: SCHNEIDER_NSX_567_II,
        sourceNote:
          "Schneider Electric ComPacT NSX MicroLogic 5/6/7 Electronic Trip Units User Guide DOCA0141EN-03, Long-Time, Short-Time and Instantaneous protection setting tables: Io/Ir, tr, Isd and Ii values verified.",
      },
      {
        name: "MicroLogic Vigi 7.2 E-AL",
        excludedClasses: ["R", "HB1", "HB2", "K"],
        frames: ["NSX100", "NSX160", "NSX250"],
        ratingsByFrame: {
          NSX100: [40, 100],
          NSX160: [40, 100, 160],
          NSX250: [40, 100, 160, 250],
        },
        polesByRating: { 40: ["4P"] },
        io: SCHNEIDER_NSX_MICROLOGIC_567_IR_DIAL,
        ir: [1],
        irDialPreset: true,
        irFine: SCHNEIDER_NSX_MICROLOGIC_567_FINE_IR,
        tr: [0.5, 1, 2, 4, 8, 16],
        isd: SCHNEIDER_NSX_567_ISD,
        tsd: SCHNEIDER_NSX_567_TSD,
        ii: SCHNEIDER_NSX_567_II,
        residualCurrent: {
          kind: "integrated",
          device: "MicroLogic Vigi 7.2 E-AL",
          alarmOnly: true,
          instantAt30mA: true,
          sensitivities: SCHNEIDER_NSX_VIGI_SENS,
          types: ["A"],
          delays: SCHNEIDER_NSX_VIGI_DELAY,
          sourceNote:
            "Schneider Electric ComPacT NSX MicroLogic 5/6/7 User Guide DOCA0188EN-03, MicroLogic 7 earth-leakage settings: I\\u0394n pickup values by rating and time-delay values verified.",
        },
        sourceNote:
          "Schneider Electric ComPacT NSX MicroLogic 5/6/7 Electronic Trip Units User Guide DOCA0141EN-03/DOCA0188EN-03, distribution MicroLogic Vigi 7.2 E-AL and protection setting tables: Io/Ir, tr, Isd and Ii verified.",
      },
      {
        name: "MicroLogic 2.3",
        frames: ["NSX400", "NSX630"],
        ratingsByFrame: { NSX400: [250, 400], NSX630: [250, 400, 630] },
        io: SCHNEIDER_NSX_MICROLOGIC_2_IO,
        ir: SCHNEIDER_NSX_MICROLOGIC_IR,
        trFixed: "16 s (fast, ved 6 × Ir)",
        isd: [1.5, 2, 3, 4, 5, 6, 7, 8, 10],
        iiByRating: { 250: "3000A", 400: "4800A", 630: "6900A" },
        sourceNote:
          "Schneider Electric DOCA0187EN-04 and MicroLogic 2 dial tables: Io, Ir, fixed tr and Isd. At 630 A, product data Ii 6900 A conflicts with the manual's 6930 A. Product references C4032D250/C4032D400 apply to NSX400 and NSX630; C6332D630 applies to NSX630.",
      },
      {
        name: "MicroLogic Vigi 4.3",
        excludedClasses: ["R", "HB1", "HB2", "K"],
        frames: ["NSX400", "NSX630"],
        ratingsByFrame: { NSX400: [400], NSX630: [400, 570] },
        io: { ...SCHNEIDER_NSX_MICROLOGIC_IO, 570: ratios(570, [250, 280, 320, 350, 400, 450, 500, 570]) },
        ir: SCHNEIDER_NSX_MICROLOGIC_IR,
        trFixed: "16s ved 6 x Ir (ikke indstillelig)",
        isd: [1.5, 2, 3, 4, 5, 6, 7, 8, 10],
        iiByRating: { 400: "4800A", 570: "6900A" },
        residualCurrent: {
          kind: "integrated",
          device: "MicroLogic Vigi 4.3",
          instantAt30mA: true,
          sensitivities: SCHNEIDER_NSX_VIGI_SENS,
          types: ["A"],
          delays: SCHNEIDER_NSX_VIGI_DELAY,
          sourceNote:
            "Schneider Electric ComPacT NSX User Guide DOCA0187EN-03, MicroLogic 4 earth-leakage settings: I\\u0394n pickup values by rating and time-delay values verified.",
        },
        sourceNote:
          "Schneider Electric LVPED217032EN p. 53 and instruction NNZ4767007-01 p. 9: MicroLogic 4.3 has a 570 A setting limit on NSX630 and fixed Ii 6900 A.",
      },
      {
        name: "MicroLogic 5.3 E",
        frames: ["NSX400", "NSX630"],
        ratingsByFrame: { NSX400: [400], NSX630: [400, 630] },
        io: SCHNEIDER_NSX_MICROLOGIC_567_IR_DIAL,
        ir: [1],
        irDialPreset: true,
        irFine: SCHNEIDER_NSX_MICROLOGIC_567_FINE_IR,
        tr: [0.5, 1, 2, 4, 8, 16],
        isd: SCHNEIDER_NSX_567_ISD,
        isdDial: SCHNEIDER_NSX_567_ISD_DIAL,
        tsd: SCHNEIDER_NSX_567_TSD,
        ii: SCHNEIDER_NSX_567_II,
        sourceNote:
          "Schneider Electric ComPacT NSX MicroLogic 5/6/7 User Guide DOCA0188EN-03: MicroLogic 5/6/7 Ir uses dial presets plus 1 A keypad fine-tuning. For 400 A the documented minimum is 100 A; for 630 A it is 225 A.",
      },
      {
        name: "MicroLogic Vigi 7.3 E",
        excludedClasses: ["R", "HB1", "HB2", "K"],
        frames: ["NSX400", "NSX630"],
        ratingsByFrame: { NSX400: [400], NSX630: [400, 570] },
        io: { ...SCHNEIDER_NSX_MICROLOGIC_567_IR_DIAL, 570: ratios(570, [250, 280, 320, 350, 400, 450, 500, 570]) },
        ir: [1],
        irDialPreset: true,
        irFine: { ...SCHNEIDER_NSX_MICROLOGIC_567_FINE_IR, 570: { min: 225, step: 1 } },
        tr: [0.5, 1, 2, 4, 8, 16],
        isd: SCHNEIDER_NSX_567_ISD,
        tsd: SCHNEIDER_NSX_567_TSD,
        ii: { ...SCHNEIDER_NSX_567_II, 570: ["Uafklaret: Schneider angiver både 11 og 12 × In som øvre Ii-grænse"] },
        residualCurrent: {
          kind: "integrated",
          device: "MicroLogic Vigi 7.3 E",
          instantAt30mA: true,
          sensitivities: SCHNEIDER_NSX_VIGI_SENS,
          types: ["A"],
          delays: SCHNEIDER_NSX_VIGI_DELAY,
          sourceNote:
            "Schneider Electric ComPacT NSX MicroLogic 5/6/7 User Guide DOCA0188EN-03, MicroLogic 7 earth-leakage settings: I\\u0394n pickup values by rating and time-delay values verified.",
        },
        sourceNote:
          "Schneider Electric LVPED221001EN B-24 gives Ii up to 12 x In for 570 A, while product C6337E570 gives 11 x In. Applicability and Ir fine adjustment minimum remain unresolved.",
      },
      {
        name: "MicroLogic 6.3 E",
        frames: ["NSX400", "NSX630"],
        ratingsByFrame: { NSX400: [400], NSX630: [400, 630] },
        io: SCHNEIDER_NSX_MICROLOGIC_567_IR_DIAL,
        ir: [1],
        irDialPreset: true,
        irFine: SCHNEIDER_NSX_MICROLOGIC_567_FINE_IR,
        tr: [0.5, 1, 2, 4, 8, 16],
        isd: SCHNEIDER_NSX_567_ISD,
        tsd: SCHNEIDER_NSX_567_TSD,
        ii: SCHNEIDER_NSX_567_II,
        sourceNote:
          "Schneider Electric ComPacT NSX MicroLogic 5/6/7 Electronic Trip Units User Guide DOCA0141EN-03, Long-Time, Short-Time and Instantaneous protection setting tables: Io/Ir, tr, Isd and Ii values verified.",
      },
    ],
    rcdModules: [
      {
        kind: "module",
        device: "VigiPacT Add-on (standardskala, ikke RSA)",
        frames: ["NSX100", "NSX160", "NSX250", "NSX400", "NSX630"],
        relayNames: [
          "TM-D",
          "MicroLogic 2.2",
          "MicroLogic 5.2 E",
          "MicroLogic 6.2 E",
          "MicroLogic 2.3",
          "MicroLogic 5.3 E",
          "MicroLogic 6.3 E",
        ],
        excludedClasses: ["R", "HB1", "HB2", "K"],
        sensitivities: SCHNEIDER_NSX_VIGIPACT_SENS,
        types: ["A"],
        typeBySensitivity: { "10 A": "AC", "30 A": "AC" },
        instantAt30mA: true,
        delays: SCHNEIDER_NSX_VIGIPACT_DELAY,
        sourceNote:
          "Schneider Electric ComPacT NSX User Guide DOCA0187EN-03, VigiPacT Add-on: installable on NSX100-630 with magnetic, thermal-magnetic or MicroLogic 2/5/6 trip units, not with R/HB1/HB2/K performance; pickup and delay settings verified.",
      },
    ],
    docs: [
      [
        "ComPacT NSX User Guide",
        "https://www.productinfo.schneider-electric.com/compactnsxuserguide/doca0187-compact-nsx-user-guide/",
      ],
      [
        "ComPacT NSX MicroLogic 5/6/7",
        "https://www.productinfo.schneider-electric.com/compactnsxlegacymicrologic_5_6_7/doca0141-compact-nsx-legacy-micrologic-5_6_7/English/DOCA0141EN-03.pdf",
      ],
    ],
  },
  {
    brand: "Schneider Electric",
    series: "ComPacT NSXm",
    image: "assets/schneider-nsxm.svg",
    status: "Lukket",
    statusClass: "ok",
    frames: [
      {
        frame: "NSXm63",
        classes: [
          ["E", 16],
          ["B", 25],
          ["F", 36],
          ["N", 50],
          ["H", 70],
        ],
        poles: ["3P", "4P"],
        ratings: [16, 20, 25, 32, 40, 50, 63],
      },
      {
        frame: "NSXm160",
        classes: [
          ["E", 16],
          ["B", 25],
          ["F", 36],
          ["N", 50],
          ["H", 70],
        ],
        poles: ["3P", "4P"],
        ratings: [80, 100, 125, 160],
      },
    ],
    relays: [
      {
        name: "TM-D",
        ratingsByFrame: {
          NSXm63: [16, 20, 25, 32, 40, 50, 63],
          NSXm160: [80, 100, 125, 160],
        },
        ir: {
          default: [0.7, 1],
          160: [0.7, 0.8, 0.9, 1],
          20: [NOT_DOCUMENTED],
        },
        irAmpDisplay: true,
        irRangeNeedsVerification: true,
        tr: {
          default: ["Ikke indstillelig (fast termisk kurve)"],
          20: [NOT_DOCUMENTED],
        },
        imByRating: {
          16: "500A",
          20: NOT_DOCUMENTED,
          25: "600A",
          32: "600A",
          40: "600A",
          50: "600A",
          63: "800A",
          80: "1000A",
          100: "1250A",
          125: "1250A",
          160: "1250A",
        },
        sourceNote:
          "Schneider Electric ComPacT NSXm User Guide DOCA0096EN-03 p.15: Ir adjustable 0.7 to 1 x In; illustrated 160 A scale markings 112, 128, 144 and 160 A. Other intermediate scale positions require verification. tr is non-adjustable; Ii fixed values are listed by rating. 20 A is not listed.",
      },
      {
        name: "MicroLogic 4.1",
        ratingsByFrame: {
          NSXm63: [25, 50],
          NSXm160: [100, 160],
        },
        ir: SCHNEIDER_NSXM_MICROLOGIC_41_IR,
        trFixed: "8s ved 6 x Ir (ikke indstillelig)",
        isd: [1.5, 2, 3, 4, 5, 6, 7, 8, 10],
        iiByRating: SCHNEIDER_NSXM_MICROLOGIC_41_II,
        residualCurrent: {
          kind: "integrated",
          device: "ComPacT NSXm MicroLogic 4.1",
          types: ["Vælg fysisk type", "A", "AC"],
          sensitivityByType: {
            A: SCHNEIDER_NSXM_RCD_SENS,
            AC: ["30 mA", "100 mA", "300 mA", "1 A", "3 A", "5 A"],
          },
          instantAt30mA: true,
          delays: SCHNEIDER_NSXM_RCD_DELAY,
          sourceNote:
            "Schneider Electric ComPacT NSXm User Guide DOCA0185/DOCA0096, earth-leakage circuit-breaker settings: I\\u0394n pickup and time-delay values verified.",
        },
        sourceNote:
          "Schneider Electric ComPacT NSXm User Guide DOCA0185EN-01, Earth-Leakage Circuit Breakers: preset Ir values by rating, fixed tr values and fixed Ii values verified. Schneider Electric LVPED221001EN, B-18, MicroLogic Vigi 4.1 S0 table: Isd dial settings 1.5, 2, 3, 4, 5, 6, 7, 8 and 10 x Ir.",
      },
    ],
    docs: [
      [
        "ComPacT NSXm User Guide",
        "https://www.productinfo.schneider-electric.com/compactnsxmuserguide/",
      ],
    ],
  },
  {
    brand: "Schneider Electric",
    series: "ComPacT NS",
    image: "assets/schneider-ns.svg",
    status: "Lukket",
    statusClass: "ok",
    frames: [
      {
        frame: "NS630b",
        classes: [
          ["N", 50],
          ["H", 70],
          ["L", 150],
          ["LB", 200],
        ],
        poles: ["3P", "4P"],
        ratings: [630],
      },
      {
        frame: "NS800",
        classes: [
          ["N", 50],
          ["H", 70],
          ["L", 150],
          ["LB", 200],
        ],
        poles: ["3P", "4P"],
        ratings: [800],
      },
      {
        frame: "NS1000",
        classes: [
          ["N", 50],
          ["H", 70],
          ["L", 150],
          ["LB", 200],
        ],
        poles: ["3P", "4P"],
        ratings: [1000],
      },
      {
        frame: "NS1250",
        classes: [
          ["N", 50],
          ["H", 70],
          ["L", 150],
          ["LB", 200],
        ],
        poles: ["3P", "4P"],
        ratings: [1250],
      },
      {
        frame: "NS1600",
        classes: [
          ["N", 50],
          ["H", 70],
          ["L", 150],
          ["LB", 200],
        ],
        poles: ["3P", "4P"],
        ratings: [1600],
      },
      {
        frame: "NS2000",
        classes: [
          ["N", 70],
          ["H", 85],
        ],
        poles: ["3P", "4P"],
        ratings: [2000],
      },
      {
        frame: "NS2500",
        classes: [
          ["N", 70],
          ["H", 85],
        ],
        poles: ["3P", "4P"],
        ratings: [2500],
      },
      {
        frame: "NS3200",
        classes: [
          ["N", 70],
          ["H", 85],
        ],
        poles: ["3P", "4P"],
        ratings: [3200],
      },
    ],
    relays: [
      {
        name: "MicroLogic 2.0",
        instantaneousIsd: true,
        ir: [0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 0.95, 0.98, 1],
        tr: [0.5, 1, 2, 4, 8, 12, 16, 20, 24],
        isd: [1.5, 2, 2.5, 3, 4, 5, 6, 8, 10],
        sourceNote:
          "Schneider Electric DOCA0217EN-00 p.20: MicroLogic 2.0 Isd is instantaneous protection, not an adjustable short-time delay; a separate Ii adjustment is not present.",
      },
      {
        name: "MicroLogic 5.0",
        ir: [0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 0.95, 0.98, 1],
        tr: [0.5, 1, 2, 4, 8, 12, 16, 20, 24],
        isd: [1.5, 2, 2.5, 3, 4, 5, 6, 8, 10],
        tsd: SCHNEIDER_TSD_10IR,
        ii: [2, 3, 4, 6, 8, 10, 12, 15],
        sourceNote:
          "Schneider Electric DOCA0217EN and DOCA0219EN: Basic and P have different setting methods; the physical MicroLogic 5.0 variant and P fine adjustments are not identified.",
      },
      {
        name: "MicroLogic 6.0",
        ir: [0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 0.95, 0.98, 1],
        tr: [0.5, 1, 2, 4, 8, 12, 16, 20, 24],
        isd: [1.5, 2, 2.5, 3, 4, 5, 6, 8, 10],
        tsd: SCHNEIDER_TSD_10IR,
        ii: [2, 3, 4, 6, 8, 10, 12, 15],
        sourceNote:
          "Schneider Electric DOCA0217EN and DOCA0219EN: Basic and P have different setting methods; the physical MicroLogic 6.0 variant and P fine adjustments are not identified.",
      },
      {
        name: "MicroLogic 7.0",
        ir: [0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 0.95, 0.98, 1],
        tr: [0.5, 1, 2, 4, 8, 12, 16, 20, 24],
        isd: [1.5, 2, 2.5, 3, 4, 5, 6, 8, 10],
        tsd: SCHNEIDER_TSD_10IR,
        ii: [2, 3, 4, 6, 8, 10, 12, 15],
        sourceNote:
          "Schneider Electric DOCA0218EN and DOCA0219EN: A and P have different setting methods; the physical MicroLogic 7.0 variant and P fine adjustments are not identified.",
      },
    ],
    irSettingTypes: [
      {
        id: "standard",
        name: "Standard settings",
        typeNo: "",
        ir: [0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 0.95, 0.98, 1],
      },
      {
        id: "lower",
        name: "Lower setting",
        typeNo: "C33543",
        ir: [0.4, 0.45, 0.5, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8],
      },
      {
        id: "upper",
        name: "Upper setting",
        typeNo: "C33544",
        ir: [0.8, 0.82, 0.85, 0.88, 0.9, 0.92, 0.95, 0.98, 1],
      },
    ],
    docs: [
      [
        "ComPacT NS MicroLogic guide",
        "https://www.se.com/ww/en/download/document/DOCA0217EN/",
      ],
      [
        "ComPacT NS MicroLogic A/E",
        "https://www.productinfo.schneider-electric.com/compactnsmicrologicae/doca0218-compact-ns-micrologic-a-e/",
      ],
    ],
  },
  {
    brand: "Schneider Electric",
    series: "MasterPact MTZ",
    image: "assets/schneider-mtz.svg",
    status: "Lukket",
    statusClass: "ok",
    frames: [
      {
        frame: "MTZ1",
        classes: [
          ["H1", 42],
          ["H2", 50],
          ["H3", 66],
          ["L1", 150],
        ],
        poles: ["3P", "4P"],
        ratings: [630, 1000, 1600],
      },
      {
        frame: "MTZ2",
        classes: [
          ["N1", 42],
          ["H1", 66],
          ["H2", 100],
          ["H3", 150],
        ],
        poles: ["3P", "4P"],
        ratings: [800, 1000, 1250, 1600, 2000, 2500, 3200, 4000],
      },
      {
        frame: "MTZ3",
        classes: [
          ["H1", 100],
          ["H2", 150],
        ],
        poles: ["3P", "4P"],
        ratings: [4000, 5000, 6300],
      },
    ],
    relays: [
      {
        name: "MicroLogic X",
        ir: SCHNEIDER_MTZ_MICROLOGIC_X_IR_QUICK,
        tr: stepValues(0.5, 24, 0.5),
        isd: stepValues(1.5, 10, 0.5),
        tsd: SCHNEIDER_TSD_10IR,
        ii: stepValues(2, 15, 0.5),
        residualCurrent: {
          kind: "integrated",
          device: "MicroLogic 7.0 X med ekstern rektangulaer sensor",
          sensitivities: SCHNEIDER_MTZ_RCD_SENS,
          types: ["Earth leakage"],
          delays: SCHNEIDER_MTZ_RCD_DELAY,
          sourceNote:
            "Schneider Electric MasterPacT MTZ MicroLogic X User Guide DOCA0102, MicroLogic 7.0 X IEC earth-leakage protection: I\\u0394n 0.5-30 A in 0.1 A steps and delay settings verified.",
        },
        sourceNote:
          "Schneider Electric MasterPacT MTZ MicroLogic X Control Unit User Guide DOCA0102EN-12, Protection menu I Long Time and Long-Time Overcurrent Protection: Ir quick settings 0.4/0.5/0.6/0.7/0.8/0.9/0.95/0.98/1 x In verified for HMI, and Ir(A) fine adjustment 0.4-1 x In with 1 A resolution verified for EcoStruxure Power Commission / Power Device app. tr, Isd and Ii values verified from the same guide.",
      },
    ],
    docs: [
      [
        "MTZ MicroLogic X guide",
        "https://www.se.com/ww/en/download/document/DOCA0102EN/",
      ],
    ],
  },
  {
    brand: "ABB",
    series: "Tmax XT",
    image: "assets/abb-xt.svg",
    status: "Lukket",
    statusClass: "ok",
    frames: [
      {
        frame: "XT1",
        classes: [
          ["B", 18],
          ["C", 25],
          ["N", 36],
          ["S", 50],
          ["H", 70],
        ],
        poles: ["3P", "4P"],
        ratings: [16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160],
      },
      {
        frame: "XT2",
        classes: [
          ["N", 36],
          ["S", 50],
          ["H", 70],
          ["L", 120],
          ["V", 150],
        ],
        poles: ["3P", "4P"],
        ratings: [
          1.6, 2, 2.5, 3.2, 4, 5, 6.3, 8, 10, 12.5, 16, 20, 25, 32, 40, 50, 63,
          80, 100, 125, 160,
        ],
      },
      {
        frame: "XT3",
        classes: [
          ["N", 36],
          ["S", 50],
        ],
        poles: ["3P", "4P"],
        ratings: [63, 80, 100, 125, 160, 200, 250],
      },
      {
        frame: "XT4",
        classes: [
          ["N", 36],
          ["S", 50],
          ["H", 70],
          ["L", 120],
          ["V", 150],
          ["X", 200],
        ],
        poles: ["3P", "4P"],
        ratings: [16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 225, 250],
      },
      {
        frame: "XT5",
        classes: [
          ["N", 36],
          ["S", 50],
          ["H", 70],
          ["L", 120],
          ["V", 200],
          ["X", 200],
        ],
        poles: ["3P", "4P"],
        ratings: [250, 320, 400, 500, 630],
      },
      {
        frame: "XT6",
        classes: [
          ["N", 36],
          ["S", 50],
          ["H", 70],
        ],
        poles: ["3P", "4P"],
        ratings: [630, 800, 1000],
      },
      {
        frame: "XT7",
        classes: [
          ["S", 50],
          ["H", 70],
          ["L", 120],
          ["V", 150],
        ],
        poles: ["3P", "4P"],
        ratings: [630, 800, 1000, 1250, 1600],
      },
    ],
    relays: [
      {
        name: "TMD",
        frames: ["XT1", "XT2", "XT3", "XT4"],
        ratingsByFrame: {
          XT1: [25, 32, 40, 50, 63, 80, 100, 125, 160],
          XT2: [1.6, 2, 2.5, 3.2, 4, 5, 6.3, 8, 10, 12.5, 16, 20, 25, 32],
          XT3: [63, 80, 100, 125, 160, 200, 250],
          XT4: [16, 20, 25, 32],
        },
        ir: [0.7, 0.85, 1],
        lStepsByRating: ABB_TMD_L_STEPS,
        trFixed: "Fast termisk kurve",
        imFixedByRating: ABB_TMD_I_FIXED,
        imByRating: {
          "XT1|25": "450A",
          "XT1|32": "450A",
          "XT1|40": "450A",
          "XT1|50": "500A",
          "XT1|63": "630A",
          "XT1|80": "800A",
          "XT1|100": "1000A",
          "XT1|125": "1250A",
          "XT1|160": "1600A",
          "XT2|1.6": "16A",
          "XT2|2": "20A",
          "XT2|2.5": "25A",
          "XT2|3.2": "32A",
          "XT2|4": "40A",
          "XT2|5": "50A",
          "XT2|6.3": "63A",
          "XT2|8": "80A",
          "XT2|10": "100A",
          "XT2|12.5": "125A",
          "XT2|16": "300A",
          "XT2|20": "300A",
          "XT2|25": "300A",
          "XT2|32": "320A",
          "XT3|63": "630A",
          "XT3|80": "800A",
          "XT3|100": "1000A",
          "XT3|125": "1250A",
          "XT3|160": "1600A",
          "XT3|200": "2000A",
          "XT3|250": "2500A",
          "XT4|16": "300A",
          "XT4|20": "300A",
          "XT4|25": "300A",
          "XT4|32": "320A",
        },
        sourceNote:
          "ABB SACE Tmax XT IEC catalog 08/2024, page 3/20, table Available settings for TMD and TMA trip units: TMD L MIN/MED/MAX and fixed I3 values verified per frame/rating.",
      },
      {
        name: "TMA",
        frames: ["XT2", "XT4", "XT5", "XT6"],
        ratingsByFrame: {
          XT2: [40, 50, 63, 80, 100, 125, 160],
          XT4: [40, 50, 63, 80, 100, 125, 160, 200, 225, 250],
          XT5: [320, 400, 500, 630],
          XT6: [630, 800],
        },
        ir: [0.7, 0.85, 1],
        lStepsByRating: ABB_TMA_L_STEPS,
        trFixed: "Fast termisk kurve",
        imStepsByRating: ABB_TMA_I_STEPS,
        imByRating: {
          "XT2|40": "300-400A",
          "XT2|50": "300-500A",
          "XT2|63": "300-630A",
          "XT2|80": "400-800A",
          "XT2|100": "500-1000A",
          "XT2|125": "625-1250A",
          "XT2|160": "800-1600A",
          "XT4|40": "300-400A",
          "XT4|50": "300-500A",
          "XT4|63": "315-630A",
          "XT4|80": "400-800A",
          "XT4|100": "500-1000A",
          "XT4|125": "625-1250A",
          "XT4|160": "800-1600A",
          "XT4|200": "1000-2000A",
          "XT4|225": "1125-2250A",
          "XT4|250": "1250-2500A",
          "XT5|320": "1600-3200A",
          "XT5|400": "2000-4000A",
          "XT5|500": "2500-5000A",
          "XT5|630": "3150-6300A",
          "XT6|630": "3150-6300A",
          "XT6|800": "4000-8000A",
        },
        sourceNote:
          "ABB SACE Tmax XT IEC catalog 08/2024, page 3/20, table Available settings for TMD and TMA trip units: TMA L and I MIN/MED/MAX values verified per frame/rating.",
      },
      {
        name: "Ekip Dip LS/I",
        frames: ["XT2", "XT4", "XT5", "XT6", "XT7"],
        ratingsByFrame: {
          XT2: [10, 25, 40, 63, 100, 160],
          XT4: [40, 63, 100, 160, 250],
          XT5: [250, 320, 400, 630],
          XT6: [630, 800, 1000],
          XT7: [630, 800, 1000, 1250, 1600],
        },
        poles: ["3P", "4P"],
        functions: ["L", "S", "I"],
        suggestionGroup: "abb-ekip-dip-power-lsi",
        shortCircuitSelector: "S/I DIP-switch",
        physicalDipThresholds: true,
        ir: ABB_EKIP_DIP_LS_I_L,
        tr: {
          XT2: [12, 36],
          XT4: [12, 36],
          XT5: [12, 36],
          XT6: [12, 36],
          XT7: [12, 48],
        },
        isd: ABB_DIP_S_XT2_XT6,
        isdBase: "In",
        tsd: {
          XT2: ABB_TMAX_DIP_TSD_LS_I_XT2_XT6,
          XT4: ABB_TMAX_DIP_TSD_LS_I_XT2_XT6,
          XT5: ABB_TMAX_DIP_TSD_LS_I_XT2_XT6,
          XT6: ABB_TMAX_DIP_TSD_LS_I_XT2_XT6,
          XT7: ABB_TMAX_DIP_TSD_LS_I_XT7,
        },
        ii: ABB_DIP_I_XT2_XT6,
        sourceNote:
          "ABB SACE Tmax XT IEC catalog 08/2024, pages 3/23 and 3/25: Ekip Dip LS/I; physical DIP settings I1 in 0.04 x In steps, I2/I3 in x In.",
      },
      {
        name: "Ekip Dip LSI",
        frames: ["XT2", "XT4", "XT5", "XT6", "XT7"],
        ratingsByFrame: {
          XT2: [10, 25, 40, 63, 100, 160],
          XT4: [40, 63, 100, 160, 250],
          XT5: [250, 320, 400, 630],
          XT6: [630, 800, 1000],
          XT7: [630, 800, 1000, 1250, 1600],
        },
        poles: ["3P", "4P"],
        functions: ["L", "S", "I"],
        suggestionGroup: "abb-ekip-dip-power-lsi",
        physicalDipThresholds: true,
        ir: {
          XT2: ABB_EKIP_DIP_LSI_L_XT2_XT6,
          XT4: ABB_EKIP_DIP_LSI_L_XT2_XT6,
          XT5: ABB_EKIP_DIP_LSI_L_XT2_XT6,
          XT6: ABB_EKIP_DIP_LSI_L_XT2_XT6,
          XT7: ABB_DIP_L,
        },
        tr: {
          XT2: [3, 12, 36, 60],
          XT4: [3, 12, 36, 60],
          XT5: [3, 12, 36, 48],
          "XT6|630": [3, 12, 36],
          "XT6|800": [3, 12, 36, 72],
          "XT6|1000": [3, 12, 36, 42],
          XT7: [3, 12, 24, 36, 48, 72, 108, 144],
        },
        isd: {
          XT2: ABB_DIP_S_XT2_XT6,
          XT4: ABB_DIP_S_XT2_XT6,
          XT5: ABB_DIP_S_XT2_XT6,
          XT6: ABB_DIP_S_XT2_XT6,
          XT7: ABB_DIP_S_XT7_EMAX,
        },
        isdBase: "In",
        tsd: {
          XT2: ABB_TMAX_DIP_TSD_XT2_XT6,
          XT4: ABB_TMAX_DIP_TSD_XT2_XT6,
          XT5: ABB_TMAX_DIP_TSD_XT2_XT6,
          XT6: ABB_TMAX_DIP_TSD_XT2_XT6,
          XT7: ABB_TMAX_DIP_TSD_XT7,
        },
        ii: {
          XT2: ABB_DIP_I_XT2_XT6,
          XT4: ABB_DIP_I_XT2_XT6,
          XT5: ABB_DIP_I_XT2_XT6,
          XT6: ABB_DIP_I_XT2_XT6,
          XT7: ABB_DIP_I_XT7_EMAX,
        },
        sourceNote:
          "ABB SACE Tmax XT IEC catalog 08/2024, pages 3/23 and 3/25: Ekip Dip LSI; physical DIP settings I1 in 0.02 x In steps on XT2-XT6, specified XT7 list, and I2/I3 in x In.",
      },
      {
        name: "Ekip Dip LIG",
        frames: ["XT2", "XT4", "XT5", "XT6", "XT7"],
        ratingsByFrame: {
          XT2: [10, 25, 40, 63, 100, 160],
          XT4: [40, 63, 100, 160, 250],
          XT5: [250, 320, 400, 630],
          XT6: [630, 800, 1000],
          XT7: [630, 800, 1000, 1250, 1600],
        },
        poles: ["3P", "4P"],
        functions: ["L", "I", "G"],
        physicalDipThresholds: true,
        ir: ABB_EKIP_DIP_LS_I_L,
        tr: {
          XT2: [12, 36],
          XT4: [12, 36],
          XT5: [12, 36],
          XT6: [12, 36],
          XT7: [12, 48],
        },
        ii: ABB_DIP_I_XT2_XT6,
        earthFault: {
          method: "Fysisk DIP-switch",
          factors: {
            XT2: ABB_EKIP_DIP_G_XT2_XT6,
            XT4: ABB_EKIP_DIP_G_XT2_XT6,
            XT5: ABB_EKIP_DIP_G_XT2_XT6,
            XT6: ABB_EKIP_DIP_G_XT2_XT6,
            XT7: ABB_EKIP_DIP_G_LIG_XT7,
          },
          time: {
            XT2: ABB_EKIP_DIP_T4_XT2_XT6,
            XT4: ABB_EKIP_DIP_T4_XT2_XT6,
            XT5: ABB_EKIP_DIP_T4_XT2_XT6,
            XT6: ABB_EKIP_DIP_T4_XT2_XT6,
            XT7: ABB_EKIP_DIP_T4_XT7,
          },
          sourceNote:
            "ABB SACE Tmax XT IEC catalog 08/2024, page 3/25: Ekip Dip LIG I4/t4 physical DIP settings; I4 OFF is selectable.",
        },
        sourceNote:
          "ABB SACE Tmax XT IEC catalog 08/2024, pages 3/23 and 3/25: Ekip Dip LIG has L/I/G; no I2/t2 is rendered because selective short-circuit protection is not specified for this type.",
      },
      {
        name: "Ekip Dip LSIG",
        frames: ["XT2", "XT4", "XT5", "XT6", "XT7"],
        ratingsByFrame: {
          XT2: [10, 25, 40, 63, 100, 160],
          XT4: [40, 63, 100, 160, 250],
          XT5: [250, 320, 400, 630],
          XT6: [630, 800, 1000],
          XT7: [630, 800, 1000, 1250, 1600],
        },
        poles: ["3P", "4P"],
        functions: ["L", "S", "I", "G"],
        physicalDipThresholds: true,
        ir: {
          XT2: ABB_EKIP_DIP_LSI_L_XT2_XT6,
          XT4: ABB_EKIP_DIP_LSI_L_XT2_XT6,
          XT5: ABB_EKIP_DIP_LSI_L_XT2_XT6,
          XT6: ABB_EKIP_DIP_LSI_L_XT2_XT6,
          XT7: ABB_DIP_L,
        },
        tr: {
          XT2: [3, 12, 36, 60],
          XT4: [3, 12, 36, 60],
          XT5: [3, 12, 36, 48],
          "XT6|630": [3, 12, 36],
          "XT6|800": [3, 12, 36, 72],
          "XT6|1000": [3, 12, 36, 42],
          XT7: [3, 12, 24, 36, 48, 72, 108, 144],
        },
        isd: {
          XT2: ABB_DIP_S_XT2_XT6,
          XT4: ABB_DIP_S_XT2_XT6,
          XT5: ABB_DIP_S_XT2_XT6,
          XT6: ABB_DIP_S_XT2_XT6,
          XT7: ABB_DIP_S_XT7_EMAX,
        },
        isdBase: "In",
        tsd: {
          XT2: ABB_TMAX_DIP_TSD_XT2_XT6,
          XT4: ABB_TMAX_DIP_TSD_XT2_XT6,
          XT5: ABB_TMAX_DIP_TSD_XT2_XT6,
          XT6: ABB_TMAX_DIP_TSD_XT2_XT6,
          XT7: ABB_TMAX_DIP_TSD_XT7,
        },
        ii: {
          XT2: ABB_DIP_I_XT2_XT6,
          XT4: ABB_DIP_I_XT2_XT6,
          XT5: ABB_DIP_I_XT2_XT6,
          XT6: ABB_DIP_I_XT2_XT6,
          XT7: ABB_DIP_I_XT7_EMAX,
        },
        earthFault: {
          method: "Fysisk DIP-switch",
          factors: {
            XT2: ABB_EKIP_DIP_G_XT2_XT6,
            XT4: ABB_EKIP_DIP_G_XT2_XT6,
            XT5: ABB_EKIP_DIP_G_XT2_XT6,
            XT6: ABB_EKIP_DIP_G_XT2_XT6,
            XT7: ABB_EKIP_DIP_G_LSIG_XT7,
          },
          time: {
            XT2: ABB_EKIP_DIP_T4_XT2_XT6,
            XT4: ABB_EKIP_DIP_T4_XT2_XT6,
            XT5: ABB_EKIP_DIP_T4_XT2_XT6,
            XT6: ABB_EKIP_DIP_T4_XT2_XT6,
            XT7: ABB_EKIP_DIP_T4_XT7,
          },
          sourceNote:
            "ABB SACE Tmax XT IEC catalog 08/2024, page 3/25: Ekip Dip LSIG I4/t4 physical DIP settings; I4 OFF is selectable.",
        },
        sourceNote:
          "ABB SACE Tmax XT IEC catalog 08/2024, pages 3/23 and 3/25: Ekip Dip LSIG; physical DIP settings I1, I2 and I3 use their documented type-specific tables.",
      },
      {
        name: "Ekip Touch",
        frames: ["XT2", "XT4", "XT5", "XT7"],
        ratingsByFrame: {
          XT2: [40, 63, 100, 160],
          XT4: [100, 160, 250],
          XT5: [250, 320, 400, 630],
          XT7: [630, 800, 1000, 1250, 1600],
        },
        ir: ABB_TOUCH_L,
        tr: {
          XT2: stepValues(3, 60, 1),
          XT4: stepValues(3, 60, 1),
          XT5: stepValues(3, 48, 1),
          XT7: stepValues(3, 144, 1),
        },
        isd: ABB_TOUCH_S,
        tsd: {
          XT2: ABB_TMAX_TOUCH_TSD_XT2_XT4,
          XT4: ABB_TMAX_TOUCH_TSD_XT2_XT4,
          XT5: ABB_TMAX_TOUCH_TSD_XT5,
          XT7: ABB_TMAX_TOUCH_TSD_XT7,
        },
        ii: {
          XT2: ABB_TOUCH_I_XT2_XT5,
          XT4: ABB_TOUCH_I_XT2_XT5,
          XT5: ABB_TOUCH_I_XT2_XT5,
          XT7: ABB_TOUCH_I_XT7_EMAX,
        },
        residualCurrent: {
          kind: "integrated",
          device: "Ekip Touch Rc",
          sensitivities: ABB_RC_SENS,
          types: ["Rc"],
          delays: ABB_RC_DELAY,
          sourceNote:
            "ABB SACE Tmax XT IEC catalog 08/2024, pages 3/30 and 3/35: Rc residual-current function with residual-current rating plug and external toroid; I\\u0394n and t\\u0394n values verified.",
        },
        sourceNote:
          "ABB SACE Tmax XT IEC catalog 08/2024, pages 3/30-3/34 and 3/50. Ekip Touch L/tr/S/I steps verified per frame.",
      },
      {
        name: "Ekip Hi-Touch",
        frames: ["XT2", "XT4", "XT5", "XT7"],
        ratingsByFrame: {
          XT2: [40, 63, 100, 160],
          XT4: [100, 160, 250],
          XT5: [250, 320, 400, 630],
          XT7: [630, 800, 1000, 1250, 1600],
        },
        ir: ABB_TOUCH_L,
        tr: {
          XT2: stepValues(3, 60, 1),
          XT4: stepValues(3, 60, 1),
          XT5: stepValues(3, 48, 1),
          XT7: stepValues(3, 144, 1),
        },
        isd: ABB_TOUCH_S,
        tsd: {
          XT2: ABB_TMAX_TOUCH_TSD_XT2_XT4,
          XT4: ABB_TMAX_TOUCH_TSD_XT2_XT4,
          XT5: ABB_TMAX_TOUCH_TSD_XT5,
          XT7: ABB_TMAX_TOUCH_TSD_XT7,
        },
        ii: {
          XT2: ABB_TOUCH_I_XT2_XT5,
          XT4: ABB_TOUCH_I_XT2_XT5,
          XT5: ABB_TOUCH_I_XT2_XT5,
          XT7: ABB_TOUCH_I_XT7_EMAX,
        },
        residualCurrent: {
          kind: "integrated",
          device: "Ekip Hi-Touch Rc",
          sensitivities: ABB_RC_SENS,
          types: ["Rc"],
          delays: ABB_RC_DELAY,
          sourceNote:
            "ABB SACE Tmax XT IEC catalog 08/2024, pages 3/30 and 3/35: Rc residual-current function with residual-current rating plug and external toroid; I\\u0394n and t\\u0394n values verified.",
        },
        sourceNote:
          "ABB SACE Tmax XT IEC catalog 08/2024, pages 3/30-3/34 and 3/50. Ekip Hi-Touch L/tr/S/I steps verified per frame.",
      },
    ],
    rcdModules: [
      {
        kind: "module",
        device: "RC Sel 200 XT1",
        frames: ["XT1"],
        relayNames: ["TMD"],
        sensitivities: ABB_XT_RC_SEL_SENS,
        types: ["A"],
        delays: ABB_XT_RC_SEL_DELAY,
        sourceNote:
          "ABB SACE Tmax XT technical catalogue 1SDC210033D0201, pp. 3/28-3/32, table Residual current releases and table Electrical characteristic - Residual current devices: RC Sel 200 for XT1 verified as Type A; thresholds 0.03, 0.05, 0.1, 0.3, 0.5, 1, 3, 5 and 10 A and instantaneous/0.1/0.2/0.3/0.5/1/2/3 s non-trip settings verified. No separate Type AC variant is documented.",
      },
      {
        kind: "module",
        device: "RC Inst XT1-XT3",
        frames: ["XT1", "XT3"],
        relayNames: ["TMD"],
        sensitivities: ABB_XT_RC_INST_SENS,
        types: ["A"],
        delays: ABB_XT_RC_INST_DELAY,
        sourceNote:
          "ABB SACE Tmax XT technical catalogue 1SDC210033D0201, pp. 3/28-3/32, table Residual current releases and table Electrical characteristic - Residual current devices: RC Inst for XT1 and XT3 verified as Type A; thresholds 0.03, 0.1, 0.3, 0.5, 1 and 3 A and instantaneous timing verified. No separate Type AC variant is documented.",
      },
      {
        kind: "module",
        device: "RC Sel XT1-XT3",
        frames: ["XT1", "XT3"],
        relayNames: ["TMD"],
        sensitivities: ABB_XT_RC_SEL_SENS,
        types: ["A"],
        delays: ABB_XT_RC_SEL_DELAY,
        sourceNote:
          "ABB SACE Tmax XT technical catalogue 1SDC210033D0201, pp. 3/28-3/32, table Residual current releases and table Electrical characteristic - Residual current devices: RC Sel for XT1 and XT3 verified as Type A; thresholds 0.03, 0.05, 0.1, 0.3, 0.5, 1, 3, 5 and 10 A and instantaneous/0.1/0.2/0.3/0.5/1/2/3 s non-trip settings verified. No separate Type AC variant is documented.",
      },
      {
        kind: "module",
        device: "RC B Type XT3",
        frames: ["XT3"],
        relayNames: ["TMD"],
        sensitivities: ABB_XT_RC_B_SENS,
        types: ["B"],
        delays: ABB_XT_RC_B_DELAY,
        sourceNote:
          "ABB SACE Tmax XT technical catalogue 1SDC210033D0201, pp. 3/28-3/32, table Residual current releases and table Electrical characteristic - Residual current devices: RC B Type for XT3 verified as Type B; thresholds 0.03, 0.05, 0.1, 0.3, 0.5 and 1 A, non-trip time settings 0/0.1/0.2/0.3/0.5/1/2/3 s and fault-frequency settings 400/700/1000 Hz verified.",
      },
      {
        kind: "module",
        device: "RC Sel XT2-XT4",
        frames: ["XT2", "XT4"],
        relayNames: ["TMD", "TMA"],
        sensitivities: ABB_XT_RC_SEL_SENS,
        types: ["A"],
        delays: ABB_XT_RC_SEL_DELAY,
        sourceNote:
          "ABB SACE Tmax XT technical catalogue 1SDC210033D0201, pp. 3/28-3/32, table Residual current releases and table Electrical characteristic - Residual current devices: RC Sel for XT2 and XT4 verified as Type A; thresholds 0.03, 0.05, 0.1, 0.3, 0.5, 1, 3, 5 and 10 A and instantaneous/0.1/0.2/0.3/0.5/1/2/3 s non-trip settings verified. No separate Type AC variant is documented.",
      },
    ],
    docs: [
      [
        "ABB Tmax XT",
        "https://new.abb.com/low-voltage/products/circuit-breakers/tmax-xt",
      ],
      [
        "ABB Tmax XT IEC catalog 2024",
        "https://library.e.abb.com/public/946efedf6071472681c39488ef6b2f12/1SDC210100D0206_Tmax%20XT_IEC_EN_08_2024.pdf",
      ],
    ],
  },
  {
    brand: "ABB",
    series: "Emax 2",
    image: "assets/abb-emax.svg",
    status: "Lukket",
    statusClass: "ok",
    frames: [
      {
        frame: "E1.2",
        classes: [
          ["B", 42],
          ["N", 66],
          ["S", 100],
        ],
        poles: ["3P", "4P"],
        ratings: [630, 800, 1000, 1250, 1600],
      },
      {
        frame: "E2.2",
        classes: [
          ["B", 42],
          ["N", 66],
          ["S", 100],
          ["H", 150],
        ],
        poles: ["3P", "4P"],
        ratings: [800, 1000, 1250, 1600, 2000, 2500],
      },
      {
        frame: "E4.2",
        classes: [
          ["N", 66],
          ["S", 100],
          ["H", 150],
          ["V", 200],
        ],
        poles: ["3P", "4P"],
        ratings: [3200, 4000],
      },
      {
        frame: "E6.2",
        classes: [
          ["N", 66],
          ["S", 100],
          ["H", 150],
          ["V", 200],
        ],
        poles: ["3P", "4P"],
        ratings: [4000, 5000, 6300],
      },
    ],
    relays: [
      {
        name: "Ekip Dip",
        ir: ABB_DIP_L,
        tr: ABB_EMAX2_DIP_TR,
        isd: ABB_DIP_S_XT7_EMAX,
        tsd: ABB_EMAX2_DIP_TSD,
        ii: ABB_DIP_I_XT7_EMAX,
        sourceNote:
          "ABB Emax 2 Ekip Dip manual 1SDH001000R0002, operator interface and summary table: L/tr/S/I DIP switch steps verified.",
      },
      {
        name: "Ekip Touch",
        ir: ABB_TOUCH_L,
        tr: stepValues(3, 144, 1),
        isd: ABB_TOUCH_S,
        tsd: ABB_EMAX2_TOUCH_TSD,
        ii: ABB_TOUCH_I_XT7_EMAX,
        residualCurrent: {
          kind: "integrated",
          device: "Ekip Touch Rc",
          sensitivities: ABB_EMAX2_RC_SENS,
          types: ["Rc"],
          delays: ABB_EMAX2_RC_DELAY,
          sourceNote:
            "ABB SACE Emax 2 engineering manual 1SDH001330R1002, Rc protection: external Rc toroid, Rc rating plug, Idn 3-30 A and Tdn 0.05-0.8 s verified.",
        },
        sourceNote:
          "ABB Emax 2 Ekip Touch/Hi-Touch manual 1SDH001316R1002, standard protections table: L/tr/S/I steps verified.",
      },
      {
        name: "Ekip Hi-Touch",
        ir: ABB_TOUCH_L,
        tr: stepValues(3, 144, 1),
        isd: ABB_TOUCH_S,
        tsd: ABB_EMAX2_TOUCH_TSD,
        ii: ABB_TOUCH_I_XT7_EMAX,
        residualCurrent: {
          kind: "integrated",
          device: "Ekip Hi-Touch Rc",
          sensitivities: ABB_EMAX2_RC_SENS,
          types: ["Rc"],
          delays: ABB_EMAX2_RC_DELAY,
          sourceNote:
            "ABB SACE Emax 2 engineering manual 1SDH001330R1002, Rc protection: external Rc toroid, Rc rating plug, Idn 3-30 A and Tdn 0.05-0.8 s verified.",
        },
        sourceNote:
          "ABB Emax 2 Ekip Touch/Hi-Touch manual 1SDH001316R1002, standard protections table: L/tr/S/I steps verified.",
      },
    ],
    docs: [
      [
        "ABB Emax 2",
        "https://new.abb.com/low-voltage/products/circuit-breakers/air-circuit-breakers/emax2",
      ],
    ],
  },
  {
    brand: "Siemens",
    series: "3VA",
    image: "assets/siemens-3va.svg",
    status: "Lukket",
    statusClass: "ok",
    frames: [
      {
        frame: "3VA20 100",
        classes: [
          ["M", 55],
          ["H", 85],
          ["C", 110],
          ["L", 150],
        ],
        poles: ["3P", "4P"],
        ratings: [25, 40, 63, 80, 100],
      },
      {
        frame: "3VA21 160",
        classes: [
          ["M", 55],
          ["H", 85],
          ["C", 110],
          ["L", 150],
        ],
        poles: ["3P", "4P"],
        ratings: [25, 40, 63, 80, 100, 125, 160],
      },
      {
        frame: "3VA22 250",
        classes: [
          ["M", 55],
          ["H", 85],
          ["C", 110],
          ["L", 150],
        ],
        poles: ["3P", "4P"],
        ratings: [160, 200, 250],
      },
      {
        frame: "3VA23 400",
        classes: [
          ["M", 55],
          ["H", 85],
          ["C", 110],
          ["L", 150],
        ],
        poles: ["3P", "4P"],
        ratings: [250, 320, 400],
      },
      {
        frame: "3VA24 630",
        classes: [
          ["M", 55],
          ["H", 85],
          ["C", 110],
          ["L", 150],
        ],
        poles: ["3P", "4P"],
        ratings: [400, 500, 630],
      },
      {
        frame: "3VA25 1000",
        classes: [
          ["M", 55],
          ["H", 85],
          ["C", 110],
        ],
        poles: ["3P", "4P"],
        ratings: [630, 800, 1000],
      },
      {
        frame: "3VA26 1250",
        classes: [
          ["M", 55],
          ["H", 85],
          ["C", 110],
        ],
        poles: ["3P", "4P"],
        ratings: [1250],
      },
      {
        frame: "3VA27 1600",
        classes: [
          ["M", 55],
          ["H", 85],
          ["C", 110],
        ],
        poles: ["3P", "4P"],
        ratings: [800, 1000, 1250, 1600],
      },
    ],
    relays: [
      {
        name: "ETU320 LI",
        frames: [
          "3VA20 100",
          "3VA21 160",
          "3VA22 250",
          "3VA23 400",
          "3VA24 630",
          "3VA25 1000",
          "3VA26 1250",
          "3VA27 1600",
        ],
        ir: SIEMENS_3VA_ETU3_IR,
        tr: SIEMENS_3VA_ETU3_TR,
        ii: SIEMENS_3VA_ETU320_II,
        functions: ["L", "I", "N"],
        sourceNote:
          "Siemens 3VA IEC manual 03/2019 and 3VA27/3WL10 equipment manual: ETU320 LI L/tr/I steps verified per frame/rating where listed.",
      },
      {
        name: "ETU350 LSI",
        frames: [
          "3VA20 100",
          "3VA21 160",
          "3VA22 250",
          "3VA23 400",
          "3VA24 630",
          "3VA25 1000",
          "3VA26 1250",
          "3VA27 1600",
        ],
        ir: SIEMENS_3VA_ETU3_IR,
        tr: SIEMENS_3VA_ETU3_TR,
        isd: SIEMENS_3VA_ETU350_ISD,
        isdBaseByFrame: { "3VA27 1600": "In" },
        tsd: {
          default: SIEMENS_3VA_ETU350_TSD,
          "3VA27 1600": SIEMENS_3VA27_ETU3_TSD,
        },
        ii: SIEMENS_3VA_ETU350_II,
        iiByRating: SIEMENS_3VA_ETU350_II_FIXED,
        functions: ["L", "S", "I", "N"],
        sourceNote:
          "Siemens 3VA IEC manual 03/2019 and 3VA27/3WL10 equipment manual: ETU350 LSI L/tr/S/I steps verified per frame/rating where listed.",
      },
      {
        name: "ETU360 LSIG",
        frames: ["3VA27 1600"],
        ir: SIEMENS_3VA27_ETU3_IR,
        tr: SIEMENS_3VA27_ETU3_TR,
        isd: SIEMENS_3VA27_ETU3_ISD,
        isdBase: "In",
        tsd: SIEMENS_3VA27_ETU3_TSD,
        ii: SIEMENS_3VA27_ETU3_II,
        functions: ["L", "S", "I", "G", "N"],
        sourceNote:
          "Siemens 3VA27/3WL10 equipment manual: ETU360 LSIG L/tr/S/I steps and LSIG functions verified for 3VA27.",
      },
      {
        name: "ETU850 LSI",
        frames: Object.keys(SIEMENS_3VA_ETU850_RATINGS_BY_FRAME),
        ratingsByFrame: SIEMENS_3VA_ETU850_RATINGS_BY_FRAME,
        ir: SIEMENS_3VA_ETU850_IR,
        tr: SIEMENS_3VA_ETU850_TR,
        trReference: "6 × Ir",
        isd: SIEMENS_3VA_ETU850_ISD,
        isdBase: "In",
        tsd: SIEMENS_3VA_ETU850_TSD,
        ii: SIEMENS_3VA_ETU850_II,
        functions: ["L", "S", "I", "N"],
        sourceNote:
          "Siemens 3VA IEC manual 03/2019 A5E03603177010-03, section 3.2.1.2 ETU550/ETU850 parameters table p.133 and setting notes p.134: ETU850 LSI L/tr/S/I ranges verified for 3VA2 sizes 100 A to 1000 A.",
      },
      {
        name: "ETU650 LSI",
        frames: ["3VA27 1600"],
        ir: SIEMENS_3VA_ETU6_IR,
        tr: SIEMENS_3VA_ETU6_TR,
        isd: SIEMENS_3VA_ETU6_ISD,
        isdBase: "In",
        tsd: SIEMENS_3VA_ETU6_TSD,
        ii: SIEMENS_3VA_ETU6_II,
        functions: ["L", "S", "I", "N", "MCR", "I-NBA", "DAS", "DST"],
        sourceNote:
          "Siemens LV 10 2025 and 3VA27/3WL10 equipment manual: ETU650 LSI L/tr/S/I step ranges verified for 3VA27.",
      },
      {
        name: "ETU660 LSIG",
        frames: ["3VA27 1600"],
        ir: SIEMENS_3VA_ETU6_IR,
        tr: SIEMENS_3VA_ETU6_TR,
        isd: SIEMENS_3VA_ETU6_ISD,
        isdBase: "In",
        tsd: SIEMENS_3VA_ETU6_TSD,
        ii: SIEMENS_3VA_ETU6_II,
        functions: [
          "L",
          "S",
          "I",
          "G",
          "N",
          "MCR",
          "I-NBA",
          "DAS",
          "Gret",
          "DST",
        ],
        sourceNote:
          "Siemens LV 10 2025 and 3VA27/3WL10 equipment manual: ETU660 LSIG L/tr/S/I step ranges verified for 3VA27.",
      },
    ],
    rcdModules: [
      {
        kind: "module",
        device: "RCD820",
        frames: [
          "3VA20 100",
          "3VA21 160",
          "3VA22 250",
          "3VA23 400",
          "3VA24 630",
          "3VA25 1000",
          "3VA26 1250",
          "3VA27 1600",
        ],
        sensitivities: SIEMENS_3VA_RCD820_SENS,
        types: SIEMENS_3VA_RCD820_TYPES,
        delays: SIEMENS_3VA_RCD820_DELAY,
        sourceNote:
          "Siemens 3VA IEC manual 03/2019, section 4.8 Residual current devices: RCD820 for 3VA2, response current 0.03-30 A in ten steps and delay 0-10000 ms in ten steps verified.",
      },
    ],
    docs: [
      [
        "Siemens 3VA IEC manual 03/2019",
        "https://support.industry.siemens.com/cs/attachments/90318775/3VA_manual_molded_case_circuit_breakers_en_en-US.pdf?download=true",
      ],
      [
        "Siemens LV 10 2025 molded case circuit breakers",
        "https://support.industry.siemens.com/cs/attachments/109750637/02_MoldedCaseCircuitBreakers_LV10_2025_EN_202412200153522186.pdf",
      ],
      [
        "Siemens 3VA27 and 3WL10 equipment manual",
        "https://support.industry.siemens.com/cs/attachments/109753821/MAN_L1V30499596002A_RS-AA_004_en_en-US.pdf",
      ],
    ],
  },
  {
    brand: "Siemens",
    series: "3WA",
    image: "assets/siemens-3wl.svg",
    status: "Lukket",
    statusClass: "ok",
    frames: [
      {
        frame: "3WA11 Size 1",
        classes: [
          ["N", 55],
          ["S", 66],
          ["M", 85],
        ],
        poles: ["3P", "4P"],
        ratings: SIEMENS_3WA_RATINGS_BY_FRAME["3WA11 Size 1"],
      },
      {
        frame: "3WA12 Size 2",
        classes: [
          ["S", 66],
          ["M", 85],
          ["H", 100],
          ["C", 130],
        ],
        poles: ["3P", "4P"],
        ratings: SIEMENS_3WA_RATINGS_BY_FRAME["3WA12 Size 2"],
      },
      {
        frame: "3WA13 Size 3",
        classes: [
          ["H", 100],
          ["C", 150],
          ["E", 130],
        ],
        poles: ["3P", "4P"],
        ratings: SIEMENS_3WA_RATINGS_BY_FRAME["3WA13 Size 3"],
      },
    ],
    relays: [
      {
        name: "ETU300 LSI",
        ratingsByFrame: SIEMENS_3WA_RATINGS_BY_FRAME,
        ir: SIEMENS_3WA_ETU300_IR,
        tr: SIEMENS_3WA_ETU300_TR,
        isd: SIEMENS_3WA_ETU300_ISD,
        tsd: SIEMENS_3WA_ETU300_TSD,
        ii: SIEMENS_3WA_ETU300_II,
        functions: ["L", "S", "I"],
        sourceNote:
          "Siemens 3WA1 air circuit breaker Equipment Manual 05/2023, p. 47 option plug In table and p. 85 ETU300 LSI/LSIG setting range table: Ir, tr, Isd and Ii rotary-switch settings verified. Isd OFF and ETU300 LSIG ground-fault settings are documented but not represented as L/S/I setting suggestions.",
      },
      {
        name: "ETU300 LSIG",
        ratingsByFrame: SIEMENS_3WA_RATINGS_BY_FRAME,
        ir: SIEMENS_3WA_ETU300_IR,
        tr: SIEMENS_3WA_ETU300_TR,
        isd: SIEMENS_3WA_ETU300_ISD,
        tsd: SIEMENS_3WA_ETU300_TSD,
        ii: SIEMENS_3WA_ETU300_II,
        functions: ["L", "S", "I", "G"],
        sourceNote:
          "Siemens 3WA1 air circuit breaker Equipment Manual 05/2023, p. 47 option plug In table and p. 85 ETU300 LSI/LSIG setting range table: Ir, tr, Isd and Ii rotary-switch settings verified. ETU300 LSIG ground-fault protection is documented as residual GF with Ig 0.2 x In, min. 100 A, max. 1200 A and tg 0.2 s.",
      },
      {
        name: "ETU600 LSI",
        ratingsByFrame: SIEMENS_3WA_RATINGS_BY_FRAME,
        ir: SIEMENS_3WA_ETU600_IR,
        tr: SIEMENS_3WA_ETU600_TR,
        isd: SIEMENS_3WA_ETU600_ISD,
        tsd: SIEMENS_3WA_ETU600_TSD,
        ii: SIEMENS_3WA_ETU600_II,
        functions: ["L", "S", "I"],
        sourceNote:
          "Siemens 3WA1 air circuit breaker Equipment Manual 05/2023, p. 47 option plug In table and p. 115 ETU600 setting range table: Ir, tr, Isd and Ii rotary-switch settings verified. Wider e.SET ranges are documented on the same page but are not interpolated in the database.",
      },
      {
        name: "ETU600 LSIG",
        ratingsByFrame: SIEMENS_3WA_RATINGS_BY_FRAME,
        ir: SIEMENS_3WA_ETU600_IR,
        tr: SIEMENS_3WA_ETU600_TR,
        isd: SIEMENS_3WA_ETU600_ISD,
        tsd: SIEMENS_3WA_ETU600_TSD,
        ii: SIEMENS_3WA_ETU600_II,
        functions: ["L", "S", "I", "G"],
        sourceNote:
          "Siemens 3WA1 air circuit breaker Equipment Manual 05/2023, p. 47 option plug In table, p. 115 ETU600 L/S/I setting range table and p. 116 ETU600 LSIG ground-fault table: Ir, tr, Isd, Ii and GF availability verified. GF Ig ranges are documented by size but not shown as residual-current/RCD module.",
      },
      {
        name: "ETU600 LSIG Hi-Z",
        ratingsByFrame: SIEMENS_3WA_RATINGS_BY_FRAME,
        ir: SIEMENS_3WA_ETU600_IR,
        tr: SIEMENS_3WA_ETU600_TR,
        isd: SIEMENS_3WA_ETU600_ISD,
        tsd: SIEMENS_3WA_ETU600_TSD,
        ii: SIEMENS_3WA_ETU600_II,
        functions: ["L", "S", "I", "G", "Hi-Z"],
        sourceNote:
          "Siemens 3WA1 air circuit breaker Equipment Manual 05/2023, p. 47 option plug In table, p. 115 ETU600 L/S/I setting range table and pp. 116-117 ETU600 LSIG Hi-Z ground-fault table: Ir, tr, Isd, Ii and GF Hi-Z availability verified. REF/UREF settings depend on external CT and shunt data and are not interpolated.",
      },
    ],
    docs: [
      [
        "Siemens 3WA1 air circuit breaker Equipment Manual",
        "https://cache.industry.siemens.com/dl/files/061/109763061/att_1144447/v3/MAN_92310000002-07_en_en-US.pdf",
      ],
      [
        "Siemens SENTRON 3WA air circuit breaker",
        "https://www.siemens.com/en-us/products/sentron/3wa-air-circuit-breakers/",
      ],
    ],
  },
  {
    brand: "Siemens",
    series: "3WL",
    image: "assets/siemens-3wl.svg",
    status: "Lukket",
    statusClass: "ok",
    frames: [
      {
        frame: "3WL Size I",
        classes: [
          ["N", 55],
          ["S", 66],
          ["H", 85],
        ],
        poles: ["3P", "4P"],
        ratings: [630, 800, 1000, 1250, 1600, 2000],
      },
      {
        frame: "3WL Size II",
        classes: [
          ["N", 66],
          ["S", 80],
          ["H", 100],
          ["C", 130],
        ],
        poles: ["3P", "4P"],
        ratings: [800, 1000, 1250, 1600, 2000, 2500, 3200, 4000],
      },
      {
        frame: "3WL Size III",
        classes: [
          ["H", 100],
          ["C", 130],
          ["B", 150],
        ],
        poles: ["3P", "4P"],
        ratings: [4000, 5000, 6300],
      },
    ],
    relays: [
      {
        name: "ETU15B",
        frames: ["3WL Size I", "3WL Size II"],
        ir: SIEMENS_3WL_ETU15_IR,
        trFixed: "10s fixed at 6 x IR",
        ii: [2, 3, 4, 5, 6, 7, 8],
        functions: ["L", "I"],
        sourceNote:
          "Siemens 3WL operating instructions: ETU15B Ir dial differs across documented revisions; only common settings shown until the physical revision is identified. tr and Ii settings verified; ETU15B cannot be used with Size III.",
      },
      {
        name: "ETU25B",
        ir: SIEMENS_3WL_ETU25_IR,
        trFixed: "10s fixed at 6 x IR",
        isd: SIEMENS_3WL_ETU25_ISD,
        isdBase: "In",
        tsd: SIEMENS_3WL_ETU25_TSD,
        ii: ["Fast Ii ≥ 20 × In, maks. 50 kA; præcis tærskel ikke dokumenteret"],
        functions: ["L", "S", "I"],
        sourceNote:
          "Siemens 3WL operating instructions: ETU25B Isd is relative to In; fixed Ii is specified as at least 20 x In with max. 50 kA, not as an exact threshold.",
      },
      {
        name: "ETU27B",
        ir: SIEMENS_3WL_ETU25_IR,
        trFixed: "10s fixed at 6 x IR",
        isd: SIEMENS_3WL_ETU25_ISD,
        isdBase: "In",
        tsd: SIEMENS_3WL_ETU25_TSD,
        ii: ["Fast Ii ≥ 20 × In, maks. 50 kA; præcis tærskel ikke dokumenteret"],
        functions: ["L", "N", "S", "I", "G"],
        sourceNote:
          "Siemens 3WL operating instructions: ETU27B Isd is relative to In; fixed Ii is specified as at least 20 x In with max. 50 kA, not as an exact threshold. N and G require separate settings.",
      },
      {
        name: "ETU45B",
        ir: SIEMENS_3WL_ETU25_IR,
        tr: SIEMENS_3WL_ETU45_TR,
        isd: SIEMENS_3WL_ETU25_ISD,
        isdBase: "In",
        tsd: SIEMENS_3WL_ETU45_TSD,
        ii: SIEMENS_3WL_ETU45_II,
        functions: ["L", "N", "S", "I", "G optional"],
        sourceNote:
          "Siemens 3WL Air Circuit Breakers catalog 10/2014, function overview page 36: ETU45B L/tr/S/I numeric steps verified; 0.8 x Ics instantaneous variant depends on Ics.",
      },
      {
        name: "ETU55B",
        ir: [NOT_DOCUMENTED],
        tr: [NOT_DOCUMENTED],
        isd: [NOT_DOCUMENTED],
        ii: [NOT_DOCUMENTED],
        functions: ["L", "N", "S", "I", "G optional"],
        sourceNote:
          "Siemens 3WL operating instructions and software manual mention ETU55B parameterization, but no official ETU55B-specific Ir/tr/Isd/Ii value table was found.",
      },
      {
        name: "ETU76B",
        ir: ["0,4 ... 1 x In"],
        tr: ["2 ... 30 s (I2t), 1 ... 5 s (I4t)"],
        isd: ["1,25 x In ... 0,8 x Icw"],
        tsd: SIEMENS_3WL_ETU76_TSD,
        ii: ["1,5 x In ... 0,8 x Ics"],
        functions: ["L", "N", "S", "I", "G optional"],
        sourceNote:
          "Siemens 3WL Air Circuit Breakers catalog 10/2014, function overview page 36: ETU76B Ir/tr/Isd/Ii ranges verified; menu increment table on page 36 defines permissible ETU76B setting step widths. Siemens 3WL circuit breaker software manual 08/2011, pages 21 and 34: ETU55B/ETU76B values are entered directly and checked against these step widths.",
      },
    ],
    docs: [
      [
        "Siemens 3WL Air Circuit Breakers",
        "https://cache.industry.siemens.com/dl/files/108/35681108/att_959423/v1/SENTRON_LV10-PH01_complete_English_04-2018_201808090842560250.pdf",
      ],
      [
        "Siemens 3WL ETU test software",
        "https://support.industry.siemens.com/cs/attachments/23117754/3WL_CB_SW_en_129769828379337186.pdf",
      ],
    ],
  },
];
let st = {
  brand: DATA[0].brand,
  series: DATA[0].series,
  frame: 0,
  cls: 0,
  relay: "",
  rating: 0,
  poles: 0,
  desired: "",
  ikmin: "3,1",
  ikmax: "14",
  inc: "",
  inputRating: null,
  method: "Calculated settings",
  irSetting: "standard",
  irChoiceSignature: "",
  trChoice: "",
  tsdChoice: "",
  siMode: "",
  i2Choice: "",
  i3Choice: "",
  gChoice: "",
  tgChoice: "",
  documentationIssues: [],
  backupComponent: "all",
  rcdEnabled: false,
  rcdDevice: 0,
  rcdSensitivity: 0,
  rcdType: 0,
  rcdDelay: 0,
};
const $ = (id) => document.getElementById(id),
  V = VERIFY;
const uniq = (a) => [...new Set(a)];
const parseDk = (v) =>
  Number(
    String(v ?? "")
      .replace(",", ".")
      .replace(/[^0-9.\-]/g, ""),
  ) || 0;
const fmt = (v) => String(v).replace(/\.0$/, "").replace(".", ",");
const settingAmpValue = (v) => Number(Number(v).toFixed(3));
const fmtA = (v) => {
  const n = Number(v);
  return (
    (Number.isFinite(n) ? fmt(Math.round(n * 100) / 100) : String(v)) + "A"
  );
};
const isN = (x) => typeof x === "number" && !Number.isNaN(x);
const statusText = (vals) =>
  Array.isArray(vals) && vals.length === 1 && typeof vals[0] === "string"
    ? vals[0]
    : V;
function S() {
  return (
    DATA.find((x) => x.brand === st.brand && x.series === st.series) || DATA[0]
  );
}
function F() {
  return S().frames[st.frame] || S().frames[0];
}
function C() {
  return effectiveCapacityClass(S(), F(), F().classes[st.cls] || F().classes[0], P());
}
function P() {
  return F().poles[st.poles] || F().poles[0];
}
function relayDisplayRank(relay) {
  const name = relay.name || "";
  if (/^(TM-D|TM-G|TM-D \/ TM-G|TMD|TMA|Thermal-magnetic)/i.test(name))
    return 900;
  if (/^Ekip Hi-Touch/i.test(name)) return 122;
  if (/^Ekip Touch/i.test(name)) return 121;
  if (/^Ekip Dip/i.test(name)) return 120;
  const microLogic = name.match(/^MicroLogic(?: Vigi)?\s+(\d+(?:\.\d+)?)/i);
  if (microLogic) return 100 + Number(microLogic[1]);
  if (/^MicroLogic X/i.test(name)) return 100;
  const etu = name.match(/^ETU(\d+)/i);
  if (etu) return 100 + Number(etu[1]) / 10;
  return 500;
}
function relays() {
  const f = F().frame;
  return S()
    .relays.filter((r) => (!r.frames || r.frames.includes(f)) &&
      (!r.excludedClasses || !r.excludedClasses.includes(C()[0])))
    .map((relay, index) => ({ relay, index }))
    .sort((a, b) => {
      const rank = relayDisplayRank(a.relay) - relayDisplayRank(b.relay);
      if (rank) return rank;
      return a.index - b.index;
    })
    .map((item) => item.relay);
}
function R() {
  const list = relays();
  let r = list.find((x) => x.name === st.relay) || list[0];
  st.relay = r ? r.name : "";
  return r;
}
function ratings() {
  const r = R(),
    f = F();
  return r.ratingsByFrame && r.ratingsByFrame[f.frame]
    ? r.ratingsByFrame[f.frame]
    : f.ratings;
}
function rating() {
  const rs = ratings();
  if (st.rating >= rs.length) st.rating = rs.length - 1;
  return rs[st.rating] || rs[0];
}
function fill(id, vals, sel) {
  $(id).innerHTML = vals
    .map(
      (v) =>
        `<option value="${v}" ${v === sel ? "selected" : ""}>${v}</option>`,
    )
    .join("");
}
function fillIdx(id, vals, sel) {
  $(id).innerHTML = vals
    .map(
      (v, i) =>
        `<option value="${i}" ${i === sel ? "selected" : ""}>${v}</option>`,
    )
    .join("");
}
function best(bases, factors, desired) {
  if (!factors || !factors.length) return null;
  if (!factors.every(isN)) return { verify: true, status: statusText(factors) };
  let out = null,
    lowest = null;
  const eps = 0.000001;
  for (const b of bases)
    for (const f of factors) {
      const base = settingAmpValue(b),
        value = settingAmpValue(base * f),
        diff = desired - value,
        candidate = { base, factor: f, value, diff, desired };
      if (!lowest || candidate.value < lowest.value) lowest = candidate;
      if (candidate.value > desired) continue;
      if (!out) {
        out = candidate;
        continue;
      }
      if (candidate.diff < out.diff - eps) {
        out = candidate;
        continue;
      }
      if (Math.abs(candidate.diff - out.diff) <= eps) {
        const fine = Math.abs(candidate.factor - 1),
          outFine = Math.abs(out.factor - 1);
        if (fine < outFine - eps) {
          out = candidate;
          continue;
        }
        if (Math.abs(fine - outFine) <= eps) {
          const baseDistance = Math.abs(candidate.base - desired),
            outBaseDistance = Math.abs(out.base - desired);
          if (
            baseDistance < outBaseDistance - eps ||
            (Math.abs(baseDistance - outBaseDistance) <= eps &&
              candidate.base < out.base)
          )
            out = candidate;
        }
      }
    }
  if (out) return out;
  return {
    error: true,
    minValue: lowest ? lowest.value : 0,
    desired,
  };
}
function fineIrConfig(raw, frame, inA) {
  if (!raw) return null;
  return raw[`${frame}|${inA}`] || raw[inA] || raw[String(inA)] || raw.default || null;
}
function bestFineIr(bases, cfg, desired) {
  const minimum = Number(cfg && cfg.min),
    step = Number((cfg && cfg.step) || 1),
    eps = 0.000001;
  if (!isN(minimum) || !isN(step) || step <= 0) return null;
  let out = null;
  for (const rawBase of bases) {
    const base = settingAmpValue(rawBase);
    if (base < minimum - eps) continue;
    const highest = Math.min(base, desired);
    let stepCount = Math.floor((highest - minimum + eps) / step);
    if (stepCount < 0) continue;
    let value = settingAmpValue(minimum + stepCount * step);
    while (stepCount >= 0 && value > highest) {
      stepCount--;
      value = settingAmpValue(minimum + stepCount * step);
    }
    if (stepCount < 0) continue;
    const candidate = {
      base,
      factor: value / base,
      value,
      diff: desired - value,
      desired,
      minValue: minimum,
      fine: true,
      step,
    };
    if (
      !out ||
      candidate.diff < out.diff - eps ||
      (Math.abs(candidate.diff - out.diff) <= eps && candidate.base < out.base)
    )
      out = candidate;
  }
  return out || { error: true, minValue: minimum, desired, fine: true, step };
}
function fineIrImprovesOnDial(fine, dial) {
  if (!fine || fine.error || fine.verify) return false;
  if (!dial || dial.error || dial.verify) return true;
  // A keypad setting is useful only when it produces a strictly closer allowed Ir.
  // An equal physical dial setting is simpler to set and document.
  return fine.value > dial.value + 0.000001;
}
function bestDialOrFineIr(bases, factors, cfg, desired) {
  const dial = best(bases, factors, desired);
  if (!cfg) return dial;
  const fine = bestFineIr(bases, cfg, desired);
  // The documented electronic range remains authoritative below its minimum.
  if (fine.error) return fine;
  return fineIrImprovesOnDial(fine, dial) ? fine : dial;
}
function under(factors, base, limit, normalizeAmps = false) {
  if (!factors || !factors.length) return null;
  if (!factors.every(isN)) return { verify: true, status: statusText(factors) };
  const ampValue = (factor) => normalizeAmps ? settingAmpValue(factor * base) : factor * base;
  const min = ampValue(factors[0]);
  if (min > limit)
    return { error: true, factor: factors[0], value: min, limit };
  let out = null;
  for (const f of factors) {
    const value = ampValue(f);
    if (value <= limit && (!out || value > out.value))
      out = { factor: f, value };
  }
  return out;
}
function range(vals, sel, formatter) {
  if (!vals || !vals.length) return NOT_DOCUMENTED;
  if (!vals.every(isN)) return statusText(vals);
  if (vals.length === 1) return formatter(sel);
  return `${formatter(vals[0])} - <u>${formatter(sel)}</u> - ${formatter(vals[vals.length - 1])}`;
}
function settingText(raw, inA) {
  if (!raw) return null;
  if (raw === V || raw === NOT_DOCUMENTED) return raw;
  if (String(raw).endsWith("A")) return raw;
  if (String(raw).includes("-")) {
    const p = String(raw).replace("xIn", "").split("-").map(parseDk);
    return `${raw} = ${fmtA(p[0] * inA)}-${fmtA(p[1] * inA)}`;
  }
  const f = parseDk(String(raw).replace("xIn", ""));
  return `${raw} = ${fmtA(f * inA)}`;
}
function ratingSetting(map, f, inA) {
  if (!map) return undefined;
  return map[`${f.frame}|${inA}`] ?? map[String(inA)];
}
const fmtAUnit = (v) => {
  const n = Number(v);
  return (Number.isFinite(n) ? fmt(Math.round(n * 100) / 100) : String(v)) + " A";
};
function fmtNamedFactor(value, decimals) {
  const n = Number(value);
  if (!Number.isFinite(n)) return String(value);
  if (decimals !== undefined) return fmt(n.toFixed(decimals));
  if (Math.abs(n - Math.round(n)) < 0.000001) return fmt(Math.round(n));
  if (Math.abs(n * 10 - Math.round(n * 10)) < 0.000001)
    return fmt((Math.round(n * 10) / 10).toFixed(1));
  return fmt((Math.round(n * 100) / 100).toFixed(2));
}
function namedStepLabel(step) {
  if (isN(step.calculated) && Math.abs(step.value - step.calculated) > 0.000001)
    return `${step.name} (ABB-tabel: ${fmtAUnit(step.value)}; appens faktor ${fmtNamedFactor(step.factor, step.factorDecimals)} × In = ${fmtAUnit(step.calculated)})`;
  return `${step.name} (${fmtNamedFactor(step.factor, step.factorDecimals)} × In) = ${fmtAUnit(step.value)}`;
}
function namedStepsFromValues(values, inA, fixedFactors) {
  if (!Array.isArray(values) || values.length !== ABB_TM_STEP_NAMES.length) return null;
  return values.map((value, index) => ({
    name: ABB_TM_STEP_NAMES[index],
    value,
    factor: fixedFactors ? fixedFactors[index] : Number((value / inA).toFixed(6)),
    factorDecimals: fixedFactors ? 2 : undefined,
    calculated: fixedFactors ? settingAmpValue(inA * fixedFactors[index]) : undefined,
  }));
}
function namedStepsHtml(steps, selectedIndex = -1) {
  return steps
    .map((step, index) => {
      const label = namedStepLabel(step);
      return index === selectedIndex ? `<u>${label}</u>` : label;
    })
    .join("<br>");
}
function namedStepsText(steps) {
  return steps.map(namedStepLabel).join("; ");
}
function namedStepsByRating(map, f, inA, fixedFactors) {
  return namedStepsFromValues(ratingSetting(map, f, inA), inA, fixedFactors);
}
function abbTmSelectedLIndex(ir) {
  if (!ir || !isN(ir.factor)) return -1;
  let selected = 0;
  let diff = Infinity;
  ABB_TM_L_FACTORS.forEach((factor, index) => {
    const nextDiff = Math.abs(factor - ir.factor);
    if (nextDiff < diff) {
      selected = index;
      diff = nextDiff;
    }
  });
  return selected;
}
function namedStepSelectionByLimit(steps, limit) {
  if (!steps || !steps.length) return null;
  let selected = null;
  steps.forEach((step, index) => {
    if (step.value <= limit && (!selected || step.value > selected.step.value))
      selected = { step, index };
  });
  if (selected) return selected;
  return { error: true, step: steps[0], index: 0, limit };
}
function fixedI3Text(value, inA) {
  const factor = Number(value) / Number(inA);
  return `Fast I3 (${fmtNamedFactor(factor)} × In) = ${fmtAUnit(value)}`;
}
function settingValues(raw, f, inA, fallback = []) {
  if (!raw) return fallback;
  if (Array.isArray(raw)) return raw;
  if (typeof raw === "object")
    return (
      raw[`${f.frame}|${inA}`] ??
      raw[f.frame] ??
      raw[String(inA)] ??
      raw.default ??
      fallback
    );
  return fallback;
}
function choiceValue(values, stateKey) {
  if (!values || !values.length || !values.every(isN)) {
    st[stateKey] = "";
    return null;
  }
  const valid = values.find((value) => String(value) === st[stateKey]);
  if (valid !== undefined) return valid;
  const lowest = values.reduce((min, value) =>
    Number(value) < Number(min) ? value : min,
  );
  st[stateKey] = String(lowest);
  return lowest;
}
function renderNumericChoiceControls(
  panelId,
  selectId,
  infoId,
  stateKey,
  values,
  formatter,
  infoText = "",
) {
  const panel = document.getElementById(panelId),
    select = document.getElementById(selectId),
    info = document.getElementById(infoId);
  const numeric = values && values.every(isN) ? values : [];
  const selected = choiceValue(numeric, stateKey);
  if (!panel || !select) return selected;
  panel.classList.toggle("hidden", numeric.length < 2);
  if (numeric.length < 2) {
    select.innerHTML = "";
    if (info) info.textContent = "";
    return selected;
  }
  select.innerHTML = numeric
    .map((value) => {
      const raw = String(value);
      return `<option value="${raw}" ${raw === st[stateKey] ? "selected" : ""}>${formatter(value)}</option>`;
    })
    .join("");
  select.value = st[stateKey];
  if (info) info.textContent = infoText;
  return selected;
}
function secondsFmt(value) {
  return `${fmt(value)}s`;
}
function tsdSetting(raw, f, inA) {
  if (!raw) return null;
  if (raw.options || raw.fixed || raw.summary) return raw;
  if (typeof raw === "object")
    return (
      raw[`${f.frame}|${inA}`] ??
      raw[f.frame] ??
      raw[String(inA)] ??
      raw.default ??
      null
    );
  return null;
}
function resetTsd() {
  st.tsdChoice = "";
}
function renderTsdControls(cfg) {
  const panel = document.getElementById("tsdPanel"),
    select = document.getElementById("tsdChoice"),
    info = document.getElementById("tsdInfo");
  if (!panel || !select) return null;
  const options = cfg && Array.isArray(cfg.options) ? cfg.options : [];
  panel.classList.toggle("hidden", !options.length);
  if (!options.length) {
    select.innerHTML = "";
    if (info) info.textContent = "";
    resetTsd();
    return null;
  }
  if (!options.some((option) => option.value === st.tsdChoice))
    st.tsdChoice = options[0].value;
  select.innerHTML = [
    ...options.map(
      (option) =>
        `<option value="${option.value}" ${option.value === st.tsdChoice ? "selected" : ""}>${option.label}</option>`,
    ),
  ].join("");
  select.value = st.tsdChoice;
  if (info) info.textContent = cfg.summary || "";
  return options.find((option) => option.value === st.tsdChoice) || null;
}
function renderTsdRow(cfg, selected, label = "tsd") {
  if (!cfg) return null;
  if (cfg.fixed)
    return {
      row: `<tr><td>${label}</td><td>Fast${cfg.reference ? `; ref. ${cfg.reference}` : ""}</td><td>${cfg.fixed}</td></tr>`,
      output: `${label}: ${cfg.fixed}`,
    };
  if (!cfg.options || !cfg.options.length) return null;
  const detail = `${cfg.summary || "Dokumenterede producentvalg"}${
    cfg.reference ? `; ref. ${cfg.reference}` : ""
  }`;
  const value = selected ? selected.label : `Vælg dokumenteret ${label}`;
  return {
    row: `<tr><td>${label}</td><td>${detail}</td><td>${value}</td></tr>`,
    output: `${label}: ${value}`,
  };
}
function renderSiModeControls(r) {
  const panel = document.getElementById("siModePanel"),
    select = document.getElementById("siModeChoice"),
    info = document.getElementById("siModeInfo"),
    active = !!r.shortCircuitSelector;
  if (!panel || !select) return "";
  panel.classList.toggle("hidden", !active);
  if (!active) {
    st.siMode = "";
    select.innerHTML = "";
    if (info) info.textContent = "";
    return "";
  }
  if (!["S", "I"].includes(st.siMode)) st.siMode = "";
  select.innerHTML = [
    '<option value="">Vælg S eller I</option>',
    '<option value="S">S - selektiv kortslutning (I2/t2)</option>',
    '<option value="I">I - øjeblikkelig kortslutning (I3)</option>',
  ].join("");
  select.value = st.siMode;
  if (info)
    info.textContent =
      "Fysisk S/I DIP-switch: ABB tillader kun én af funktionerne ad gangen.";
  return st.siMode;
}
function renderEarthFaultControls(cfg, f, inA, lbl) {
  const panel = document.getElementById("gPanel"),
    select = document.getElementById("gChoice"),
    info = document.getElementById("gInfo"),
    timePanel = document.getElementById("tgPanel"),
    timeSelect = document.getElementById("tgChoice"),
    timeInfo = document.getElementById("tgInfo"),
    factors = cfg ? settingValues(cfg.factors, f, inA) : [];
  if (!panel || !select || !timePanel || !timeSelect) return null;
  panel.classList.toggle("hidden", !factors.length);
  if (!factors.length) {
    st.gChoice = "";
    st.tgChoice = "";
    select.innerHTML = "";
    timeSelect.innerHTML = "";
    timePanel.classList.add("hidden");
    if (info) info.textContent = "";
    if (timeInfo) timeInfo.textContent = "";
    return null;
  }
  const validChoices = ["OFF", ...factors.map(String)];
  if (!validChoices.includes(st.gChoice)) st.gChoice = "";
  select.innerHTML = [
    `<option value="">Vælg ${lbl.earth}</option>`,
    '<option value="OFF">OFF</option>',
    ...factors.map(
      (factor) =>
        `<option value="${factor}">${fmt(factor)} × In = ${fmtA(factor * inA)}</option>`,
    ),
  ].join("");
  select.value = st.gChoice;
  if (info)
    info.textContent = `${cfg.method}; G er indbygget jordfejlsbeskyttelse, ikke RCD.`;
  const timeCfg = cfg && tsdSetting(cfg.time, f, inA);
  const options = timeCfg && Array.isArray(timeCfg.options) ? timeCfg.options : [];
  const enabled = st.gChoice !== "" && st.gChoice !== "OFF" && options.length;
  timePanel.classList.toggle("hidden", !enabled);
  if (!enabled) {
    st.tgChoice = "";
    timeSelect.innerHTML = "";
    if (timeInfo) timeInfo.textContent = "";
    return {
      factors,
      choice: st.gChoice,
      timeCfg,
      selectedTime: null,
    };
  }
  if (!options.some((option) => option.value === st.tgChoice)) st.tgChoice = "";
  timeSelect.innerHTML = [
    `<option value="">Vælg ${lbl.earthTime}</option>`,
    ...options.map(
      (option) =>
        `<option value="${option.value}">${option.label}</option>`,
    ),
  ].join("");
  timeSelect.value = st.tgChoice;
  if (timeInfo) timeInfo.textContent = timeCfg.summary || "";
  return {
    factors,
    choice: st.gChoice,
    timeCfg,
    selectedTime: options.find((option) => option.value === st.tgChoice) || null,
  };
}
function renderDipThresholdControl(
  panelId,
  selectId,
  infoId,
  stateKey,
  label,
  values,
  base,
  limit,
  automatic,
  active,
) {
  const panel = document.getElementById(panelId),
    select = document.getElementById(selectId),
    info = document.getElementById(infoId),
    numeric = active && values && values.every(isN) ? values : [];
  if (!panel || !select) return null;
  panel.classList.toggle("hidden", !numeric.length);
  if (!numeric.length) {
    st[stateKey] = "";
    select.innerHTML = "";
    if (info) info.textContent = "";
    return null;
  }
  const permitted = numeric.filter((factor) => factor * base <= limit);
  const valid = ["AUTO", "OFF", ...permitted.map(String)];
  if (!valid.includes(st[stateKey])) st[stateKey] = "AUTO";
  const automaticLabel =
    automatic && !automatic.error && !automatic.verify
      ? `Automatisk beregnet: ${fmt(automatic.factor)} × In = ${fmtA(automatic.value)}`
      : "Automatisk beregnet";
  select.innerHTML = [
    `<option value="AUTO">${automaticLabel}</option>`,
    '<option value="OFF">OFF</option>',
    ...permitted.map(
      (factor) =>
        `<option value="${factor}">${fmt(factor)} × In = ${fmtA(factor * base)}</option>`,
    ),
  ].join("");
  select.value = st[stateKey];
  if (info)
    info.textContent =
      "Fysisk DIP-switch. Kun trin inden for den beregnede Ik-grænse kan vælges manuelt.";
  const automaticFactor =
    automatic &&
    !automatic.error &&
    !automatic.verify &&
    isN(automatic.factor)
      ? automatic.factor
      : null;
  return {
    choice: st[stateKey],
    factor:
      st[stateKey] === "AUTO"
        ? automaticFactor
        : st[stateKey] === "OFF"
          ? null
          : Number(st[stateKey]),
  };
}
function resetDipSelections() {
  st.siMode = "";
  st.i2Choice = "";
  st.i3Choice = "";
  st.gChoice = "";
  st.tgChoice = "";
}
function nsxmFrameNamingUncertain(s, r, inA) {
  return s.brand === "Schneider Electric" && s.series === "ComPacT NSXm" &&
    ["TM-D", "MicroLogic 4.1"].includes(r.name) && inA <= 100;
}
function nsxAdvanced40NeutralUncertain(s, r, inA, poles) {
  return s.series === "ComPacT NSX" && poles === "4P" && inA === 40 &&
    ["MicroLogic 5.2 E", "MicroLogic 6.2 E"].includes(r.name);
}
function nsxFineRangeUncertain(s, r, inA) {
  return s.series === "ComPacT NSX" && [40, 160].includes(inA) &&
    ["MicroLogic 5.2 E", "MicroLogic 6.2 E", "MicroLogic Vigi 7.2 E-AL"].includes(r.name);
}
function abbXt6630TimeUncertain(s, f, r, inA) {
  return s.brand === "ABB" && s.series === "Tmax XT" && f.frame === "XT6" && inA === 630 &&
    ["Ekip Dip LSI", "Ekip Dip LSIG"].includes(r.name);
}
function documentationMissingForCurrentSelection() {
  const r = R();
  const missing = [...(st.documentationIssues || [])];
  if (nsxDialUncertain(S(), r, rating()))
    missing.push("MicroLogic Ir-drejeknappens fysiske trin er modstridende i producentkilderne; identificér relæet.");
  if (nsxFineRangeUncertain(S(), r, rating()))
    missing.push("MicroLogic 40/160 A: Ir-finjusteringens gyldige trin og nedre grænse er ikke fuldt verificeret.");
  if (abbXt6630TimeUncertain(S(), F(), r, rating()))
    missing.push("XT6 630 A: bryderudførelse og t1 MAX er ikke identificeret; kontrollér det konkrete produkt.");
  if (S().series === "ComPacT NSX" && r.name === "MicroLogic Vigi 7.2 E-AL" && rating() === 40)
    missing.push("Vigi 7.2 E-AL 40 A: kontrollér den konkrete relævariant og alle indstillinger; 3P er ikke entydigt dokumenteret.");
  if (S().series === "ComPacT NSX" && r.name === "MicroLogic Vigi 7.3 E" && rating() === 570)
    missing.push("Nedre grænse for Ir-finjustering på Vigi 7.3 E 570 A er ikke verificeret.");
  if (nsCapacityUncertain(S(), F(), C()))
    missing.push("ComPacT NS brydervariant og Icu ved 415 V er ikke entydigt identificeret.");
  if (S().brand === "Siemens" && S().series === "3WA" && F().frame === "3WA13 Size 3" && C()[0] === "E")
    missing.push("3WA13 E Icu ved 415 V er ikke entydig i producentkilderne; identificér den konkrete variant.");
  if (S().brand === "Siemens" && S().series === "3WL" && F().frame === "3WL Size III" && C()[0] === "B")
    missing.push("3WL Size III klasse B og Icu ved 415 V er ikke entydigt identificeret.");
  if (S().series === "MasterPact MTZ" && r.name === "MicroLogic X")
    missing.push("MicroLogic X-variant og dens fulde beskyttelsesfunktioner er ikke identificeret.");
  if (S().brand === "Siemens" && S().series === "3WA")
    missing.push("3WA Icw/Ics-graenser og fulde beskyttelsesindstillinger er ikke identificeret.");
  if (S().brand === "Siemens" && S().series === "3WL")
    missing.push("3WL udløserversion, neutral/G og fulde produktgrænser er ikke afklaret.");
  if (S().brand === "Siemens" && S().series === "3VA")
    missing.push("3VA neutral, relæfunktioner og fysisk udløserversion er ikke fuldt identificeret.");
  if (S().brand === "Siemens" && S().series === "3VA" && F().frame === "3VA25 1000" && r.name === "ETU850 LSI")
    missing.push("3VA25 ETU850: producentkilderne er uenige om varianten; kontrollér produktnummer og eventuel G-beskyttelse.");
  if (S().series === "ComPacT NSXm" && P() === "4P")
    missing.push(r.name === "MicroLogic 4.1" ? "NSXm frame- og produktvariant er ikke entydigt identificeret i producentkilderne." : "Neutralbeskyttelse for NSXm 4P er ikke identificeret.");
  if (nsxmFrameNamingUncertain(S(), r, rating()))
    missing.push("NSXm framebetegnelsen er forskellig i producentkilderne; identificér det konkrete produkt og kontrollér dokumentationen.");
  if (S().series === "ComPacT NSXm" && r.name === "MicroLogic 4.1" &&
      (!st.rcdEnabled || st.rcdDevice !== 0 || st.rcdType === 0))
    missing.push("Vælg den fysiske fejlstrømstype A eller AC og dens indstillinger.");
  if (S().series === "ComPacT NSX" && r.name === "TM-D" && P() === "4P")
    missing.push("Neutralbeskyttelse for NSX TM-D 4P er ikke identificeret.");
  if (S().series === "ComPacT NSX" && r.name === "MicroLogic Vigi 4.2" && rating() === 40 && P() === "4P")
    missing.push("Vigi 4.2 40 A: producentkilderne er uenige om 50 % neutral; identificér og kontrollér den konkrete relæfront.");
  if (nsxAdvanced40NeutralUncertain(S(), r, rating(), P()))
    missing.push("MicroLogic 5.2/6.2 40 A: producentkilderne er uenige om 50 % neutral; kontrollér det konkrete relæ hos Schneider.");
  if (S().brand === "ABB" && S().series === "Tmax XT" && ["TMD", "TMA"].includes(r.name) && P() === "4P")
    missing.push("Neutralbeskyttelse for ABB TMD/TMA 4P er ikke identificeret.");
  if (S().brand === "ABB" && S().series === "Tmax XT" &&
      ((F().frame === "XT7" && ["Ekip Dip LS/I", "Ekip Dip LIG", "Ekip Dip LSI", "Ekip Dip LSIG"].includes(r.name)) ||
       (F().frame === "XT5" && ["Ekip Dip LSI", "Ekip Dip LSIG"].includes(r.name))))
    missing.push("ABB rating plug: faktisk In, plugtype og kompatibilitet er ikke identificeret i appen.");
  if (S().brand === "ABB" && (S().series === "Emax 2" || (S().series === "Tmax XT" && ["Ekip Touch", "Ekip Hi-Touch"].includes(r.name))))
    missing.push("ABB relævariant, aktive beskyttelsesfunktioner, neutral og eventuel G er ikke fuldt identificeret.");
  if (S().series === "ComPacT NSX" && r.irDialPreset && P() === "4P")
    missing.push("Neutralbeskyttelse for MicroLogic 5/6/7 er ikke fuldt modelleret; OSN og fysisk udførelse skal kontrolleres.");
  if (S().series === "ComPacT NSX" && P() === "3P" && /^MicroLogic [56]\./.test(r.name))
    missing.push("Mulig ekstern neutraltransformer og neutralbeskyttelse for MicroLogic 5/6 3P er ikke identificeret.");
  if (S().series === "ComPacT NSX" && /^MicroLogic 6\./.test(r.name))
    missing.push("Ig/tg jordfejlsbeskyttelse er ikke modelleret.");
  if (S().series === "ComPacT NS" && !nsPlugConfirmation.confirmed)
    missing.push("Bekræft den faktisk monterede rating-plug.");
  if (S().series === "ComPacT NS" && P() === "4P")
    missing.push("Neutralbeskyttelse for NS 4P er ikke identificeret.");
  if (S().series === "ComPacT NS" && P() === "3P" && ["MicroLogic 5.0", "MicroLogic 6.0", "MicroLogic 7.0"].includes(r.name))
    missing.push("NS 3P: P-varianten kan have ekstern neutralføler; relævariant, føler og neutralindstillinger er ikke identificeret.");
  if (S().series === "ComPacT NS" && r.name === "MicroLogic 6.0")
    missing.push("Ig/tg jordfejlsbeskyttelse er ikke modelleret.");
  if (S().series === "ComPacT NS" && r.name === "MicroLogic 7.0")
    missing.push("Fejlstrømsfunktion og ekstern sensor er ikke modelleret.");
  if (S().series === "ComPacT NS" && ["MicroLogic 5.0", "MicroLogic 6.0"].includes(r.name))
    missing.push("Ii-trin og OFF afhænger af den ikke identificerede MicroLogic-variant.");
  if (S().series === "ComPacT NS" && ["MicroLogic 5.0", "MicroLogic 6.0", "MicroLogic 7.0"].includes(r.name))
    missing.push("MicroLogic-varianten er ikke identificeret; P-varianten har yderligere Ir-finjustering samt tr- og Isd-trin. IDMTL deaktiverer neutralens overbelastningsbeskyttelse.");
  if (S().series === "ComPacT NS" && ["MicroLogic 5.0", "MicroLogic 6.0", "MicroLogic 7.0"].includes(r.name))
    missing.push("P-variantens langtidsoverstrømskurve og øvrige beskyttelsesfunktioner er ikke identificeret.");
  if (["MicroLogic Vigi 4.2", "MicroLogic Vigi 4.3", "MicroLogic Vigi 7.2 E-AL", "MicroLogic Vigi 7.3 E"].includes(r.name) && !st.rcdEnabled)
    missing.push("Vælg den faktiske indstilling for den indbyggede fejlstrømsfunktion, inklusive eventuel OFF.");
  if (r.residualCurrent?.alarmOnly && st.rcdEnabled && st.rcdDevice !== 0)
    missing.push("Den indbyggede fejlstrømsalarm skal indstilles særskilt.");
  if (r.shortCircuitSelector && !st.siMode)
    missing.push("Vælg S eller I med S/I DIP-switchen.");
  if (r.earthFault && !st.gChoice) missing.push("Vælg I4 eller OFF.");
  if (r.earthFault && st.gChoice && st.gChoice !== "OFF" && !st.tgChoice)
    missing.push("Vælg t4 for den aktive I4-indstilling.");
  return missing;
}

const abbXT2Panel={key:"",confirmed:false,neutral:""};
const nsPlugConfirmation = { key: "", confirmed: false };
const nsxNeutralState = { key: "", value: "" };
function renderNsxNeutralControl(s, f, r, inA, poles) {
  const panel = $("nsxNeutralPanel");
  const choice = $("nsxNeutralChoice");
  const isNsx = s.series === "ComPacT NSX" &&
    ["MicroLogic 2.2", "MicroLogic 2.3", "MicroLogic Vigi 4.2", "MicroLogic Vigi 4.3"].includes(r.name);
  const isNsxm = s.series === "ComPacT NSXm" && r.name === "MicroLogic 4.1";
  const isAdvanced = s.series === "ComPacT NSX" && !!r.irDialPreset;
  const eligible = poles === "4P" && (isNsx || isNsxm || isAdvanced);
  const key = [s.brand, s.series, f.frame, r.name, inA, poles].join("|");
  if (key !== nsxNeutralState.key) {
    nsxNeutralState.key = key;
    nsxNeutralState.value = "";
  }
  const halfUncertain = eligible && nsxAdvanced40NeutralUncertain(s, r, inA, poles);
  const halfUnavailable = eligible && ((r.name === "MicroLogic Vigi 4.2" && inA === 40) || (isNsxm && inA < 100) || (isAdvanced && r.name.includes("Vigi 7.") && inA === 40));
  const halfOption = choice.querySelector('option[value="half"]');
  halfOption.disabled = halfUnavailable || halfUncertain;
  halfOption.hidden = halfUnavailable;
  const osnOption = choice.querySelector('option[value="osn"]');
  osnOption.disabled = !isAdvanced;
  osnOption.hidden = !isAdvanced;
  choice.querySelector('option[value="off"]').textContent = isAdvanced ? "OFF" : "4P 3D - OFF";
  halfOption.textContent = halfUncertain ? "50 % - uafklaret" : isAdvanced ? "50 % af faseindstillinger" : "3D + N/2 - 50 %";
  choice.querySelector('option[value="full"]').textContent = isAdvanced ? "100 % af faseindstillinger" : "4P 4D - 100 %";
  if ((halfUnavailable || halfUncertain) && nsxNeutralState.value === "half") nsxNeutralState.value = "";
  panel.classList.toggle("hidden", !eligible);
  choice.value = nsxNeutralState.value;
  return eligible ? nsxNeutralState.value : null;
}
function renderDipSwitchGuide({s,f,r,inA,ir,selectedTr,i2Dip,i3Dip,selectedTsd}) {
  const box=document.getElementById("dipSwitchGuide"),ctrl=document.getElementById("abbXT2PanelControls");
  if(!box||!ctrl)return;
  const eligible=s.brand==="ABB"&&f.frame==="XT2"&&r.name==="Ekip Dip LSI"&&inA===100&&P()==="4P";
  const key=[s.brand,f.frame,r.name,inA,P()].join("|");
  if(abbXT2Panel.key!==key){abbXT2Panel.key=key;abbXT2Panel.confirmed=false;abbXT2Panel.neutral="";}
  ctrl.classList.toggle("hidden",!eligible);
  box.replaceChildren();box.classList.add("hidden");
  if(!eligible)return;
  document.getElementById("abbXT2Confirmed").checked=abbXT2Panel.confirmed;
  document.getElementById("abbXT2Neutral").value=abbXT2Panel.neutral;
  const eq=(x,y)=>Number.isFinite(x)&&Math.abs(x-y)<0.000001;
  const example=eq(ir?.factor,0.8)&&i2Dip&&i2Dip.choice!=="OFF"&&eq(i2Dip.factor,3)
    &&i3Dip&&i3Dip.choice!=="OFF"&&eq(i3Dip.factor,7)
    &&[3,12,36,60].includes(Number(selectedTr))
    &&selectedTsd&&String(selectedTsd.label).includes("0,1 s")
    &&String(selectedTsd.label).includes("I²t ON")
    &&!(st.documentationIssues||[]).length;
  if(!example||!abbXT2Panel.confirmed||!["on100","on50"].includes(abbXT2Panel.neutral))return;
  const timeCodes={3:["down","down"],12:["down","up"],36:["up","down"],60:["up","up"]};
  const t1=timeCodes[Number(selectedTr)];
  if(!t1)return;
  const contacts=[
    ["N1","ON","up"],["N2","100/50",abbXT2Panel.neutral==="on100"?"up":"down"],
    ["L1","0,02","down"],["L2","0,04","down"],["L3","0,08","up"],["L4","0,16","down"],["L5","0,32","up"],
    ["T1a","t1",t1[0]],["T1b","t1",t1[1]],
    ["S1","1","up"],["S2","1,5","down"],["S3","2","up"],["S4","5,5","down"],
    ["T2a","t2","down"],["T2b","t2","up"],["C1","I²t","up"],
    ["I3a","1","down"],["I3b","1,5","up"],["I3c","2","down"],["I3d","5,5","up"]
  ];
  const xs=[20,64,134,173,212,251,290,337,376,453,492,531,570,627,666,713,791,830,869,908];
  const cells=contacts.map(([id,name,pos],i)=>{
    const x=xs[i],y=pos==="up"?113:151;
    return `<g data-contact="${id}" data-position="${pos}"><text x="${x+12}" y="104" text-anchor="middle" font-size="12" fill="#152d29">${name}</text><rect x="${x}" y="110" width="24" height="70" rx="2" fill="#f3f5f4" stroke="#2b4741" stroke-width="2"/><rect x="${x+3}" y="${y}" width="18" height="26" rx="1" fill="#1e6f50"/><text x="${x+12}" y="198" text-anchor="middle" font-size="10" fill="#152d29">${id}</text></g>`;
  }).join("");
  const neutralText=abbXT2Panel.neutral==="on100"?"ON / 100 %":"ON / 50 %";
  box.innerHTML=`<h3>ABB XT2 LSI – teknisk kontrolillustration</h3>
    <p class="abbXT2Notice"><strong>IKKE EN FYSISK INDSTILLINGSANVISNING.</strong> Kun ABB's dokumenterede eksempel visualiseres. Verificér frontrevision og kontakter i fabrikantens instruktion før fysisk indstilling.</p>
    <div class="abbXT2Scroll" role="region" aria-label="ABB kontaktillustration, rul vandret" tabindex="0">
      <svg viewBox="0 0 980 230" role="img" aria-label="Kontrolillustration, ikke installationsanvisning">
      <rect x="1" y="1" width="978" height="228" fill="#dbe4e0" stroke="#56766c" stroke-width="2"/>
      <text x="14" y="25" font-size="16" font-family="Arial" font-weight="bold" fill="#a13416">KUN TEST – IKKE TIL FYSISK INDSTILLING</text>
      <g font-family="Arial" font-size="18" fill="#102b23" font-weight="bold">
      <text x="19" y="72">N · ${neutralText}</text><text x="135" y="72">L / I1 80 A · t1 ${Number(selectedTr)} s</text>
      <text x="454" y="72">S / I2 300 A</text><text x="793" y="72">I / I3 700 A</text></g>
      <g stroke="#648477" stroke-width="2"><path d="M119 60V211 M434 60V211 M774 60V211"/></g>${cells}</svg>
    </div>
    <p class="abbXT2Foot">Kilde: <a href="https://library.e.abb.com/public/10de90d3f23f480e9047a6f477d88ed0/1SDH000721R0510.pdf" target="_blank" rel="noopener noreferrer">ABB 1SDH000721R0510, fig. 3–8</a>. Rækkefølgen støttes af ABB's LSI-foto af In 160 A; den konkrete IEC 100 A-revision er endnu ikke identificeret. Kontakterne indgår ikke i Kopiér-resultatet.</p>`;
  box.classList.remove("hidden");
}
function renderDocumentationStatus() {
  const warning = document.getElementById("documentationWarning"),
    copy = document.getElementById("copy"),
    missing = documentationMissingForCurrentSelection(),
    complete = !missing.length;
  if (warning) {
    warning.classList.toggle("hidden", complete);
    warning.textContent = complete ? "" : `Dokumentation kan ikke kopieres: ${missing.join(" ")}`;
  }
  if (copy) {
    copy.disabled = !complete;
    copy.title = complete ? "Kopiér dokumentation" : missing.join(" ");
  }
  return complete;
}
function resetResidual() {
  st.rcdEnabled = false;
  st.rcdDevice = 0;
  st.rcdSensitivity = 0;
  st.rcdType = 0;
  st.rcdDelay = 0;
}
function residualValues(raw, f, inA) {
  return settingValues(raw, f, inA, []).filter((x) => x !== undefined && x !== null);
}
function residualModules(s, f, c, r, inA) {
  return (s.rcdModules || []).filter((m) => {
    if (m.frames && !m.frames.includes(f.frame)) return false;
    if (m.relayNames && !m.relayNames.includes(r.name)) return false;
    if (m.excludedClasses && m.excludedClasses.includes(c[0])) return false;
    if (m.maxRating && inA > m.maxRating) return false;
    return true;
  });
}
function residualOptions(s, f, c, r, inA) {
  const options = [];
  if (r.residualCurrent) options.push(r.residualCurrent);
  residualModules(s, f, c, r, inA).forEach((m) => options.push(m));
  return options;
}
function setWrap(id, visible) {
  const el = document.getElementById(id);
  if (el) el.classList.toggle("hidden", !visible);
}
function renderResidualControls(s, f, c, r, inA) {
  const btn = document.getElementById("rcdToggle"),
    panel = document.getElementById("rcdPanel"),
    status = document.getElementById("rcdStatus");
  if (!btn || !panel) return null;
  const options = residualOptions(s, f, c, r, inA);
  const supported = options.length > 0;
  const integratedSupported =
    supported && r.residualCurrent && (r.residualCurrent.kind || "integrated") === "integrated";
  const integratedAlarm = !!r.residualCurrent?.alarmOnly;
  btn.disabled = !supported;
  btn.style.opacity = supported ? "1" : "0.45";
  btn.style.cursor = supported ? "pointer" : "not-allowed";
  btn.setAttribute("role", "switch");
  btn.setAttribute("aria-checked", supported && st.rcdEnabled ? "true" : "false");
  btn.textContent = integratedAlarm
    ? st.rcdEnabled ? "Fravælg fejlstrømsalarm" : "Indstil fejlstrømsalarm"
    : integratedSupported
    ? st.rcdEnabled
      ? "Fravælg fejlstrømsbeskyttelse"
      : "Anvend fejlstrømsbeskyttelse"
    : st.rcdEnabled
      ? "Fjern fejlstrømsbeskyttelse"
      : "Tilføj fejlstrømsbeskyttelse";
  if (status) {
    status.classList.remove("hidden");
    status.innerHTML = integratedAlarm
      ? `<strong>Fejlstrømsalarm</strong><br>Kun alarm, ingen automatisk udkobling ved fejlstrøm.${st.rcdEnabled ? " Indstilling valgt." : " Indstilling mangler."}`
      : supported
      ? `<strong>Fejlstrømsbeskyttelse</strong><br>${
          st.rcdEnabled
            ? "Fejlstrømsbeskyttelse valgt til anvendelse"
            : integratedSupported
              ? "Relæet understøtter integreret fejlstrømsbeskyttelse - ikke valgt"
              : "Fejlstrømsbeskyttelse ikke valgt"
        }`
      : "<strong>Fejlstrømsbeskyttelse</strong><br>Ikke understøttet for valgt bryder/relæ";
  }
  if (!supported) {
    resetResidual();
    panel.classList.add("hidden");
    ["rcdDevice", "rcdSensitivity", "rcdType", "rcdDelay"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = "";
    });
    return null;
  }
  if (st.rcdDevice >= options.length) st.rcdDevice = 0;
  panel.classList.toggle("hidden", !st.rcdEnabled);
  if (!st.rcdEnabled) return null;
  fillIdx(
    "rcdDevice",
    options.map((o) => o.device),
    st.rcdDevice,
  );
  const option = options[st.rcdDevice] || options[0];
  let types = residualValues(option.types, f, inA);
  if (st.rcdType >= types.length) st.rcdType = 0;
  const selectedType = types[st.rcdType];
  if (status && option.sensitivityByType && selectedType === "AC")
    status.innerHTML += "<br>500 mA for type AC er uafklaret mellem producentkilder. Kontrollér det konkrete produktdatablad.";
  const sensitivities = option.sensitivityByType
    ? (option.sensitivityByType[selectedType] || [])
    : residualValues(option.sensitivities, f, inA);
  if (st.rcdSensitivity >= sensitivities.length) st.rcdSensitivity = 0;
  const sensitivity = sensitivities[st.rcdSensitivity];
  if (option.typeBySensitivity) {
    types = [option.typeBySensitivity[sensitivity] || "A"];
    st.rcdType = 0;
  }
  const delays = option.sensitivityByType && !sensitivity ? [] :
    option.instantAt30mA && sensitivity === "OFF" ? [] :
    option.instantAt30mA && sensitivity === "30 mA" ? ["0 ms"] :
    residualValues(option.delays, f, inA);
  if (st.rcdDelay >= delays.length) st.rcdDelay = 0;
  setWrap("rcdSensitivityWrap", sensitivities.length > 0);
  setWrap("rcdTypeWrap", types.length > 0);
  setWrap("rcdDelayWrap", delays.length > 0);
  fillIdx("rcdSensitivity", sensitivities, st.rcdSensitivity);
  fillIdx("rcdType", types, st.rcdType);
  fillIdx("rcdDelay", delays, st.rcdDelay);
  return {
    kind: option.kind || "integrated",
    alarmOnly: !!option.alarmOnly,
    device: option.device,
    sensitivity,
    type: types[st.rcdType],
    delay: delays[st.rcdDelay],
    sourceNote: option.sourceNote,
  };
}

function labelsFor(s) {
  if (s.brand === "ABB")
    return {
      overload: "I1",
      time: "t1",
      short: "I2",
      shortTime: "t2",
      instant: "I3",
      magnetic: "I3",
      earth: "I4",
      earthTime: "t4",
    };
  return {
    overload: "Ir",
    time: "tr",
    short: "Isd",
    shortTime: "tsd",
    instant: "Ii",
    magnetic: "Ii",
    earth: "Ig",
    earthTime: "tg",
  };
}
function relaySupportsSelection(relay, f, inA, poles) {
  const supportedRatings = relay.ratingsByFrame && relay.ratingsByFrame[f.frame];
  return (
    (!relay.frames || relay.frames.includes(f.frame)) &&
    (!supportedRatings || supportedRatings.includes(inA)) &&
    (!relay.poles || relay.poles.includes(poles))
  );
}
function hasRequiredFunctions(candidate, selected) {
  const required = selected.functions || [];
  const available = candidate.functions || [];
  return required.every((fn) => available.includes(fn));
}
function ekipDipAlternativeSuggestion(s, f, r, inA, poles, desired, current) {
  if (
    s.brand !== "ABB" ||
    s.series !== "Tmax XT" ||
    !r.suggestionGroup ||
    !isN(desired) ||
    !current ||
    current.error ||
    current.verify ||
    !isN(current.value) ||
    Math.abs(current.value - desired) < 0.000001
  )
    return "";
  const candidates = relays().filter(
    (candidate) =>
      candidate.name !== r.name &&
      candidate.suggestionGroup === r.suggestionGroup &&
      relaySupportsSelection(candidate, f, inA, poles) &&
      hasRequiredFunctions(candidate, r),
  );
  let better = null;
  for (const candidate of candidates) {
    const factors = settingValues(candidate.ir, f, inA, []);
    const alternative = best([inA], factors, desired);
    if (
      alternative.error ||
      alternative.verify ||
      !isN(alternative.value) ||
      alternative.value <= current.value + 0.000001
    )
      continue;
    if (
      !better ||
      alternative.value > better.result.value + 0.000001 ||
      (Math.abs(alternative.value - better.result.value) < 0.000001 &&
        candidate.name < better.relay.name)
    )
      better = { relay: candidate, result: alternative };
  }
  if (!better) return "";
  const alternativeText =
    Math.abs(better.result.value - desired) < 0.000001
      ? `kan indstilles til præcis ${fmtA(desired)}`
      : `kan indstilles til ${fmtA(better.result.value)}`;
  return `Forslag: ${better.relay.name} ${alternativeText}. Det valgte ${r.name}-relæ kan kun indstilles til ${fmtA(current.value)}.`;
}
function renderRelaySuggestion(s, f, r, inA, poles, desired, current) {
  const el = document.getElementById("relaySuggestion");
  if (!el) return;
  const message = ekipDipAlternativeSuggestion(s, f, r, inA, poles, desired, current);
  el.classList.toggle("hidden", !message);
  el.textContent = message;
}
function deviceLabel(s) {
  return (s.brand === "Schneider Electric" && s.series === "MasterPact MTZ") ||
    (s.brand === "Siemens" && (s.series === "3WA" || s.series === "3WL"))
    ? "Luftafbryder"
    : "Maksimalafbryder";
}

const BACKUP_415V = {};
const SCHNEIDER_BACKUP_415_TABLES = [
  {
    "source": "Schneider Electric LVPED318033EN Selectivity, Cascading and Coordination Guide 2025, p. A-194, table \"Cascading - Upstream: ComPacT NSXm, NSX100 - Ue: 380-415 V AC\".",
    "columns": [
      {
        "series": "ComPacT NSXm",
        "frames": [
          "NSXm63",
          "NSXm160"
        ],
        "cls": "E"
      },
      {
        "series": "ComPacT NSXm",
        "frames": [
          "NSXm63",
          "NSXm160"
        ],
        "cls": "B"
      },
      {
        "series": "ComPacT NSXm",
        "frames": [
          "NSXm63",
          "NSXm160"
        ],
        "cls": "F"
      },
      {
        "series": "ComPacT NSXm",
        "frames": [
          "NSXm63",
          "NSXm160"
        ],
        "cls": "N"
      },
      {
        "series": "ComPacT NSXm",
        "frames": [
          "NSXm63",
          "NSXm160"
        ],
        "cls": "H"
      },
      {
        "series": "ComPacT NSX",
        "frame": "NSX100",
        "cls": "B"
      },
      {
        "series": "ComPacT NSX",
        "frame": "NSX100",
        "cls": "F"
      },
      {
        "series": "ComPacT NSX",
        "frame": "NSX100",
        "cls": "N"
      },
      {
        "series": "ComPacT NSX",
        "frame": "NSX100",
        "cls": "H"
      },
      {
        "series": "ComPacT NSX",
        "frame": "NSX100",
        "cls": "S"
      },
      {
        "series": "ComPacT NSX",
        "frame": "NSX100",
        "cls": "L"
      }
    ],
    "rows": [
      [
        "iC40",
        "2-40",
        "6/4500",
        [
          "10",
          "10",
          "10",
          "10",
          "10",
          "10",
          "10",
          "10",
          "10",
          "10",
          null
        ]
      ],
      [
        "iC40N",
        "2-16",
        "10/6000",
        [
          "16",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20"
        ]
      ],
      [
        "iCV40N",
        "6-16",
        "6000",
        [
          "16",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          null
        ]
      ],
      [
        "iC40H / iCV40H",
        "6-16",
        "10000",
        [
          "16",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20"
        ]
      ],
      [
        "iC60N",
        "0.5-40",
        "10",
        [
          "16",
          "20",
          "25",
          "30",
          "30",
          "20",
          "25",
          "30",
          "30",
          "30",
          "30"
        ]
      ],
      [
        "iC60H",
        "0.5-40",
        "15",
        [
          "16",
          "25",
          "36",
          "36",
          "36",
          "25",
          "36",
          "40",
          "40",
          "40",
          null
        ]
      ],
      [
        "iC60L",
        "0.5-25",
        "25",
        [
          null,
          null,
          "36",
          "36",
          "36",
          null,
          "36",
          "40",
          "40",
          "40",
          "40"
        ]
      ],
      [
        "iC60 RCBO 2P/3P 400V",
        "10-32",
        "6000",
        [
          "16",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20"
        ]
      ],
      [
        "iC60 RCBO 2P/3P (PN) 230V",
        "10-32",
        "10000",
        [
          "16",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20"
        ]
      ],
      [
        "iC60N RCBO (VD)",
        "6-20",
        "6000",
        [
          "16",
          "20",
          "25",
          "30",
          "30",
          "20",
          "25",
          "30",
          "30",
          "30",
          "30"
        ]
      ],
      [
        "iC60H RCBO (VD)",
        "6-20",
        "10000",
        [
          "16",
          "25",
          "36",
          "36",
          "36",
          "25",
          "36",
          "40",
          "40",
          "40",
          "40"
        ]
      ],
      [
        "iC60H2 RCBO (VD)",
        "10-20",
        "10000",
        [
          "16",
          "25",
          "36",
          "36",
          "36",
          "25",
          "36",
          "40",
          "40",
          "40",
          "40"
        ]
      ],
      [
        "C120N",
        "63-125",
        "10",
        [
          "16",
          "25",
          "25",
          "25",
          "25",
          "25",
          "25",
          "25",
          "25",
          "25",
          null
        ]
      ],
      [
        "C120H",
        "63-125",
        "15",
        [
          "16",
          "25",
          "25",
          "25",
          "25",
          "25",
          "25",
          "25",
          "25",
          "25",
          "25"
        ]
      ],
      [
        "NG125N",
        "10-125",
        "25",
        [
          null,
          null,
          "36",
          "36",
          "36",
          null,
          "36",
          "36",
          "36",
          "50",
          null
        ]
      ],
      [
        "NG125H",
        "10-125",
        "36",
        [
          null,
          null,
          null,
          "40",
          "50",
          null,
          null,
          "40",
          "50",
          "70",
          "100"
        ]
      ],
      [
        "NG125L",
        "10-80",
        "50",
        [
          null,
          null,
          null,
          null,
          "70",
          null,
          null,
          null,
          "70",
          "100",
          null
        ]
      ],
      [
        "NSXm E",
        "16-160",
        "16",
        [
          null,
          "25",
          "30",
          "30",
          "30",
          "25",
          "25",
          "30",
          "30",
          "30",
          "30"
        ]
      ],
      [
        "NSXm B",
        "16-160",
        "25",
        [
          null,
          null,
          "36",
          "36",
          "50",
          null,
          "36",
          "36",
          "50",
          "50",
          null
        ]
      ],
      [
        "NSXm F",
        "16-160",
        "36",
        [
          null,
          null,
          null,
          "50",
          "70",
          null,
          null,
          "50",
          "70",
          "70",
          "70"
        ]
      ],
      [
        "NSXm N",
        "16-160",
        "50",
        [
          null,
          null,
          null,
          null,
          "70",
          null,
          null,
          null,
          "70",
          "70",
          null
        ]
      ],
      [
        "NSX100 B",
        "16-100",
        "25",
        [
          null,
          null,
          null,
          null,
          null,
          null,
          "36",
          "36",
          "50",
          "50",
          null
        ]
      ],
      [
        "NSX100 F",
        "16-100",
        "36",
        [
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          "50",
          "70",
          "100",
          "150"
        ]
      ],
      [
        "NSX100 N",
        "16-100",
        "50",
        [
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          "70",
          "100",
          null
        ]
      ],
      [
        "NSX100 H",
        "16-100",
        "70",
        [
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          "100",
          "150"
        ]
      ]
    ]
  },
  {
    "source": "Schneider Electric LVPED318033EN Selectivity, Cascading and Coordination Guide 2025, p. A-195, table \"Cascading - Upstream: ComPacT NSX160, NSX250 - Ue: 380-415 V AC\".",
    "columns": [
      {
        "series": "ComPacT NSX",
        "frame": "NSX160",
        "cls": "B"
      },
      {
        "series": "ComPacT NSX",
        "frame": "NSX160",
        "cls": "F"
      },
      {
        "series": "ComPacT NSX",
        "frame": "NSX160",
        "cls": "N"
      },
      {
        "series": "ComPacT NSX",
        "frame": "NSX160",
        "cls": "H"
      },
      {
        "series": "ComPacT NSX",
        "frame": "NSX160",
        "cls": "S"
      },
      {
        "series": "ComPacT NSX",
        "frame": "NSX160",
        "cls": "L"
      },
      {
        "series": "ComPacT NSX",
        "frame": "NSX250",
        "cls": "B"
      },
      {
        "series": "ComPacT NSX",
        "frame": "NSX250",
        "cls": "F"
      },
      {
        "series": "ComPacT NSX",
        "frame": "NSX250",
        "cls": "N"
      },
      {
        "series": "ComPacT NSX",
        "frame": "NSX250",
        "cls": "H"
      },
      {
        "series": "ComPacT NSX",
        "frame": "NSX250",
        "cls": "S"
      },
      {
        "series": "ComPacT NSX",
        "frame": "NSX250",
        "cls": "L"
      }
    ],
    "rows": [
      [
        "iC40",
        "2-40",
        "6/4500",
        [
          "10",
          "10",
          "10",
          "10",
          "10",
          "10",
          "10",
          "10",
          "10",
          "10",
          "10",
          null
        ]
      ],
      [
        "iC40N",
        "2-16",
        "10/6000",
        [
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20"
        ]
      ],
      [
        "iCV40N",
        "6-16",
        "6000",
        [
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          null
        ]
      ],
      [
        "iC40H",
        "6-16",
        "10000",
        [
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20"
        ]
      ],
      [
        "iC60N",
        "0.5-40",
        "10",
        [
          "20",
          "25",
          "30",
          "30",
          "30",
          "30",
          "20",
          "25",
          "30",
          "30",
          "30",
          "30"
        ]
      ],
      [
        "iC60H",
        "0.5-40",
        "15",
        [
          "25",
          "36",
          "40",
          "40",
          "40",
          "40",
          "25",
          "30",
          "30",
          "30",
          "30",
          null
        ]
      ],
      [
        "iC60L",
        "0.5-25",
        "25",
        [
          "25",
          "36",
          "40",
          "40",
          "40",
          "40",
          "25",
          "30",
          "30",
          "30",
          "30",
          "30"
        ]
      ],
      [
        "iC60 RCBO 2P/3P 400V",
        "10-20",
        "6000",
        [
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20"
        ]
      ],
      [
        "iC60 RCBO 2P/3P (PN) 230V",
        "10-20",
        "10000",
        [
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20",
          "20"
        ]
      ],
      [
        "iC60N RCBO (VD)",
        "6-20",
        "6000",
        [
          "20",
          "25",
          "30",
          "30",
          "30",
          "30",
          "20",
          "25",
          "30",
          "30",
          "30",
          "30"
        ]
      ],
      [
        "iC60H RCBO (VD)",
        "6-20",
        "10000",
        [
          "25",
          "36",
          "40",
          "40",
          "40",
          "40",
          "25",
          "30",
          "30",
          "30",
          "30",
          "30"
        ]
      ],
      [
        "iC60H2 RCBO (VD)",
        "6-20",
        "10000",
        [
          "25",
          "36",
          "40",
          "40",
          "40",
          "40",
          "25",
          "30",
          "30",
          "30",
          "30",
          "30"
        ]
      ],
      [
        "C120N",
        "63-125",
        "10",
        [
          "25",
          "25",
          "25",
          "25",
          "25",
          "25",
          "25",
          "25",
          "25",
          "25",
          "25",
          "25"
        ]
      ],
      [
        "C120H",
        "63-125",
        "15",
        [
          "25",
          "25",
          "25",
          "25",
          "25",
          "25",
          "25",
          "25",
          "25",
          "25",
          "25",
          "25"
        ]
      ],
      [
        "NG125N",
        "10-125",
        "25",
        [
          null,
          "36",
          "36",
          "36",
          "50",
          "70",
          null,
          "36",
          "36",
          "36",
          "50",
          "70"
        ]
      ],
      [
        "NG125H",
        "10-125",
        "36",
        [
          null,
          null,
          "40",
          "50",
          "70",
          "100",
          null,
          null,
          "40",
          "50",
          "70",
          "100"
        ]
      ],
      [
        "NG125L",
        "10-80",
        "50",
        [
          null,
          null,
          "50",
          "70",
          "100",
          "150",
          null,
          null,
          "50",
          "70",
          "100",
          "150"
        ]
      ],
      [
        "NSXm E",
        "16-160",
        "16",
        [
          "25",
          "25",
          "30",
          "30",
          "30",
          "30",
          "25",
          "25",
          "30",
          "30",
          "30",
          "30"
        ]
      ],
      [
        "NSXm B",
        "16-160",
        "25",
        [
          null,
          "36",
          "36",
          "50",
          "50",
          "50",
          null,
          "36",
          "36",
          "50",
          "50",
          "50"
        ]
      ],
      [
        "NSXm F",
        "16-160",
        "36",
        [
          null,
          null,
          "50",
          "70",
          "70",
          "70",
          null,
          null,
          "50",
          "70",
          "70",
          "70"
        ]
      ],
      [
        "NSXm N",
        "16-160",
        "50",
        [
          null,
          null,
          null,
          "70",
          "70",
          "70",
          null,
          null,
          null,
          "70",
          "70",
          "70"
        ]
      ],
      [
        "NSX100 B",
        "16-100",
        "25",
        [
          null,
          "36",
          "36",
          "50",
          "50",
          "50",
          null,
          "36",
          "36",
          "50",
          "50",
          "50"
        ]
      ],
      [
        "NSX100 F",
        "16-100",
        "36",
        [
          null,
          null,
          "50",
          "70",
          "100",
          "150",
          null,
          null,
          "50",
          "70",
          "100",
          "150"
        ]
      ],
      [
        "NSX100 N",
        "16-100",
        "50",
        [
          null,
          null,
          null,
          "70",
          "100",
          "150",
          null,
          null,
          null,
          "70",
          "100",
          "150"
        ]
      ],
      [
        "NSX100 H",
        "16-100",
        "70",
        [
          null,
          null,
          null,
          null,
          "100",
          "150",
          null,
          null,
          null,
          null,
          "100",
          "150"
        ]
      ],
      [
        "NSX100 S",
        "16-100",
        "100",
        [
          null,
          null,
          null,
          null,
          null,
          "150",
          null,
          null,
          null,
          null,
          null,
          "150"
        ]
      ]
    ]
  },
  {
    "source": "Schneider Electric LVPED318033EN Selectivity, Cascading and Coordination Guide 2025, p. A-196, table \"Cascading - Upstream: ComPacT NSX160, NSX250, NSX400, NSX630 - Ue: 380-415 V AC\".",
    "columns": [
      {
        "series": "ComPacT NSX",
        "frame": "NSX160",
        "cls": "B"
      },
      {
        "series": "ComPacT NSX",
        "frame": "NSX160",
        "cls": "F"
      },
      {
        "series": "ComPacT NSX",
        "frame": "NSX160",
        "cls": "N"
      },
      {
        "series": "ComPacT NSX",
        "frame": "NSX160",
        "cls": "H"
      },
      {
        "series": "ComPacT NSX",
        "frame": "NSX160",
        "cls": "S"
      },
      {
        "series": "ComPacT NSX",
        "frame": "NSX160",
        "cls": "L"
      },
      {
        "series": "ComPacT NSX",
        "frame": "NSX250",
        "cls": "B"
      },
      {
        "series": "ComPacT NSX",
        "frame": "NSX250",
        "cls": "F"
      },
      {
        "series": "ComPacT NSX",
        "frame": "NSX250",
        "cls": "N"
      },
      {
        "series": "ComPacT NSX",
        "frame": "NSX250",
        "cls": "H"
      },
      {
        "series": "ComPacT NSX",
        "frame": "NSX250",
        "cls": "S"
      },
      {
        "series": "ComPacT NSX",
        "frame": "NSX250",
        "cls": "L"
      }
    ],
    "rows": [
      [
        "NSX160 B",
        "16-160",
        "25",
        [
          null,
          "36",
          "36",
          "50",
          "50",
          "50",
          null,
          "36",
          "36",
          "50",
          "50",
          null
        ]
      ],
      [
        "NSX160 F",
        "16-160",
        "36",
        [
          null,
          null,
          "50",
          "70",
          "100",
          "150",
          null,
          null,
          "50",
          "70",
          "100",
          "150"
        ]
      ],
      [
        "NSX160 N",
        "16-160",
        "50",
        [
          null,
          null,
          null,
          "70",
          "100",
          "150",
          null,
          null,
          null,
          "70",
          "100",
          null
        ]
      ],
      [
        "NSX160 H",
        "16-160",
        "70",
        [
          null,
          null,
          null,
          null,
          "100",
          "150",
          null,
          null,
          null,
          null,
          "100",
          "150"
        ]
      ],
      [
        "NSX160 S",
        "16-160",
        "100",
        [
          null,
          null,
          null,
          null,
          null,
          "150",
          null,
          null,
          null,
          null,
          null,
          null
        ]
      ],
      [
        "NSX250 B",
        "16-250",
        "25",
        [
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          "36",
          "36",
          "50",
          "50",
          "50"
        ]
      ],
      [
        "NSX250 F",
        "16-250",
        "36",
        [
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          "50",
          "70",
          "100",
          null
        ]
      ],
      [
        "NSX250 N",
        "16-250",
        "50",
        [
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          "70",
          "100",
          "150"
        ]
      ],
      [
        "NSX250 H",
        "16-250",
        "70",
        [
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          "100",
          null
        ]
      ],
      [
        "NSX250 S",
        "16-250",
        "100",
        [
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          "150"
        ]
      ]
    ]
  },
  {
    "source": "Schneider Electric LVPED318033EN Selectivity, Cascading and Coordination Guide 2025, p. A-196, table \"Cascading - Upstream: ComPacT NSX400, NSX630 - Ue: 380-415 V AC\".",
    "columns": [
      {
        "series": "ComPacT NSX",
        "frame": "NSX400",
        "cls": "F"
      },
      {
        "series": "ComPacT NSX",
        "frame": "NSX400",
        "cls": "N"
      },
      {
        "series": "ComPacT NSX",
        "frame": "NSX400",
        "cls": "H"
      },
      {
        "series": "ComPacT NSX",
        "frame": "NSX400",
        "cls": "S"
      },
      {
        "series": "ComPacT NSX",
        "frame": "NSX400",
        "cls": "L"
      },
      {
        "series": "ComPacT NSX",
        "frame": "NSX630",
        "cls": "F"
      },
      {
        "series": "ComPacT NSX",
        "frame": "NSX630",
        "cls": "N"
      },
      {
        "series": "ComPacT NSX",
        "frame": "NSX630",
        "cls": "H"
      },
      {
        "series": "ComPacT NSX",
        "frame": "NSX630",
        "cls": "S"
      },
      {
        "series": "ComPacT NSX",
        "frame": "NSX630",
        "cls": "L"
      }
    ],
    "rows": [
      [
        "NSXm E",
        "16-160",
        "16",
        [
          "25",
          "30",
          "30",
          "30",
          "30",
          "25",
          "30",
          "30",
          "30",
          null
        ]
      ],
      [
        "NSXm B",
        "16-160",
        "25",
        [
          "36",
          "36",
          "50",
          "50",
          "50",
          "36",
          "36",
          "50",
          "50",
          "50"
        ]
      ],
      [
        "NSXm F",
        "16-160",
        "36",
        [
          null,
          "50",
          "70",
          "70",
          "70",
          null,
          "50",
          "70",
          "70",
          null
        ]
      ],
      [
        "NSXm N",
        "16-160",
        "50",
        [
          null,
          null,
          "70",
          "70",
          "70",
          null,
          null,
          "70",
          "70",
          "70"
        ]
      ],
      [
        "NSX100 B",
        "16-100",
        "25",
        [
          "36",
          "36",
          "50",
          "50",
          "50",
          "36",
          "36",
          "50",
          "50",
          "50"
        ]
      ],
      [
        "NSX100 F",
        "16-100",
        "36",
        [
          null,
          "50",
          "70",
          "100",
          "150",
          null,
          "50",
          "70",
          "100",
          null
        ]
      ],
      [
        "NSX100 N",
        "16-100",
        "50",
        [
          null,
          null,
          "70",
          "100",
          "150",
          null,
          null,
          "70",
          "100",
          "150"
        ]
      ],
      [
        "NSX100 H",
        "16-100",
        "70",
        [
          null,
          null,
          null,
          "100",
          "150",
          null,
          null,
          null,
          "100",
          null
        ]
      ],
      [
        "NSX100 S",
        "16-100",
        "100",
        [
          null,
          null,
          null,
          null,
          "150",
          null,
          null,
          null,
          null,
          "150"
        ]
      ],
      [
        "NSX160 B",
        "16-160",
        "25",
        [
          "36",
          "36",
          "50",
          "50",
          "50",
          "36",
          "36",
          "50",
          "50",
          "50"
        ]
      ],
      [
        "NSX160 F",
        "16-160",
        "36",
        [
          null,
          "50",
          "70",
          "100",
          "150",
          null,
          "50",
          "70",
          "100",
          null
        ]
      ],
      [
        "NSX160 N",
        "16-160",
        "50",
        [
          null,
          null,
          "70",
          "100",
          "150",
          null,
          null,
          "70",
          "100",
          "150"
        ]
      ],
      [
        "NSX160 H",
        "16-160",
        "70",
        [
          null,
          null,
          null,
          "100",
          "150",
          null,
          null,
          null,
          "100",
          null
        ]
      ],
      [
        "NSX160 S",
        "16-160",
        "100",
        [
          null,
          null,
          null,
          null,
          "150",
          null,
          null,
          null,
          null,
          "150"
        ]
      ],
      [
        "NSX250 B",
        "16-250",
        "25",
        [
          "36",
          "36",
          "50",
          "50",
          "50",
          "36",
          "36",
          "50",
          "50",
          "50"
        ]
      ],
      [
        "NSX250 F",
        "16-250",
        "36",
        [
          null,
          "50",
          "70",
          "100",
          "150",
          null,
          "50",
          "70",
          "100",
          null
        ]
      ],
      [
        "NSX250 N",
        "16-250",
        "50",
        [
          null,
          null,
          "70",
          "100",
          "150",
          null,
          null,
          "70",
          "100",
          "150"
        ]
      ],
      [
        "NSX250 H",
        "16-250",
        "70",
        [
          null,
          null,
          null,
          "100",
          "150",
          null,
          null,
          null,
          "100",
          null
        ]
      ],
      [
        "NSX250 S",
        "16-250",
        "100",
        [
          null,
          null,
          null,
          null,
          "150",
          null,
          null,
          null,
          null,
          "150"
        ]
      ],
      [
        "NSX400 F",
        "250-400",
        "36",
        [
          null,
          "50",
          "70",
          "100",
          "150",
          null,
          "50",
          "70",
          "100",
          "150"
        ]
      ],
      [
        "NSX400 N",
        "250-400",
        "50",
        [
          null,
          null,
          "70",
          "100",
          "150",
          null,
          null,
          "70",
          "100",
          null
        ]
      ],
      [
        "NSX400 H",
        "250-400",
        "70",
        [
          null,
          null,
          null,
          "100",
          "150",
          null,
          null,
          null,
          "100",
          "150"
        ]
      ],
      [
        "NSX400 S",
        "250-400",
        "100",
        [
          null,
          null,
          null,
          null,
          "150",
          null,
          null,
          null,
          null,
          null
        ]
      ],
      [
        "NSX630 F",
        "250-630",
        "36",
        [
          null,
          null,
          null,
          null,
          null,
          null,
          "50",
          "70",
          "100",
          null
        ]
      ],
      [
        "NSX630 N",
        "250-630",
        "50",
        [
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          "70",
          "100",
          "150"
        ]
      ],
      [
        "NSX630 H",
        "250-630",
        "70",
        [
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          "100",
          null
        ]
      ],
      [
        "NSX630 S",
        "250-630",
        "100",
        [
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          "150"
        ]
      ]
    ]
  },
  {
    "source": "Schneider Electric LVPED318033EN Selectivity, Cascading and Coordination Guide 2025, p. A-197, table \"Cascading - Upstream: ComPacT NS630b-1600, ComPacT NS1600-3200, MasterPacT MTZ - Ue: 380-415 V AC\".",
    "columns": [
      {
        "series": "ComPacT NS",
        "frames": [
          "NS630b",
          "NS800",
          "NS1000",
          "NS1250",
          "NS1600"
        ],
        "cls": "N"
      },
      {
        "series": "ComPacT NS",
        "frames": [
          "NS630b",
          "NS800",
          "NS1000",
          "NS1250",
          "NS1600"
        ],
        "cls": "H"
      },
      {
        "series": "ComPacT NS",
        "frames": [
          "NS630b",
          "NS800",
          "NS1000",
          "NS1250",
          "NS1600"
        ],
        "cls": "L"
      },
      {
        "series": "ComPacT NS",
        "frames": [
          "NS630b",
          "NS800",
          "NS1000",
          "NS1250",
          "NS1600"
        ],
        "cls": "LB"
      },
      {
        "series": "ComPacT NS",
        "frames": [
          "NS2000",
          "NS2500",
          "NS3200"
        ],
        "cls": "N"
      },
      {
        "series": "ComPacT NS",
        "frames": [
          "NS2000",
          "NS2500",
          "NS3200"
        ],
        "cls": "H"
      },
      {
        "series": "MasterPact MTZ",
        "frame": "MTZ1",
        "cls": "L1"
      },
      {
        "series": "MasterPact MTZ",
        "frame": "MTZ2",
        "cls": "L1"
      }
    ],
    "rows": [
      [
        "NSX100 B",
        "16-100",
        "25",
        [
          "50",
          "50",
          "50",
          "50",
          null,
          null,
          "50",
          null
        ]
      ],
      [
        "NSX100 F",
        "16-100",
        "36",
        [
          "50",
          "70",
          "150",
          "150",
          null,
          null,
          "150",
          null
        ]
      ],
      [
        "NSX100 N",
        "16-100",
        "50",
        [
          null,
          "70",
          "150",
          "150",
          null,
          null,
          "150",
          null
        ]
      ],
      [
        "NSX100 H",
        "16-100",
        "70",
        [
          null,
          null,
          "150",
          "150",
          null,
          null,
          "150",
          null
        ]
      ],
      [
        "NSX100 S",
        "16-100",
        "100",
        [
          null,
          null,
          "150",
          "200",
          null,
          null,
          "150",
          null
        ]
      ],
      [
        "NSX100 L",
        "16-100",
        "150",
        [
          null,
          null,
          null,
          "200",
          null,
          null,
          null,
          null
        ]
      ],
      [
        "NSX160 B",
        "16-160",
        "25",
        [
          "50",
          "50",
          "50",
          "50",
          null,
          null,
          "50",
          null
        ]
      ],
      [
        "NSX160 F",
        "16-160",
        "36",
        [
          "50",
          "70",
          "150",
          "150",
          null,
          null,
          "150",
          null
        ]
      ],
      [
        "NSX160 N",
        "16-160",
        "50",
        [
          null,
          "70",
          "150",
          "150",
          null,
          null,
          "150",
          null
        ]
      ],
      [
        "NSX160 H",
        "16-160",
        "70",
        [
          null,
          null,
          "150",
          "150",
          null,
          null,
          "150",
          null
        ]
      ],
      [
        "NSX160 S",
        "16-160",
        "100",
        [
          null,
          null,
          "150",
          "200",
          null,
          null,
          "150",
          null
        ]
      ],
      [
        "NSX160 L",
        "16-160",
        "150",
        [
          null,
          null,
          null,
          "200",
          null,
          null,
          null,
          null
        ]
      ],
      [
        "NSX250 B",
        "16-250",
        "25",
        [
          "50",
          "50",
          "50",
          "50",
          null,
          null,
          "50",
          null
        ]
      ],
      [
        "NSX250 F",
        "16-250",
        "36",
        [
          "50",
          "70",
          "150",
          "150",
          null,
          null,
          "150",
          null
        ]
      ],
      [
        "NSX250 N",
        "16-250",
        "50",
        [
          null,
          "70",
          "150",
          "150",
          null,
          null,
          "150",
          null
        ]
      ],
      [
        "NSX250 H",
        "16-250",
        "70",
        [
          null,
          null,
          "150",
          "150",
          null,
          null,
          "150",
          null
        ]
      ],
      [
        "NSX250 S",
        "16-250",
        "100",
        [
          null,
          null,
          "150",
          "200",
          null,
          null,
          "150",
          null
        ]
      ],
      [
        "NSX250 L",
        "16-250",
        "150",
        [
          null,
          null,
          null,
          "200",
          null,
          null,
          null,
          null
        ]
      ],
      [
        "NSX400 F",
        "250-400",
        "36",
        [
          "50",
          "70",
          "150",
          "150",
          null,
          null,
          "150",
          null
        ]
      ],
      [
        "NSX400 N",
        "250-400",
        "50",
        [
          null,
          "70",
          "150",
          "150",
          null,
          null,
          "150",
          null
        ]
      ],
      [
        "NSX400 H",
        "250-400",
        "70",
        [
          null,
          null,
          "150",
          "150",
          null,
          null,
          "150",
          null
        ]
      ],
      [
        "NSX400 S",
        "250-400",
        "100",
        [
          null,
          null,
          "150",
          "200",
          null,
          null,
          "150",
          null
        ]
      ],
      [
        "NSX400 L",
        "250-400",
        "150",
        [
          null,
          null,
          null,
          "200",
          null,
          null,
          null,
          null
        ]
      ],
      [
        "NSX630 F",
        "250-630",
        "36",
        [
          "50",
          "70",
          "150",
          "150",
          null,
          null,
          "150",
          null
        ]
      ],
      [
        "NSX630 N",
        "250-630",
        "50",
        [
          null,
          "70",
          "150",
          "150",
          null,
          null,
          "150",
          null
        ]
      ],
      [
        "NSX630 H",
        "250-630",
        "70",
        [
          null,
          null,
          "150",
          "150",
          null,
          null,
          "150",
          null
        ]
      ],
      [
        "NSX630 S",
        "250-630",
        "100",
        [
          null,
          null,
          "150",
          "200",
          null,
          null,
          "150",
          null
        ]
      ],
      [
        "NSX630 L",
        "250-630",
        "150",
        [
          null,
          null,
          null,
          "200",
          null,
          null,
          null,
          null
        ]
      ],
      [
        "NS630b-1600 N",
        "630-1600",
        "50",
        [
          null,
          "70",
          "150",
          "200",
          "70",
          "70",
          "150",
          null
        ]
      ],
      [
        "NS630b-1600 H",
        "630-1600",
        "70",
        [
          null,
          null,
          "150",
          "200",
          null,
          null,
          "150",
          null
        ]
      ]
    ]
  }
];
const ABB_BACKUP_SOURCE =
  'ABB Electrical installation solutions for buildings - Technical details, 9AKK107991A8329, section "Coordination tables: back-up", p. 1/51 and table "MCCB - MCB @ 415 V", p. 1/81.';
const SIEMENS_BACKUP_SOURCE =
  'Siemens SENTRON Back-up protection, 3VA Molded Case Circuit Breakers, Edition 10/2017, tables "1.2) 3VA2 - 5SY", "1.4) 3VA2 - 5SL" and "1.6) 3VA2 - 5SU1", pp. 4, 5, 7 and 9.';
function addBackupRow(rows, downstream, rating, icu, cascading, enhanced = NOT_DOCUMENTED) {
  if (!cascading || cascading === V) return;
  rows.push([downstream, rating, icu, cascading, enhanced]);
}
function backupRowsForColumn(tableRows, colIndex) {
  const rows = [];
  tableRows.forEach((table) => {
    table.rows.forEach((row) => {
      const value = row.values[colIndex];
      if (value !== null && value !== undefined) {
        addBackupRow(rows, table.downstream, row.rating, table.icu, String(value));
      }
    });
  });
  return rows;
}
function registerBackupRows(brand, series, frame, cls, rating, source, rows) {
  if (!rows.length) return;
  const key = `${brand}|${series}|${frame}|${cls}|${rating}`;
  if (!BACKUP_415V[key]) {
    BACKUP_415V[key] = { source, rows: [] };
  } else if (!BACKUP_415V[key].source.includes(source)) {
    BACKUP_415V[key].source += `; ${source}`;
  }
  BACKUP_415V[key].rows.push(...rows);
}
function schneiderSeries(series) {
  return DATA.find(
    (item) => item.brand === "Schneider Electric" && item.series === series,
  );
}
function schneiderRatings(column, frame) {
  const series = schneiderSeries(column.series),
    found = series && series.frames.find((item) => item.frame === frame);
  if (!found) return [];
  const relayRatings = series.relays.flatMap((relay) =>
    relay.ratingsByFrame && relay.ratingsByFrame[frame]
      ? relay.ratingsByFrame[frame]
      : [],
  );
  return uniq([...found.ratings, ...relayRatings]).sort((a, b) => Number(a) - Number(b));
}
function normalizeSchneiderIcuIcn(value) {
  const raw = String(value ?? "").trim();
  if (raw === "4500") return "4,5";
  if (raw === "6000") return "6";
  if (raw === "10000") return "10";
  return raw.replace(/4500/g, "4,5").replace(/6000/g, "6");
}
function registerSchneiderBackupTable(table) {
  const rowsByColumn = table.columns.map(() => []);
  table.rows.forEach(([downstream, rating, icu, values]) => {
    values.forEach((value, colIndex) => {
      if (value === null || value === undefined || value === V) return;
      addBackupRow(
        rowsByColumn[colIndex],
        downstream,
        rating,
        normalizeSchneiderIcuIcn(icu),
        String(value).trim(),
      );
    });
  });
  table.columns.forEach((column, colIndex) => {
    const frames = column.frames || [column.frame];
    frames.forEach((frame) => {
      schneiderRatings(column, frame).forEach((rating) => {
        registerBackupRows(
          "Schneider Electric",
          column.series,
          frame,
          column.cls,
          rating,
          table.source,
          rowsByColumn[colIndex],
        );
      });
    });
  });
}
SCHNEIDER_BACKUP_415_TABLES.forEach(registerSchneiderBackupTable);

const ABB_TMAX_XT_BACKUP_COLUMNS = [
  { frame: "XT1", cls: "B" },
  { frame: "XT1", cls: "C" },
  { frame: "XT1", cls: "N" },
  { frame: "XT2", cls: "N" },
  { frame: "XT3", cls: "N" },
  { frame: "XT4", cls: "N" },
  { frame: "XT1", cls: "S" },
  { frame: "XT2", cls: "S" },
  { frame: "XT3", cls: "S" },
  { frame: "XT4", cls: "S" },
  { frame: "XT1", cls: "H" },
  { frame: "XT2", cls: "H" },
  { frame: "XT4", cls: "H" },
  { frame: "XT2", cls: "L" },
  { frame: "XT4", cls: "L" },
  { frame: "XT2", cls: "V" },
  { frame: "XT4", cls: "V" },
];
const ABB_TMAX_XT_RATINGS = {
  XT1: [16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160],
  XT2: [1.6, 2, 2.5, 3.2, 4, 5, 6.3, 8, 10, 12.5, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160],
  XT3: [63, 80, 100, 125, 160, 200, 250],
  XT4: [16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 225, 250],
};
const ABB_TMAX_XT_BACKUP_ROWS = [
  {
    downstream: "S200 B,C,K,Z",
    icu: "10",
    rows: [
      { rating: "0.5-10", values: [18, 25, 30, 36, 36, 36, 30, 36, 40, 40, 30, 40, 40, 40, 30, 40, 30] },
    ],
  },
  {
    downstream: "S200M B,C,D,K,Z",
    icu: "15",
    rows: [
      { rating: "0.5-10", values: [18, 25, 30, 36, 36, 36, 30, 50, 40, 40, 30, 50, 40, 50, 30, 50, 30] },
    ],
  },
  {
    downstream: "S200P B,C,D,K,Z",
    icu: "15",
    rows: [
      { rating: "32-63", values: [18, 25, 30, 36, 25, 36, 30, 50, 25, 40, 30, 50, 40, 50, 30, 50, 30] },
    ],
  },
  {
    downstream: "S800N B,C,D",
    icu: "36",
    rows: [
      { rating: "6-125", values: [null, null, null, null, null, null, 50, 50, 50, 50, 70, 70, 70, 120, 120, 150, 150] },
    ],
  },
  {
    downstream: "S800S B,C,D,K",
    icu: "50",
    rows: [
      { rating: "6-125", values: [null, null, null, null, null, null, null, null, null, null, 70, 70, 70, 120, 120, 150, 150] },
    ],
  },
  {
    downstream: "S800C B,C,D,K",
    icu: "25",
    rows: [
      { rating: "10-125", values: [null, null, 36, 36, 36, 36, 50, 50, 50, 50, 70, 70, 70, 120, 120, 150, 150] },
    ],
  },
];
ABB_TMAX_XT_BACKUP_COLUMNS.forEach((column, colIndex) => {
  const rows = backupRowsForColumn(ABB_TMAX_XT_BACKUP_ROWS, colIndex);
  (ABB_TMAX_XT_RATINGS[column.frame] || []).forEach((rating) => {
    registerBackupRows("ABB", "Tmax XT", column.frame, column.cls, rating, ABB_BACKUP_SOURCE, rows);
  });
});

const SIEMENS_3VA2_BACKUP_COLUMNS = [
  { frame: "3VA20 100", rating: 25 },
  { frame: "3VA20 100", rating: 40 },
  { frame: "3VA20 100", rating: 63 },
  { frame: "3VA20 100", rating: 100 },
  { frame: "3VA21 160", rating: 25 },
  { frame: "3VA21 160", rating: 40 },
  { frame: "3VA21 160", rating: 63 },
  { frame: "3VA21 160", rating: 100 },
  { frame: "3VA21 160", rating: 160 },
  { frame: "3VA22 250", rating: 160 },
  { frame: "3VA22 250", rating: 250 },
];
const SIEMENS_3VA2_BACKUP_ROWS = [
  {
    downstream: "5SY6 B/C",
    icu: "6/15",
    rows: [
      { rating: "0.3", values: [55, 55, 55, 55, 55, 55, 55, 55, 55, 55, 55] },
      { rating: "0.5", values: [55, 55, 55, 55, 55, 55, 55, 55, 55, 55, 55] },
      { rating: "1", values: [55, 55, 55, 55, 55, 55, 55, 55, 55, 55, 55] },
      { rating: "1.6", values: [55, 55, 55, 55, 55, 55, 55, 55, 55, 55, 55] },
      { rating: "2", values: [55, 55, 55, 55, 55, 55, 55, 55, 55, 55, 55] },
      { rating: "3", values: [55, 55, 55, 55, 55, 55, 55, 55, 55, 55, 55] },
      { rating: "4", values: [55, 55, 55, 55, 55, 55, 55, 55, 55, 55, 55] },
      { rating: "5", values: [55, 55, 55, 55, 55, 55, 55, 55, 55, 55, 55] },
      { rating: "6", values: [55, 55, 55, 55, 55, 55, 55, 55, 55, 55, 55] },
      { rating: "8", values: [55, 55, 55, 55, 55, 55, 55, 55, 55, 55, 55] },
      { rating: "10", values: [55, 55, 55, 55, 55, 55, 55, 55, 55, 55, 55] },
      { rating: "13", values: [55, 55, 55, 55, 55, 55, 55, 55, 55, 55, 55] },
      { rating: "15", values: [55, 55, 55, 55, 55, 55, 55, 55, 55, 55, 55] },
      { rating: "16", values: [55, 55, 55, 55, 55, 55, 55, 55, 55, 55, 55] },
      { rating: "20", values: [null, 55, 55, 55, null, 55, 55, 55, 55, 40, 40] },
      { rating: "25", values: [null, 55, 55, 55, null, 55, 55, 55, 55, 40, 40] },
      { rating: "30", values: [null, null, 55, 55, null, null, 55, 55, 55, 55, 40] },
      { rating: "32", values: [null, null, 55, 55, null, null, 55, 55, 55, 55, 40] },
      { rating: "40", values: [null, null, 35, 35, null, null, 35, 35, 35, 25, 25] },
      { rating: "50", values: [null, null, null, 35, null, null, null, 35, 35, 20, 20] },
      { rating: "63", values: [null, null, null, 20, null, null, null, 20, 20, 20, 20] },
    ],
  },
  {
    downstream: "5SY4 B/C",
    icu: "10/20",
    rows: [
      { rating: "0.3", values: [60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 60] },
      { rating: "0.5", values: [60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 60] },
      { rating: "1", values: [60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 60] },
      { rating: "1.6", values: [60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 60] },
      { rating: "2", values: [60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 60] },
      { rating: "2.5", values: [60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 60] },
      { rating: "3", values: [60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 60] },
      { rating: "3.5", values: [60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 60] },
      { rating: "4", values: [60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 60] },
      { rating: "5", values: [60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 60] },
      { rating: "6", values: [60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 60] },
      { rating: "8", values: [60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 60] },
      { rating: "10", values: [60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 60] },
      { rating: "13", values: [60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 60] },
      { rating: "15", values: [60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 60] },
      { rating: "16", values: [60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 60] },
      { rating: "20", values: [null, 60, 60, 60, null, 60, 60, 60, 60, 45, 45] },
      { rating: "25", values: [null, 60, 60, 60, null, 60, 60, 60, 60, 45, 45] },
      { rating: "30", values: [null, null, 60, 60, null, null, 60, 60, 60, 60, 45] },
      { rating: "32", values: [null, null, 60, 60, null, null, 60, 60, 60, 60, 45] },
      { rating: "35", values: [null, null, 40, 40, null, null, 40, 40, 40, 30, 30] },
      { rating: "40", values: [null, null, 40, 40, null, null, 40, 40, 40, 30, 30] },
      { rating: "45", values: [null, null, null, 40, null, null, null, 40, 40, 25, 25] },
      { rating: "50", values: [null, null, null, 40, null, null, null, 40, 40, 25, 25] },
      { rating: "60", values: [null, null, null, 25, null, null, null, 25, 25, 25, 25] },
      { rating: "63", values: [null, null, null, 25, null, null, null, 25, 25, 25, 25] },
    ],
  },
  {
    downstream: "5SY7 B/C",
    icu: "15/30",
    rows: [
      { rating: "0.3", values: [65, 65, 65, 65, 65, 65, 65, 65, 65, 65, 65] },
      { rating: "0.5", values: [65, 65, 65, 65, 65, 65, 65, 65, 65, 65, 65] },
      { rating: "1", values: [65, 65, 65, 65, 65, 65, 65, 65, 65, 65, 65] },
      { rating: "1.6", values: [65, 65, 65, 65, 65, 65, 65, 65, 65, 65, 65] },
      { rating: "2", values: [65, 65, 65, 65, 65, 65, 65, 65, 65, 65, 65] },
      { rating: "3", values: [65, 65, 65, 65, 65, 65, 65, 65, 65, 65, 65] },
      { rating: "4", values: [65, 65, 65, 65, 65, 65, 65, 65, 65, 65, 65] },
      { rating: "6", values: [65, 65, 65, 65, 65, 65, 65, 65, 65, 65, 65] },
      { rating: "8", values: [65, 65, 65, 65, 65, 65, 65, 65, 65, 65, 65] },
      { rating: "10", values: [65, 65, 65, 65, 65, 65, 65, 65, 65, 65, 65] },
      { rating: "13", values: [65, 65, 65, 65, 65, 65, 65, 65, 65, 65, 65] },
      { rating: "16", values: [65, 65, 65, 65, 65, 65, 65, 65, 65, 65, 65] },
      { rating: "20", values: [null, 65, 65, 65, null, 65, 65, 65, 65, 50, 50] },
      { rating: "25", values: [null, 65, 65, 65, null, 65, 65, 65, 65, 50, 50] },
      { rating: "32", values: [null, null, 65, 65, null, null, 65, 65, 65, 65, 50] },
      { rating: "40", values: [null, null, 45, 45, null, null, 45, 45, 45, 35, 35] },
      { rating: "50", values: [null, null, null, 45, null, null, null, 45, 45, 30, 30] },
      { rating: "63", values: [null, null, null, 30, null, null, null, 30, 30, 30, 30] },
    ],
  },
  {
    downstream: "5SL4 B",
    icu: "10",
    rows: [
      { rating: "1", values: [20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20] },
      { rating: "2", values: [20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20] },
      { rating: "3", values: [20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20] },
      { rating: "4", values: [20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20] },
      { rating: "6", values: [20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20] },
      { rating: "8", values: [20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20] },
      { rating: "10", values: [20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20] },
      { rating: "13", values: [10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10] },
      { rating: "16", values: [55, 55, 55, 55, 55, 55, 55, 55, 55, 30, 30] },
      { rating: "20", values: [null, 45, 45, 45, null, 45, 45, 45, 45, 40, 40] },
      { rating: "25", values: [null, 45, 45, 45, null, 45, 45, 45, 45, 45, 40] },
      { rating: "32", values: [null, null, 45, 45, null, null, 45, 45, 45, 45, 40] },
      { rating: "40", values: [null, null, 35, 35, null, null, 35, 35, 35, 25, 25] },
      { rating: "50", values: [null, null, null, 30, null, null, null, 30, 30, 20, 20] },
      { rating: "63", values: [null, null, null, 20, null, null, null, 20, 20, 20, 20] },
    ],
  },
  {
    downstream: "5SL4 C",
    icu: "10",
    rows: [
      { rating: "0.3", values: [55, 55, 55, 55, 55, 55, 55, 55, 55, 55, 55] },
      { rating: "0.5", values: [55, 55, 55, 55, 55, 55, 55, 55, 55, 55, 55] },
      { rating: "1", values: [55, 55, 55, 55, 55, 55, 55, 55, 55, 55, 55] },
      { rating: "1.6", values: [55, 55, 55, 55, 55, 55, 55, 55, 55, 55, 55] },
      { rating: "2", values: [55, 55, 55, 55, 55, 55, 55, 55, 55, 55, 55] },
      { rating: "3", values: [55, 55, 55, 55, 55, 55, 55, 55, 55, 55, 55] },
      { rating: "4", values: [55, 55, 55, 55, 55, 55, 55, 55, 55, 55, 55] },
      { rating: "6", values: [55, 55, 55, 55, 55, 55, 55, 55, 55, 55, 55] },
      { rating: "8", values: [55, 55, 55, 55, 55, 55, 55, 55, 55, 55, 55] },
      { rating: "10", values: [55, 55, 55, 55, 55, 55, 55, 55, 55, 55, 55] },
      { rating: "13", values: [10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10] },
      { rating: "16", values: [55, 55, 55, 55, 55, 55, 55, 55, 55, 30, 30] },
      { rating: "20", values: [null, 45, 45, 45, null, 45, 45, 45, 45, 40, 40] },
      { rating: "25", values: [null, 45, 45, 45, null, 45, 45, 45, 45, 45, 40] },
      { rating: "32", values: [null, null, 45, 45, null, null, 45, 45, 45, 45, 40] },
      { rating: "40", values: [null, null, 35, 35, null, null, 35, 35, 35, 25, 25] },
      { rating: "50", values: [null, null, null, 30, null, null, null, 30, 30, 20, 20] },
    ],
  },
  {
    downstream: "5SU1..4 B/C",
    icu: "10/20",
    rows: [
      { rating: "6", values: [60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 60] },
      { rating: "8", values: [60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 60] },
      { rating: "10", values: [60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 60] },
      { rating: "13", values: [60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 60] },
      { rating: "16", values: [60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 60] },
      { rating: "20", values: [null, 60, 60, 60, null, 60, 60, 60, 60, 45, 45] },
      { rating: "25", values: [null, 60, 60, 60, null, 60, 60, 60, 60, 45, 45] },
      { rating: "32", values: [null, null, 60, 60, null, null, 60, 60, 60, 60, 45] },
      { rating: "40", values: [null, null, 40, 40, null, null, 40, 40, 40, 30, 30] },
    ],
  },
  {
    downstream: "5SU1..3 / 5SU1..6 B/C",
    icu: "4.5/6/15",
    rows: [
      { rating: "6", values: [55, 55, 55, 55, 55, 55, 55, 55, 55, 55, 55] },
      { rating: "8", values: [55, 55, 55, 55, 55, 55, 55, 55, 55, 55, 55] },
      { rating: "10", values: [55, 55, 55, 55, 55, 55, 55, 55, 55, 55, 55] },
      { rating: "13", values: [55, 55, 55, 55, 55, 55, 55, 55, 55, 55, 55] },
      { rating: "16", values: [55, 55, 55, 55, 55, 55, 55, 55, 55, 55, 55] },
      { rating: "20", values: [null, 55, 55, 55, null, 55, 55, 55, 55, 40, 40] },
      { rating: "25", values: [null, 55, 55, 55, null, 55, 55, 55, 55, 40, 40] },
      { rating: "32", values: [null, null, 55, 55, null, null, 55, 55, 55, 55, 40] },
    ],
  },
];
SIEMENS_3VA2_BACKUP_COLUMNS.forEach((column, colIndex) => {
  const rows = backupRowsForColumn(SIEMENS_3VA2_BACKUP_ROWS, colIndex);
  ["M", "H", "C", "L"].forEach((cls) => {
    registerBackupRows("Siemens", "3VA", column.frame, cls, column.rating, SIEMENS_BACKUP_SOURCE, rows);
  });
});

function splitBackupValue(value) {
  const raw = String(value ?? "").trim();
  if (!raw || raw === "-" || raw.toLowerCase().includes("verific"))
    return { cascading: raw || "-", enhanced: raw || "-" };
  if (raw.includes("/")) {
    const parts = raw
      .split("/")
      .map((x) => x.trim())
      .filter(Boolean);
    const cascade = parts.length ? parts[parts.length - 1] : raw;
    return { cascading: cascade + " kA", enhanced: raw };
  }
  return { cascading: raw.includes("kA") ? raw : raw + " kA", enhanced: raw };
}

function isMtzMicroLogicX(s, r) {
  return (
    s.brand === "Schneider Electric" &&
    s.series === "MasterPact MTZ" &&
    /^MicroLogic X/i.test(r.name)
  );
}
function mtzIrOptions(s, r, inA, desired) {
  if (!isMtzMicroLogicX(s, r)) return [];
  const fineIr = SCHNEIDER_MTZ_FINE_IR_FACTORS(inA);
  return [
    {
      id: "mtzQuick",
      title: "Ir setting method",
      name: "Quick settings (HMI)",
      detail: "Ir (x In) - dokumenterede HMI-trin",
      ir: SCHNEIDER_MTZ_MICROLOGIC_X_IR_QUICK,
      best: best([inA], SCHNEIDER_MTZ_MICROLOGIC_X_IR_QUICK, desired),
    },
    {
      id: "mtzFine",
      title: "Ir setting method",
      name: "Fine adjustment (EcoStruxure Power Commission)",
      detail: "Ir (A) - 1 A oploesning",
      ir: fineIr,
      ampDisplay: true,
      best: best([inA], fineIr, desired),
    },
  ];
}
function nsIrOptions(s, r, bases, desired) {
  if (!s.irSettingTypes || !r.name.includes("MicroLogic")) return [];
  const standard = s.irSettingTypes[0];
  const stdBest = best(bases, standard.ir, desired);
  if (!stdBest || stdBest.error) return [];
  return s.irSettingTypes.map(opt => ({ ...opt, best: best(bases, opt.ir, desired) }));
}
function nsxFineIrOptions(s, r, f, inA, bases, factors, desired) {
  if (s.brand !== "Schneider Electric" || s.series !== "ComPacT NSX") return [];
  const cfg = fineIrConfig(r.irFine, f.frame, inA);
  if (!cfg) return [];
  const fine = bestFineIr(bases, cfg, desired);
  if (!fineIrImprovesOnDial(fine, best(bases, factors, desired))) return [];
  return [
    {
      id: "nsxFine",
      title: "Ir indstillingsmetode",
      name: "Drejeknap + keypad-finjustering",
      detail: `Ir (A) - ${fmt(cfg.step)} A keypad-trin`,
      fine: true,
      fineCfg: cfg,
      best: fine,
    },
  ];
}
function betterIrOption(a, b) {
  if (!a || !a.best || a.best.verify || a.best.error) return false;
  if (!b || !b.best || b.best.verify || b.best.error) return true;
  const eps = 0.000001;
  if (a.best.diff < b.best.diff - eps) return true;
  if (a.best.diff > b.best.diff + eps) return false;
  const aFine = Math.abs(a.best.factor - 1),
    bFine = Math.abs(b.best.factor - 1);
  if (aFine < bFine - eps) return true;
  if (aFine > bFine + eps) return false;
  const aBase = Math.abs(a.best.base - a.best.desired),
    bBase = Math.abs(b.best.base - b.best.desired);
  return aBase < bBase - eps;
}
function bestIrOption(options) {
  return options.reduce(
    (selected, option) => (betterIrOption(option, selected) ? option : selected),
    null,
  );
}
function irSelectionSignature(s, f, r, inA, desired) {
  return [s.brand, s.series, f.frame, r.name, inA, st.method, desired].join("|");
}
function currentIrSelectionSignature() {
  const s = S(),
    f = F(),
    r = R();
  return irSelectionSignature(s, f, r, rating(), parseDk(st.desired));
}
function renderIrSettings(options) {
  const wrap = document.getElementById("irSettingWrap"),
    box = document.getElementById("irSettings"),
    title = document.getElementById("irSettingTitle");
  if (!wrap || !box) return;
  wrap.classList.toggle("hidden", !options.length);
  if (!options.length) {
    box.innerHTML = "";
    return;
  }
  if (title) title.textContent = options[0].title || "NS Ir setting type";
  if (!options.find((o) => o.id === st.irSetting)) st.irSetting = options[0].id;
  box.innerHTML = options
    .map((o) => {
      const suggestion =
        o.best && o.best.error
          ? `Laveste Ir ${fmtA(o.best.minValue)}`
          : o.ampDisplay || o.fine
            ? `Forslag: Ir ${fmtA(o.best.value)}`
            : `Forslag: Ir ${fmt(o.best.factor)} = ${fmtA(o.best.value)}`;
      return `<button class="${o.id === st.irSetting ? "active" : ""}" data-ir-setting="${o.id}"><strong>${o.name}</strong><span>${o.detail || `${o.typeNo || "Standard"} - In/Io ændres ikke`}</span><small>${suggestion}</small></button>`;
    })
    .join("");
}
function componentGroup(name) {
  const n = String(name || "").toUpperCase();
  if (n.includes("IC40") || n.includes("ICV40")) return "iC40/iCV40";
  if (n.includes("IC60")) return "iC60";
  if (n.includes("NG125")) return "NG125";
  if (n.includes("C120")) return "C120";
  if (n.includes("NSXM")) return "ComPacT NSXm";
  if (n.includes("NSX")) return "ComPacT NSX";
  if (n.includes("NS630") || n.includes("NS800") || n.includes("NS1000") || n.includes("NS1600"))
    return "ComPacT NS";
  return name;
}
function nsCapacityUncertain(s, f, c) {
  if (s.series !== "ComPacT NS") return false;
  return (["NS2000", "NS2500", "NS3200"].includes(f.frame) && ["N", "H"].includes(c[0])) ||
    (f.frame === "NS1000" && c[0] === "LB") ||
    (["NS1250", "NS1600"].includes(f.frame) && ["L", "LB"].includes(c[0]));
}
function effectiveCapacityClass(s, f, c, poles) {
  if (s.brand === "Siemens" && s.series === "3WA" && f.frame === "3WA13 Size 3" && c[0] === "C" && poles === "4P")
    return [c[0], 130];
  if (s.brand === "Siemens" && s.series === "3WL" && f.frame === "3WL Size III" && c[0] === "C" && poles === "3P")
    return [c[0], 150];
  return c;
}
function capacityUncertain(s, f, c) {
  return nsCapacityUncertain(s, f, c) ||
    (s.brand === "Siemens" && s.series === "3WA" && f.frame === "3WA13 Size 3" && c[0] === "E") ||
    (s.brand === "Siemens" && s.series === "3WL" && f.frame === "3WL Size III" && c[0] === "B");
}
function nsxDialUncertain(s, r, inA) {
  if (s.series !== "ComPacT NSX") return false;
  return (inA === 250 && ["MicroLogic 5.2 E", "MicroLogic 6.2 E", "MicroLogic Vigi 7.2 E-AL"].includes(r.name)) ||
    (inA === 630 && ["MicroLogic 5.3 E", "MicroLogic 6.3 E"].includes(r.name));
}
function renderBackup415V(s, f, c, inA) {
  const el = document.getElementById("backupPanel");
  if (!el) return;
  const select = document.getElementById("backupComponent");
  const noDataText =
    "Ingen producentverificerede backup-/cascadingdata indl\u00e6st for denne kombination";
  if (capacityUncertain(s, f, c)) {
    if (select) { select.value = "all"; st.backupComponent = "all"; }
    el.innerHTML = '<div class="backupEmpty">Cascading vises ikke: brydervariant og Icu er ikke entydigt identificeret.</div>';
    return;
  }
  if (select) {
    st.backupComponent = select.value || "all";
  }
  const key = `${s.brand}|${s.series}|${f.frame}|${c[0]}|${inA}`;
  const data = BACKUP_415V[key];
  let selected = st.backupComponent || "all";
  const wanted = [];
  if (!data) {
    if (select) {
      select.value = "all";
      st.backupComponent = "all";
    }
    el.innerHTML = `<div class="backupEmpty">${noDataText}</div>`;
    return;
  }
  let rows = data.rows.map((r) => ({
    downstream: r[0],
    rating: r[1],
    icu: r[2],
    cascading: r[3],
    enhanced: r[4] || V,
    group: componentGroup(r[0]),
  }));
  const groups = uniq(rows.map((r) => r.group));
  if (select) {
    select.innerHTML =
      `<option value="all">Alle verificerede</option>` +
      groups.map((g) => `<option value="${g}">${g}</option>`).join("");
    if (selected !== "all" && !groups.includes(selected)) selected = "all";
    select.value = selected;
    st.backupComponent = selected;
  }
  if (selected !== "all") rows = rows.filter((r) => r.group === selected);
  if (!rows.length) {
    el.innerHTML = `<div class="backupEmpty">${noDataText}</div>`;
    return;
  }
  const withKa = (value) => {
    const raw = String(value ?? "").trim();
    if (!raw || raw === V || raw === NOT_DOCUMENTED) return V;
    return raw.toLowerCase().includes("ka") ? raw : `${raw} kA`;
  };
  const withAmpere = (value) => `${String(value).replace(/\./g, ",")}A`;
  const rowHtml = rows
    .map(
      (r) =>
        `<tr><td>${r.downstream}</td><td>${withAmpere(r.rating)}</td><td>${withKa(r.icu)}</td><td>${withKa(r.cascading)}</td><td>${withKa(r.enhanced)}</td></tr>`,
    )
    .join("");
  const missingGroups = (selected === "all" ? wanted : [selected]).filter(
    (g) => !data.rows.some((r) => componentGroup(r[0]) === g),
  );
  const missingHtml = missingGroups
    .map(
      (g) =>
        `<div class="backupMissing">${g}: 415V backup-/cascadingdata for valgt upstream: ${NOT_DOCUMENTED}.</div>`,
    )
    .join("");
  el.innerHTML = `<div class="backupNote">Backup / cascading at 415V according to EN/IEC 60947-2. Selectivity Enhanced by Cascading vises kun, hvor data er verificeret.</div>${rowHtml ? `<table class="backupTable"><thead><tr><th>Downstream</th><th>Rating</th><th>Icu/Icn</th><th>Cascading</th><th>Selectivity Enhanced by Cascading</th></tr></thead><tbody>${rowHtml}</tbody></table>` : ""}${missingHtml}<div class="backupSource">Kilde: ${data.source}</div>`;
}

function renderSelectors() {
  fill("brand", uniq(DATA.map((x) => x.brand)), st.brand);
  const series = DATA.filter((x) => x.brand === st.brand).map((x) => x.series);
  if (!series.includes(st.series)) st.series = series[0];
  fill("series", series, st.series);
  fillIdx(
    "frame",
    S().frames.map((x) => x.frame),
    st.frame,
  );
  fillIdx(
    "cls",
    F().classes.map((x) => {
      const actual = effectiveCapacityClass(S(), F(), x, P());
      return capacityUncertain(S(), F(), actual) ? `${actual[0]} (Icu uafklaret)` : `${actual[0]} (${actual[1]}kA)`;
    }),
    st.cls,
  );
  const rn = relays().map((x) => x.name);
  if (!rn.includes(st.relay)) st.relay = rn[0] || "";
  fill("relay", rn, st.relay);
  fillIdx("rating", ratings().map(fmtA), st.rating);
  const allowedPoles = R().polesByRating?.[rating()] || F().poles;
  if (!allowedPoles.includes(P())) st.poles = F().poles.indexOf(allowedPoles[0]);
  fillIdx("poles", F().poles, st.poles);
  [...$("poles").options].forEach((option, index) => {
    option.disabled = !allowedPoles.includes(F().poles[index]);
  });
}
const usageStats = (() => {
  const endpoint = "/api/stats";
  const idKey = "breakerSettingsAnonymousStatsId";
  let initialized = false;
  let lastCalculationSignature = "";

  function anonymousId() {
    try {
      let id = localStorage.getItem(idKey);
      if (!id) {
        const browserCrypto = globalThis.crypto;
        id =
          browserCrypto && browserCrypto.randomUUID
            ? browserCrypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
        localStorage.setItem(idKey, id);
      }
      return id;
    } catch (_) {
      return "";
    }
  }

  function selection() {
    const s = S(),
      f = F(),
      r = R();
    return {
      brand: s.brand,
      series: s.series,
      frame: f.frame,
      relay: r.name,
      rcd: st.rcdEnabled ? "ja" : "nej",
    };
  }

  function calculationSignature() {
    return JSON.stringify({
      ...selection(),
      rating: rating(),
      poles: P(),
      desired: st.desired,
      ikmin: st.ikmin,
      ikmax: st.ikmax,
      inc: st.inc,
      method: st.method,
      irSetting: st.irSetting,
      siMode: st.siMode,
      i2Choice: st.i2Choice,
      i3Choice: st.i3Choice,
      gChoice: st.gChoice,
      tgChoice: st.tgChoice,
      backupComponent: st.backupComponent,
      rcdDevice: st.rcdDevice,
      rcdSensitivity: st.rcdSensitivity,
      rcdType: st.rcdType,
      rcdDelay: st.rcdDelay,
    });
  }

  function post(type) {
    const payload = JSON.stringify({
      type,
      version: "v6.46.1-test",
      anonymousId: anonymousId(),
      selection: selection(),
    });
    try {
      if (navigator.sendBeacon) {
        const blob = new Blob([payload], { type: "application/json" });
        if (navigator.sendBeacon(endpoint, blob)) return;
      }
      fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    } catch (_) {}
  }

  function trackCalculation() {
    const signature = calculationSignature();
    if (!initialized) {
      initialized = true;
      lastCalculationSignature = signature;
      return;
    }
    if (signature !== lastCalculationSignature) {
      lastCalculationSignature = signature;
      post("calculation");
    }
  }

  return {
    trackVisit: () => post("visit"),
    trackCalculation,
    trackDocumentation: () => post("documentation"),
  };
})();
function render() {
  renderSelectors();
  const s = S(),
    f = F(),
    c = C(),
    r = R(),
    inA = rating();
  syncInputsForRating(inA);
  const p = P(),
    desired = parseDk(st.desired),
    ikmin = parseDk(st.ikmin),
    ikmax = parseDk(st.ikmax),
    inc = parseDk(st.inc),
    name = `${f.frame}${c[0]} ${p}`;
  const lbl = labelsFor(s);
  $("trChoiceLabel").textContent = lbl.time;
  $("tsdChoiceLabel").textContent = lbl.shortTime;
  ["desired", "ikmin", "ikmax", "inc"].forEach((id) => ($(id).value = st[id]));
  $("method").value = st.method;
  $("img").src = s.image;
  $("badge").textContent = s.status;
  $("badge").className = "badge " + s.statusClass;
  $("title").textContent = `${s.brand} · ${s.series}`;
  $("sub").textContent = `${name} · ${r.name} · In ${fmtA(inA)}`;
  $("chipFrame").textContent = "Bryder: " + f.frame;
  const capacityIsUncertain = capacityUncertain(s, f, c);
  $("chipClass").textContent = capacityIsUncertain ? "Icu: uafklaret" : "Icu: " + c[1] + " kA";
  $("chipRating").textContent = "In: " + fmtA(inA);
  $("chipPoles").textContent = "Poler: " + p;
  $("warning").classList.toggle("hidden", !capacityIsUncertain && ikmax <= c[1]);
  $("warning").textContent = capacityIsUncertain
    ? "Icu er uafklaret: identificér bryderens konkrete produkt og kontrollér mærkningen."
    : `OBS: Ik max (${fmt(ikmax)} kA) er højere end bryderens Icu (${c[1]} kA). Er bryderen backupbeskyttet?`;
  $("requestWarning").classList.add("hidden");
  $("requestWarning").textContent = "";
  const residual = renderResidualControls(s, f, c, r, inA);
  let rows = [],
    out = [
      `${deviceLabel(s)}:`,
      name,
      "",
      `${s.brand} / ${s.series}`,
      `Relæ: ${r.name} ${fmtA(inA)}`,
      "",
      "Indstilling:",
    ];
  if (capacityIsUncertain) out.push("Icu: Uafklaret - identificér den konkrete brydervariant.");
  if (nsxDialUncertain(s, r, inA)) {
    const detail = "Uafklaret: producentkilderne er uenige om enkelte fysiske Ir-drejeknaptrin; kontrollér det konkrete relæ.";
    rows.push(`<tr><td>Ir-drejeknap</td><td>Kun fælles trin</td><td>${detail}</td></tr>`);
    out.push(`Ir-drejeknap kontrol: ${detail}`);
  }
  if (nsxFineRangeUncertain(s, r, inA)) {
    const detail = "Ir-finjusteringens gyldige trin og nedre grænse er ikke fuldt verificeret for 40/160 A. Kontrollér det konkrete relæ hos Schneider.";
    rows.push(`<tr><td>Ir-finjustering</td><td>Uafklaret</td><td>${detail}</td></tr>`);
    out.push(`Ir-finjustering kontrol: ${detail}`);
  }
  if (abbXt6630TimeUncertain(s, f, r, inA)) {
    const detail = "3, 12 og 36 s er fælles trin. t1 MAX afhænger af den konkrete XT6-udførelse og er ikke identificeret.";
    rows.push(`<tr><td>t1, begrænsning</td><td>XT6 630 A</td><td>${detail}</td></tr>`);
    out.push(`t1, begrænsning: ${detail}`);
  }
  const ioFactors = settingValues(r.io, f, inA),
    hasIo = ioFactors && ioFactors.length,
    bases = hasIo
      ? ioFactors.map((x) => settingAmpValue(x * inA))
      : [inA];
  const trValues = settingValues(r.tr, f, inA);
  const siMode = renderSiModeControls(r);
  const shortFunctionPending = r.shortCircuitSelector && siMode === "";
  const isdValues =
    shortFunctionPending || siMode === "I"
      ? []
      : settingValues(r.isd, f, inA);
  const tsdCfg =
    shortFunctionPending || siMode === "I"
      ? null
      : tsdSetting(r.tsd, f, inA);
  const selectedTr = renderNumericChoiceControls(
    "trPanel",
    "trChoice",
    "trInfo",
    "trChoice",
    trValues,
    secondsFmt,
    `Dokumenterede ${lbl.time}-trin`,
  );
  let selectedTsd = renderTsdControls(tsdCfg);
  const iiValues =
    shortFunctionPending || siMode === "S"
      ? []
      : settingValues(r.ii, f, inA);
  const earthFault = renderEarthFaultControls(r.earthFault, f, inA, lbl);
  const tmLSteps = namedStepsByRating(r.lStepsByRating, f, inA, ABB_TM_L_FACTORS);
  let irFactors = settingValues(r.ir, f, inA, [1]) || [1];
  const fineIrCfg = fineIrConfig(r.irFine, f.frame, inA);
  let ir = bestDialOrFineIr(bases, irFactors, fineIrCfg, desired);
  if (r.irRangeNeedsVerification && irFactors.every(isN)) {
    const min = settingAmpValue(inA * irFactors[0]);
    const marked = irFactors.some((factor) => Math.abs(inA * factor - desired) < 0.000001);
    if (desired > min + 0.000001 && desired < inA - 0.000001 && !marked) {
      ir = {
        verify: true,
        rangeMin: min,
        rangeMax: inA,
        status: `Mål ${fmtA(desired)}: fysisk skalatrin ikke verificeret`,
      };
    }
  }
  const mtzIrOpts = mtzIrOptions(s, r, inA, desired);
  const nsxFineIrOpts = nsxFineIrOptions(s, r, f, inA, bases, irFactors, desired);
  const irOpts = mtzIrOpts.length
    ? mtzIrOpts
    : nsxFineIrOpts.length
      ? nsxFineIrOpts
      : nsIrOptions(s, r, bases, desired);
  if (
    !mtzIrOpts.length &&
    !nsxFineIrOpts.length &&
    irOpts.length &&
    st.method !== "Minimum settings"
  ) {
    const signature = irSelectionSignature(s, f, r, inA, desired),
      suggested = bestIrOption(irOpts);
    if (suggested && st.irChoiceSignature !== signature) st.irSetting = suggested.id;
  }
  renderIrSettings(irOpts);
  const plugWrap = $("nsPlugConfirmWrap"), plugConfirm = $("nsPlugConfirm");
  const isNsPlug = s.series === "ComPacT NS" && irOpts.length > 0;
  const plugKey = [s.brand, s.series, f.frame, r.name, inA, p, isNsPlug ? st.irSetting : ""].join("|");
  if (plugKey !== nsPlugConfirmation.key) {
    nsPlugConfirmation.key = plugKey;
    nsPlugConfirmation.confirmed = false;
  }
  plugWrap.classList.toggle("hidden", !isNsPlug);
  plugWrap.style.display = isNsPlug ? "block" : "none";
  plugConfirm.checked = nsPlugConfirmation.confirmed;
  let relayPlugLabel = "";
  let irSettingMethod = "";
  let irAmpDisplay = !!r.irAmpDisplay;
  if (irOpts.length) {
    if (!irOpts.find((o) => o.id === st.irSetting)) st.irSetting = irOpts[0].id;
    const chosen = irOpts.find((o) => o.id === st.irSetting) || irOpts[0];
    if (mtzIrOpts.length) {
      irSettingMethod = chosen.name;
      irAmpDisplay = !!chosen.ampDisplay;
    } else if (chosen.fine) {
      irSettingMethod = chosen.name;
    } else if (chosen.id !== "standard") {
      relayPlugLabel =
        chosen.id === "lower" ? "Low setting plug" : `${chosen.name} plug`;
    }
    if (chosen.fine) {
      ir = bestFineIr(bases, chosen.fineCfg, desired);
    } else {
      irFactors = chosen.ir;
      ir = best(bases, irFactors, desired);
    }
  }
  if (nsxFineRangeUncertain(s, r, inA) && desired > 0 && ir && ir.error) {
    ir = { verify:true, status:"Uafklaret: Ir-finjusteringens nedre grænse og trin er ikke fuldt verificeret for dette relæ." };
  }
  if (tmLSteps) {
    const tableChoice = namedStepSelectionByLimit(tmLSteps, desired);
    const calculatedIndex = ir && !ir.error && !ir.verify ? abbTmSelectedLIndex(ir) : -1;
    const tableIndex = tableChoice && !tableChoice.error ? tableChoice.index : -1;
    const differs = calculatedIndex >= 0
      ? Math.abs(ir.value - tmLSteps[calculatedIndex].value) > 0.000001
      : ir && ir.error && Math.abs(ir.minValue - tmLSteps[0].value) > 0.000001;
    if (calculatedIndex !== tableIndex || differs) {
      ir = {
        verify: true,
        status: "ABB-tabel og faktorberegning afviger. Den faktiske I1-indstilling skal afklares med ABB for det konkrete relæ.",
      };
    }
  }
  renderRelaySuggestion(s, f, r, inA, p, desired, ir);
  const overloadOk = ir && !ir.verify && !ir.error;
  const isdUsesIn = r.isdBase === "In" || r.isdBaseByFrame?.[f.frame] === "In";
  const shortBaseName = isdUsesIn ? "In" : lbl.overload;
  const shortBaseValue = isdUsesIn ? inA : ir && ir.value;
  const autoI2 =
    overloadOk && isdValues && isdValues.length && isdValues.every(isN)
      ? under(isdValues, shortBaseValue, ikmin * 1000 * 0.8, s.series === "3VA" && r.name === "ETU850 LSI")
      : null;
  const i2Dip = renderDipThresholdControl(
    "i2Panel",
    "i2Choice",
    "i2Info",
    "i2Choice",
    lbl.short,
    isdValues,
    shortBaseValue,
    ikmin * 1000 * 0.8,
    autoI2,
    !!r.physicalDipThresholds && overloadOk,
  );
  if (i2Dip && i2Dip.choice === "OFF") selectedTsd = renderTsdControls(null);
  const i2Off = i2Dip && i2Dip.choice === "OFF";
  const iiLimit =
    isdValues && isdValues.length && !i2Off
      ? ikmax * 1000 * 0.8
      : ikmin * 1000 * 0.8;
  const nsxNeutral = renderNsxNeutralControl(s, f, r, inA, p);
  // Keep documented textual I3 data on the existing verification path; only
  // the Ekip Dip control itself requires numeric, physically selectable steps.
  const autoI3 = under(iiValues, inA, iiLimit, s.series === "3VA" && r.name === "ETU850 LSI");
  const i3Dip = renderDipThresholdControl(
    "i3Panel",
    "i3Choice",
    "i3Info",
    "i3Choice",
    lbl.instant,
    iiValues,
    inA,
    iiLimit,
    autoI3,
    !!r.physicalDipThresholds,
  );
  const i3Off = i3Dip && i3Dip.choice === "OFF";
  const hasActiveShortProtection =
    (isdValues && isdValues.length && !i2Off) ||
    (iiValues && iiValues.length && !i3Off);
  const noActiveShortProtection =
    !!r.physicalDipThresholds && !shortFunctionPending && !hasActiveShortProtection;
  st.documentationIssues = [];
  if (s.series === "ComPacT NS" && selectedTr === 0.5)
    st.documentationIssues.push("tr 0,5 s har variantafhængig referenceværdi ved 6 × Ir; identificér relæet og kontrollér karakteristikken.");
  if (nsxNeutral === "") st.documentationIssues.push("Vælg faktisk neutralindstilling for 4P.");
  if (nsxNeutral === "osn") st.documentationIssues.push("OSN-neutralbeskyttelse er ikke understøttet; kontrollér det konkrete relæ.");
  const addCalculationError = (label, calculation) => {
    if (!calculation || !calculation.error) return;
    const issue = `Ugyldig ${label}-indstilling.`;
    if (!st.documentationIssues.includes(issue)) st.documentationIssues.push(issue);
  };
  addCalculationError(lbl.overload, ir);
  if (ir && ir.verify) st.documentationIssues.push(`Uafklaret ${lbl.overload}-indstilling: ${ir.status || V}.`);
  if (isdValues && isdValues.length && !isdValues.every(isN))
    st.documentationIssues.push(`Uafklaret ${lbl.short}-indstilling: ${statusText(isdValues)}.`);
  if (iiValues && iiValues.length && !iiValues.every(isN))
    st.documentationIssues.push(`Uafklaret ${lbl.instant}-indstilling: ${statusText(iiValues)}.`);
  if (i2Dip && i2Dip.choice === "AUTO") addCalculationError(lbl.short, autoI2);
  if (i3Dip && i3Dip.choice === "AUTO") addCalculationError(lbl.instant, autoI3);
  const isEkipDip = s.brand === "ABB" && r.physicalDipThresholds;
  const validateDipThreshold = (dip, base, label) => {
    if (!dip || dip.choice === "OFF") return null;
    if (!isN(dip.factor) || !isN(base) || !Number.isFinite(dip.factor * base) || dip.factor <= 0 || base <= 0) {
      st.documentationIssues.push(`FEJL: Aktiv ${label} kan ikke beregnes.`);
      return null;
    }
    return dip.factor * base;
  };
  if (isEkipDip) {
    const i2Amp = validateDipThreshold(i2Dip, shortBaseValue, "I2");
    const i3Amp = validateDipThreshold(i3Dip, inA, "I3");
    const i1Amp = overloadOk && isN(ir.value) && Number.isFinite(ir.value) ? ir.value : null;
    const lsRules = ["Ekip Dip LSI", "Ekip Dip LSIG"].includes(r.name);
    const xt24Rules = lsRules && ["XT2", "XT4"].includes(f.frame);
    const lEqualsSRules = (lsRules && ["XT2", "XT4", "XT5", "XT6"].includes(f.frame)) || (["XT2", "XT4", "XT5", "XT6"].includes(f.frame) && r.name === "Ekip Dip LS/I");
    const lEqualsIRules = xt24Rules || (["XT2", "XT4", "XT5", "XT6"].includes(f.frame) && r.name === "Ekip Dip LS/I");
    const equal = (a, b) => a !== null && b !== null && Math.abs(a - b) <= 0.000001;
    const issues = [];
    if (lEqualsSRules && equal(i1Amp, i2Amp)) issues.push("I1 = I2");
    if (lEqualsIRules && equal(i1Amp, i3Amp)) issues.push("I1 = I3");
    if (lsRules && i2Amp !== null && i3Amp !== null && i2Amp >= i3Amp - 0.000001) issues.push("I2 ≥ I3");
    for (const issue of issues) {
      const message = `FEJL: ABB parameterinkonsistens: ${issue}.`;
      st.documentationIssues.push(message);
      out.push(message);
      rows.push(`<tr><td>Kontrol</td><td>ABB parameterinkonsistens</td><td class="statusError">${message}</td></tr>`);
    }
  }
  const isAbbTouch = s.brand === "ABB" && ["Ekip Touch", "Ekip Hi-Touch"].includes(r.name);
  const validAuto = (value) => value && !value.error && !value.verify && isN(value.factor);
  if (isAbbTouch && (s.series === "Emax 2" || (s.series === "Tmax XT" && ["XT5", "XT7"].includes(f.frame))) && validAuto(autoI2) && validAuto(autoI3)) {
    const i2Amp = autoI2.factor * shortBaseValue;
    const i3Amp = autoI3.factor * inA;
    const problems = [];
    if (i2Amp >= i3Amp - 0.000001) problems.push("I2 ≥ I3");
    if (s.series === "Emax 2" && overloadOk && isN(ir.value) && ir.value >= i2Amp - 0.000001) problems.push("I1 ≥ I2");
    for (const problem of problems) {
      const message = `FEJL: ABB parameterinkonsistens: ${problem}.`;
      st.documentationIssues.push(message);
      out.push(message);
      rows.push(`<tr><td>Kontrol</td><td>ABB parameterinkonsistens</td><td class="statusError">${message}</td></tr>`);
    }
  }
  if (noActiveShortProtection)
    st.documentationIssues.push("Ingen aktiv kortslutningsbeskyttelse: I2 og I3 er OFF eller inaktive.");
  $("shortProtectionWarning").classList.toggle("hidden", !noActiveShortProtection);
  $("shortProtectionWarning").textContent = noActiveShortProtection
    ? "ADVARSEL: Ingen aktiv kortslutningsbeskyttelse. I2 og I3 er OFF eller inaktive."
    : "";
  if (noActiveShortProtection)
    out.push("ADVARSEL: Ingen aktiv kortslutningsbeskyttelse (I2/I3 er OFF eller inaktive).");
  out[4] = `Relæ: ${r.name} ${fmtA(inA)}${relayPlugLabel ? ` - ${relayPlugLabel}` : ""}`;
  if (irSettingMethod && !ir.fine) {
    rows.push(
      `<tr><td>Ir setting method</td><td>MasterPact MTZ MicroLogic X</td><td>${irSettingMethod}</td></tr>`,
    );
    out.push(`Ir setting method: ${irSettingMethod}`);
  }
  if (hasIo && !ir.verify && !ir.error && !ir.fine) {
    const dialLabel = r.irDialPreset ? "Ir-drejeknap" : "Io";
    rows.push(`<tr><td>${dialLabel}</td><td>${range(bases, ir.base, fmtA)}</td><td>${fmtA(ir.base)}</td></tr>`);
    out.push(`${dialLabel}: ${fmtA(ir.base)}`);
  } else if (hasIo && ir.verify) {
    out.push((r.irDialPreset ? "Ir-drejeknap: " : "Io: ") + (ir.status || V));
  }
  const ref = hasIo ? "Io" : "In";
  if (ir.verify) {
    const status = ir.status || V;
    const available = ir.rangeMin !== undefined
      ? `${fmtA(ir.rangeMin)} - ikke verificeret - ${fmtA(ir.rangeMax)}`
      : status;
    rows.push(`<tr><td>${lbl.overload}</td><td>${available}</td><td>${status}</td></tr>`);
    out.push(lbl.overload + ": " + status);
  } else if (ir.error) {
    const msg = `Ønsket indstillingsstrøm ${fmt(desired)}A er lavere end lavest mulige ${lbl.overload} ${fmtA(ir.minValue)} for valgt relæstørrelse.`;
    $("requestWarning").classList.remove("hidden");
    $("requestWarning").textContent = msg;
    rows.push(
      `<tr><td>${lbl.overload}</td><td class="statusError">FEJL</td><td class="statusError">${msg}</td></tr>`,
    );
    out.push(`${lbl.overload}: FEJL - ${msg}`);
  } else {
    const min = ir.fine
      ? ir.minValue
      : Math.min(...bases) * Math.min(...irFactors);
    const msg =
      desired < min
        ? `Ønsket indstillingsstrøm ${fmt(desired)}A er lavere end lavest mulige ${lbl.overload} ${fmtA(min)} for valgt relæstørrelse.`
        : "";
    $("requestWarning").classList.toggle("hidden", !msg);
    $("requestWarning").textContent = msg;
    if (ir.fine) {
      rows.push(
        `<tr><td>Ir-drejeknap</td><td>${range(bases, ir.base, fmtA)}</td><td>${fmtA(ir.base)} (forindstilling)</td></tr>`,
        `<tr><td>${lbl.overload}</td><td>${fmtA(ir.minValue)} - ${fmtA(ir.base)}; ${fmt(ir.step)} A-trin</td><td>${fmtA(ir.value)} (keypad-finjustering)</td></tr>`,
      );
      out.push(`Ir-drejeknap: ${fmtA(ir.base)} (forindstilling)`);
      out.push(
        `${lbl.overload}: ${fmtA(ir.value)} (keypad-finjustering, ${fmt(ir.step)} A-trin)`,
      );
    } else if (irAmpDisplay || r.irDialPreset) {
      const ampValues = r.irDialPreset ? bases : irFactors.map((factor) => Number((factor * inA).toFixed(6)));
      rows.push(
        `<tr><td>${lbl.overload}</td><td>${range(ampValues, ir.value, fmtA)}</td><td>Ir = ${fmtA(ir.value)}</td></tr>`,
      );
      out.push(`${lbl.overload}: ${fmtA(ir.value)}`);
      if (r.irDialPreset && !fineIrCfg) {
        out.push("Bemærk: Kun dokumenterede drejeknapsværdier er modelleret; keypad-finjustering kræver særskilt kontrol.");
      }
    } else if (tmLSteps) {
      const selectedIndex = abbTmSelectedLIndex(ir);
      const selectedStep = tmLSteps[selectedIndex] || tmLSteps[tmLSteps.length - 1];
      rows.push(
        `<tr><td>${lbl.overload}</td><td>${namedStepsHtml(tmLSteps, selectedIndex)}</td><td>${namedStepLabel(selectedStep)}</td></tr>`,
      );
      out.push(`${lbl.overload}: ${namedStepLabel(selectedStep)}`);
    } else {
      rows.push(
        `<tr><td>${lbl.overload}</td><td>${range(irFactors, ir.factor, fmt)}</td><td>${fmt(ir.factor)} × ${ref} = ${fmtA(ir.value)}</td></tr>`,
      );
      out.push(`${lbl.overload}: ${fmt(ir.factor)} × ${ref} = ${fmtA(ir.value)}`);
    }
    if (msg) out.push("Bemærk: " + msg);
  }
  if (r.trFixed) {
    rows.push(`<tr><td>${lbl.time}</td><td>Fast</td><td>${r.trFixed}</td></tr>`);
    out.push(lbl.time + ": " + r.trFixed);
  } else if (trValues && trValues.length) {
    if (!trValues.every(isN)) {
      const status = statusText(trValues);
      rows.push(`<tr><td>${lbl.time}</td><td>${status}</td><td>${status}</td></tr>`);
      out.push(lbl.time + ": " + status);
    } else {
      const tr = selectedTr ?? trValues[0];
      const trRef = r.trReference ? ` ved ${r.trReference}` : "";
      rows.push(
        `<tr><td>${lbl.time}</td><td>${range(trValues, tr, secondsFmt)}</td><td>${secondsFmt(tr)}${trRef}</td></tr>`,
      );
      out.push(lbl.time + ": " + secondsFmt(tr) + trRef);
      if (s.series === "ComPacT NS" && tr === 0.5) {
        const basic = r.name === "MicroLogic 2.0" ? "Basic" : r.name === "MicroLogic 7.0" ? "P (standardkurve)" : "Basic/P (standardkurve)";
        const ae = r.name === "MicroLogic 7.0" ? "A" : "A/E";
        const detail = `Indstilling 0,5 s: ved 6 × Ir angiver Schneider ${basic} 0,7 s (0 til -40 %) og ${ae} 0,5 s (0 til -20 %). Ved 7,2 × Ir angives ${basic} 0,7 s (0 til -60 %) og ${ae} 0,34 s (0 til -20 %). Identificér relævariant og kontrollér karakteristikken.`;
        rows.push(`<tr><td>tr reference</td><td>6 × Ir, kold tilstand</td><td>${detail}</td></tr>`);
        out.push(`tr reference: ${detail}`);
      }
    }
  }
  if (r.shortCircuitSelector) {
    const modeText =
      siMode === "S"
        ? "S aktiv: I2/t2"
        : siMode === "I"
          ? "I aktiv: I3"
          : "Vælg S eller I";
    rows.push(
      `<tr><td>S/I</td><td>${r.shortCircuitSelector}</td><td>${modeText}</td></tr>`,
    );
    out.push(`S/I DIP-switch: ${modeText}`);
  }
  if (isdValues && isdValues.length) {
    if (!isdValues.every(isN)) {
      const status = statusText(isdValues);
      rows.push(`<tr><td>${lbl.short}</td><td>${status}</td><td>${status}</td></tr>`);
      out.push(lbl.short + ": " + status);
    } else if (overloadOk) {
      const isd = autoI2;
      const off = i2Off;
      if (off) {
        rows.push(
          `<tr><td>${lbl.short}</td><td>OFF / ${range(isdValues, isdValues[0], fmt)}</td><td>OFF</td></tr>`,
        );
        out.push(`${lbl.short}: OFF`);
      } else if (isd.verify) {
        const status = isd.status || V;
        rows.push(`<tr><td>${lbl.short}</td><td>${status}</td><td>${status}</td></tr>`);
        out.push(lbl.short + ": " + status);
      } else if (isd.error) {
        addCalculationError(lbl.short, isd);
        rows.push(
          `<tr><td>${lbl.short}</td><td class="statusError">FEJL</td><td class="statusError">Laveste ${lbl.short} ${fmtA(isd.value)} er højere end grænse ${fmtA(isd.limit)}</td></tr>`,
        );
        out.push(
          `${lbl.short}: FEJL - laveste ${lbl.short} er højere end Ik min-grænse`,
        );
      } else {
        const factor = i2Dip && i2Dip.factor !== null ? i2Dip.factor : isd.factor;
        if (r.isdDial) {
          const dial = r.isdDial.find((value) => value >= factor);
          if (dial !== undefined) {
            rows.push(`<tr><td>Isd-drejeknap</td><td>Dokumenteret forindstilling</td><td>${fmt(dial)} × Ir</td></tr>`);
            out.push(`Isd-drejeknap: ${fmt(dial)} × Ir`);
          }
        }
        const available = r.physicalDipThresholds
          ? `OFF / ${range(isdValues, factor, fmt)}`
          : range(isdValues, factor, fmt);
        rows.push(
          `<tr><td>${lbl.short}</td><td>${available}</td><td>${off ? "OFF" : `${fmt(factor)} × ${shortBaseName} = ${fmtA(factor * shortBaseValue)}`}</td></tr>`,
        );
        out.push(
          off
            ? `${lbl.short}: OFF`
            : `${lbl.short}: ${fmt(factor)} × ${shortBaseName} = ${fmtA(factor * shortBaseValue)}`,
        );
      }
    }
  }
  if (r.instantaneousIsd) {
    rows.push('<tr><td>Beskyttelsesfunktion</td><td>Isd</td><td>Momentan kortslutningsbeskyttelse; ingen justerbar korttidsforsinkelse.</td></tr>');
    out.push("Isd-funktion: Momentan kortslutningsbeskyttelse; ingen justerbar korttidsforsinkelse.");
  }
  const tsdRow =
    i2Dip && i2Dip.choice === "OFF"
      ? null
      : renderTsdRow(tsdCfg, selectedTsd, lbl.shortTime);
  if (tsdRow) {
    rows.push(tsdRow.row);
    out.push(tsdRow.output);
  }
  let instantWritten = false;
  if (iiValues && iiValues.length) {
    const lim = iiLimit,
      ii = autoI3;
    const off = i3Off;
    if (off) {
      rows.push(
        `<tr><td>${lbl.instant}</td><td>OFF / ${range(iiValues, iiValues[0], fmt)}</td><td>OFF</td></tr>`,
      );
      out.push(`${lbl.instant}: OFF`);
      instantWritten = true;
    } else if (ii.verify) {
      const status = ii.status || V;
      rows.push(`<tr><td>${lbl.instant}</td><td>${status}</td><td>${status}</td></tr>`);
      out.push(lbl.instant + ": " + status);
      instantWritten = true;
    } else if (ii.error) {
      addCalculationError(lbl.instant, ii);
      rows.push(
        `<tr><td>${lbl.instant}</td><td class="statusError">FEJL</td><td class="statusError">Laveste ${lbl.instant} ${fmtA(ii.value)} er højere end grænse ${fmtA(ii.limit)}</td></tr>`,
      );
      out.push(
        `${lbl.instant}: FEJL - laveste ${lbl.instant} er højere end grænse`,
      );
      instantWritten = true;
    } else {
      const factor = i3Dip && i3Dip.factor !== null ? i3Dip.factor : ii.factor;
      const available = r.physicalDipThresholds
        ? `OFF / ${range(iiValues, factor, fmt)}`
        : range(iiValues, factor, fmt);
      rows.push(
        `<tr><td>${lbl.instant}</td><td>${available}</td><td>${off ? "OFF" : `${fmt(factor)} × In = ${fmtA(factor * inA)}`}</td></tr>`,
      );
      out.push(
        off
          ? `${lbl.instant}: OFF`
          : `${lbl.instant}: ${fmt(factor)} × In = ${fmtA(factor * inA)}`,
      );
      instantWritten = true;
    }
  }
  if (r.iiByRating) {
    const raw = ratingSetting(r.iiByRating, f, inA);
    const conflictingNsxIi = s.series === "ComPacT NSX" && r.name === "MicroLogic 2.3" && inA === 630;
    const txt = conflictingNsxIi
      ? "Uafklaret: 6900 A (produktdata) / 6930 A (manual)"
      : settingText(raw, inA);
    if (conflictingNsxIi)
      st.documentationIssues.push("Ii 630 A: producentens produktdata angiver 6900 A, men manualen angiver 6930 A. Kontrollér den konkrete udløser hos Schneider.");
    if (!raw || raw === V || raw === NOT_DOCUMENTED || /\d\s*[-–]\s*\d/.test(String(raw)))
      st.documentationIssues.push(`Uafklaret ${lbl.instant}-indstilling.`);
    if (txt) {
      rows.push(
        `<tr><td>${lbl.instant}</td><td>Fast/angivet</td><td>${txt}</td></tr>`,
      );
      out.push(lbl.instant + ": " + txt);
      instantWritten = true;
    }
  }
  if (r.imStepsByRating) {
    const steps = namedStepsByRating(r.imStepsByRating, f, inA);
    if (steps) {
      const selected = namedStepSelectionByLimit(steps, ikmin * 1000 * 0.8);
      if (selected && selected.error) {
        addCalculationError(lbl.magnetic, selected);
        rows.push(
          `<tr><td>${lbl.magnetic}</td><td>${namedStepsHtml(steps)}</td><td class="statusError">Laveste ${lbl.magnetic} ${fmtAUnit(selected.step.value)} er højere end grænse ${fmtAUnit(selected.limit)}</td></tr>`,
        );
        out.push(
          `${lbl.magnetic}: FEJL - laveste ${lbl.magnetic} er højere end Ik min-grænse`,
        );
      } else if (selected) {
        const txt = namedStepLabel(selected.step);
        rows.push(
          `<tr><td>${lbl.magnetic}</td><td>${namedStepsHtml(steps, selected.index)}</td><td>${txt}</td></tr>`,
        );
        out.push(`${lbl.magnetic}: ${txt}`);
      }
      instantWritten = true;
    }
  } else if (r.imFixedByRating) {
    const fixedI3 = ratingSetting(r.imFixedByRating, f, inA);
    if (fixedI3) {
      const txt = fixedI3Text(fixedI3, inA);
      rows.push(
        `<tr><td>${lbl.magnetic}</td><td>ABB fast I3</td><td>${txt}</td></tr>`,
      );
      out.push(lbl.magnetic + ": " + txt);
      instantWritten = true;
    }
  } else if (r.imByRating && !instantWritten) {
    const raw = ratingSetting(r.imByRating, f, inA) || V;
    const conflictingNsxmIi = s.series === "ComPacT NSXm" && r.name === "TM-D" && [25, 32, 40].includes(inA);
    const txt = conflictingNsxmIi
      ? "Uafklaret: 500 A (manual 2016) / 600 A (nyere manual); kontrollér den konkrete bryder hos Schneider"
      : settingText(raw, inA);
    if (conflictingNsxmIi)
      st.documentationIssues.push("Ii: Schneider angiver forskellige værdier i ældre og nyere manualer; den konkrete bryder skal identificeres.");
    if (raw === V || raw === NOT_DOCUMENTED || /\d\s*[-–]\s*\d/.test(String(raw)))
      st.documentationIssues.push(`Uafklaret ${lbl.magnetic}-indstilling.`);
    if (txt) {
      rows.push(
        `<tr><td>${lbl.magnetic}</td><td>Fast/angivet</td><td>${txt}</td></tr>`,
      );
      out.push(lbl.magnetic + ": " + txt);
      instantWritten = true;
    }
  }
  if (earthFault) {
    const { factors, choice, timeCfg, selectedTime } = earthFault;
    const available = `OFF / ${factors.map((factor) => fmt(factor)).join("/")} × In`;
    rows.push(
      `<tr><td>G</td><td>Indbygget jordfejl</td><td>${r.earthFault.method}; I4/t4, ikke RCD</td></tr>`,
    );
    out.push(`G: Indbygget jordfejlsbeskyttelse via ${r.earthFault.method}; ikke RCD`);
    if (choice === "OFF") {
      rows.push(`<tr><td>${lbl.earth}</td><td>${available}</td><td>OFF</td></tr>`);
      out.push(`${lbl.earth}: OFF`);
    } else if (choice) {
      const factor = Number(choice);
      rows.push(
        `<tr><td>${lbl.earth}</td><td>${available}</td><td>${fmt(factor)} × In = ${fmtA(factor * inA)}</td></tr>`,
      );
      out.push(`${lbl.earth}: ${fmt(factor)} × In = ${fmtA(factor * inA)}`);
      if (timeCfg) {
        const timeDetail = `${timeCfg.summary || "Dokumenterede producentvalg"}${
          timeCfg.reference ? `; ref. ${timeCfg.reference}` : ""
        }`;
        const value = selectedTime ? selectedTime.label : `Vælg ${lbl.earthTime}`;
        rows.push(
          `<tr><td>${lbl.earthTime}</td><td>${timeDetail}</td><td>${value}</td></tr>`,
        );
        out.push(`${lbl.earthTime}: ${value}`);
      }
    } else {
      rows.push(
        `<tr><td>${lbl.earth}</td><td>${available}</td><td>Vælg ${lbl.earth}</td></tr>`,
      );
      out.push(`${lbl.earth}: Vælg ${lbl.earth}`);
    }
  }
  if (residual) {
    const kind = residual.kind === "module" ? "Separat modul" : "Integreret i relæ";
    rows.push(
      `<tr><td>Fejlstrøm</td><td>${kind}</td><td>${residual.device}</td></tr>`,
    );
    out.push("", residual.alarmOnly ? "Fejlstrømsalarm: Ingen automatisk udkobling ved fejlstrøm." : "Fejlstrømsbeskyttelse:", `Modul eller relætype: ${residual.device}`);
    if (residual.sensitivity) {
      rows.push(
        `<tr><td>IΔn</td><td>Følsomhed</td><td>${residual.sensitivity}</td></tr>`,
      );
      out.push(`Følsomhed: ${residual.sensitivity}`);
    }
    if (residual.type) {
      rows.push(`<tr><td>Type</td><td>Fejlstrøm</td><td>${residual.type}</td></tr>`);
      out.push(`Type: ${residual.type}`);
    }
    if (residual.delay) {
      rows.push(
        `<tr><td>Δt</td><td>Forsinkelse</td><td>${residual.delay}</td></tr>`,
      );
      out.push(`Forsinkelse: ${residual.delay}`);
    }
  }
  if (r.residualCurrent?.alarmOnly && (!residual || !residual.alarmOnly)) {
    rows.push("<tr><td>Fejlstrømsalarm</td><td>Integreret i relæ</td><td>Kun alarm; ingen automatisk udkobling ved fejlstrøm. Indstilling mangler.</td></tr>");
    out.push("", "Fejlstrømsalarm: Kun alarm; ingen automatisk udkobling ved fejlstrøm. Indstilling mangler.");
  }
  if (nsxNeutral !== null) {
    let detail = "Vælg faktisk neutralindstilling";
    if (nsxNeutral === "off") detail = r.irDialPreset ? "OFF" : "OFF (4P 3D)";
    if (nsxNeutral === "osn") detail = "OSN valgt - ikke understøttet; kontrollér producentens dokumentation";
    if (nsxNeutral === "half" || nsxNeutral === "full") {
      const factor = nsxNeutral === "half" ? 0.5 : 1;
      const label = r.irDialPreset ? `${factor * 100} % af faseindstillinger` : nsxNeutral === "half" ? "3D + N/2" : "4P 4D";
      if (overloadOk && autoI2 && !autoI2.error && !autoI2.verify) {
        detail = `${label}: Ir,N = ${fmtA(ir.value * factor)}; Isd,N = ${fmtA(autoI2.value * factor)}`;
      } else {
        detail = `${label}: faseindstillinger skal først være gyldige`;
      }
    }
    const neutralRange = nsxAdvanced40NeutralUncertain(s, r, inA, p) ? "OFF / 50 % uafklaret / 100 % / OSN" : $("nsxNeutralChoice").querySelector('option[value="half"]').disabled ? (r.irDialPreset ? "OFF / 100 % / OSN" : "OFF / 100 %") : (r.irDialPreset ? "OFF / 50 % / 100 % / OSN" : "OFF / 50 % / 100 %");
    rows.push(`<tr><td>Neutral</td><td>${neutralRange}</td><td>${detail}</td></tr>`);
    out.push(`Neutral: ${detail}`);
  }
  if (s.series === "ComPacT NSX" && r.name === "MicroLogic Vigi 4.2" && inA === 40 && p === "4P") {
    const detail = "Producentkilderne er uenige om 50 % neutral. Kontrollér den konkrete relæfront; dokumentation kan ikke kopieres.";
    rows.push(`<tr><td>Neutral, kildeforskel</td><td>Vigi 4.2 40 A</td><td>${detail}</td></tr>`);
    out.push(`Neutral, kildeforskel: ${detail}`);
  }
  if (nsxAdvanced40NeutralUncertain(s, r, inA, p)) {
    const detail = "Producentkilderne er uenige om 50 % neutral. Valget er uafklaret; kontrollér det konkrete relæ hos Schneider.";
    rows.push(`<tr><td>Neutral, kildeforskel</td><td>5.2/6.2 40 A</td><td>${detail}</td></tr>`);
    out.push(`Neutral, kildeforskel: ${detail}`);
  }
  if (s.series === "MasterPact MTZ" && r.name === "MicroLogic X") {
    rows.push('<tr><td>Relævariant</td><td>MicroLogic X</td><td>Ikke identificeret. Isd/tsd/Ii gælder kun 5.0/6.0/7.0 X; yderligere funktioner kan mangle.</td></tr>');
    out.push("Relævariant: Ikke identificeret. Isd/tsd/Ii gælder kun 5.0/6.0/7.0 X; yderligere funktioner kan mangle.");
  }
  if (s.brand === "Siemens" && s.series === "3WA") {
    const detail = "Icw/Ics-grænser og fulde beskyttelsesindstillinger er ikke identificeret; kontrollér det konkrete produkt og parameteropsætningen.";
    rows.push(`<tr><td>3WA kontrol</td><td>Ufuldstændig</td><td>${detail}</td></tr>`);
    out.push(`3WA kontrol: ${detail}`);
    if (r.name.includes("LSIG")) {
      rows.push('<tr><td>G</td><td>Jordfejl</td><td>G-beskyttelsen er ikke modelleret som indstilling.</td></tr>');
      out.push("G: Jordfejlsbeskyttelsen er ikke modelleret som indstilling.");
    }
  }
  if (s.brand === "Siemens" && s.series === "3WL") {
    const detail = "Udløserversion, neutral/G og produktgrænser er ikke fuldt identificeret; kontrollér det konkrete produkt.";
    rows.push(`<tr><td>3WL kontrol</td><td>Ufuldstændig</td><td>${detail}</td></tr>`);
    out.push(`3WL kontrol: ${detail}`);
    if (r.name === "ETU15B")
      out.push("ETU15B: Ir-trin afhænger af udløserversion; kontrollér relæfronten.");
  }
  if (s.brand === "Siemens" && s.series === "3VA") {
    const detail = "Neutral, relæfunktioner og fysisk udløserversion er ikke fuldt identificeret; kontrollér det konkrete produkt.";
    rows.push(`<tr><td>3VA kontrol</td><td>Ufuldstændig</td><td>${detail}</td></tr>`);
    out.push(`3VA kontrol: ${detail}`);
    if (f.frame === "3VA25 1000" && r.name === "ETU850 LSI") {
      const variantDetail = "Producentkilderne er uenige om ETU850 LSI på 3VA25. Kontrollér produktnummer og om en eventuel G-beskyttelse findes og er indstillet.";
      rows.push(`<tr><td>3VA25 variant</td><td>Uafklaret</td><td>${variantDetail}</td></tr>`);
      out.push(`3VA25 variant: ${variantDetail}`);
    }
    if (["ETU360 LSIG", "ETU660 LSIG"].includes(r.name)) {
      rows.push('<tr><td>G</td><td>Jordfejl</td><td>G-beskyttelsen er ikke modelleret som indstilling.</td></tr>');
      out.push("G: Jordfejlsbeskyttelsen er ikke modelleret som indstilling.");
    }
  }
  if (s.series === "ComPacT NSXm" && p === "4P") {
    if (r.name === "MicroLogic 4.1") {
      const detail = "Frame- og produktvariant er ikke entydigt identificeret.";
      rows.push(`<tr><td>Produktvariant</td><td>4P-variant ikke identificeret</td><td>${detail}</td></tr>`);
      out.push(`Produktvariant: ${detail}`);
    } else {
      const detail = "Ikke afklaret: identificér neutralbeskyttelsen på den konkrete 4P-bryder.";
      rows.push(`<tr><td>Neutral</td><td>4P-variant ikke identificeret</td><td>${detail}</td></tr>`);
      out.push(`Neutral: ${detail}`);
    }
  }
  if (nsxmFrameNamingUncertain(s, r, inA)) {
    const detail = "Producentkilderne bruger forskellige NSXm63/100/160-betegnelser. Det er ikke i sig selv bevis for forskellig hardware. Kontrollér det konkrete produktnummer og producentens dokumentation.";
    rows.push(`<tr><td>NSXm produkt</td><td>Betegnelse uafklaret</td><td>${detail}</td></tr>`);
    out.push(`NSXm produkt: ${detail}`);
  }
  if (s.series === "ComPacT NSX" && r.irDialPreset && p === "3P") {
    const detail = r.name.includes("Vigi 7.")
      ? "Separat neutraloverstrømsbeskyttelse via ENCT er ikke angivet for MicroLogic 7 3P i producentens manual."
      : "Eventuel ekstern neutraltransformer (ENCT) og dens indstillinger er ikke identificeret.";
    rows.push(`<tr><td>Neutral</td><td>3P</td><td>${detail}</td></tr>`);
    out.push(`Neutral: ${detail}`);
  }
  if (s.series === "ComPacT NSX" && r.irDialPreset && p === "4P") {
    rows.push('<tr><td>Neutral, begrænsning</td><td>OSN</td><td>OSN er ikke fuldt modelleret; kontrollér den konkrete udløser.</td></tr>');
    out.push("Neutral, begrænsning: OSN er ikke fuldt modelleret; kontrollér den konkrete udløser.");
  }
  if (s.series === "ComPacT NSX" && r.name === "TM-D" && p === "4P") {
    rows.push('<tr><td>Neutral</td><td>4P</td><td>Ikke identificeret: kontrollér den konkrete relæudførelse.</td></tr>');
    out.push("Neutral: Ikke identificeret; kontrollér den konkrete relæudførelse.");
  }
  if (s.brand === "ABB" && s.series === "Tmax XT" && ["TMD", "TMA"].includes(r.name) && p === "4P") {
    rows.push('<tr><td>Neutral</td><td>4P</td><td>Ikke identificeret: kontrollér den konkrete relæudførelse.</td></tr>');
    out.push("Neutral: Ikke identificeret; kontrollér den konkrete relæudførelse.");
  }
  if (s.series === "ComPacT NS" && p === "4P") {
    rows.push('<tr><td>Neutral</td><td>4P</td><td>Ikke identificeret: kontrollér den konkrete neutralindstilling.</td></tr>');
    out.push("Neutral: Ikke identificeret; kontrollér den konkrete neutralindstilling.");
  }
  if (s.series === "ComPacT NS" && p === "3P" && ["MicroLogic 5.0", "MicroLogic 6.0", "MicroLogic 7.0"].includes(r.name)) {
    const detail = "Ikke identificeret: MicroLogic P kan beskytte neutral via ekstern føler; A/E har ikke neutralbeskyttelse på 3P. Kontrollér den konkrete variant og føler.";
    rows.push(`<tr><td>Neutral</td><td>3P, variantafhængig</td><td>${detail}</td></tr>`);
    out.push(`Neutral: ${detail}`);
  }
  if (s.series === "ComPacT NS" && r.name === "MicroLogic 6.0") {
    rows.push('<tr><td>G</td><td>Jordfejl</td><td>Ig/tg er ikke modelleret.</td></tr>');
    out.push("G: Ig/tg er ikke modelleret.");
  }
  if (s.series === "ComPacT NS" && r.name === "MicroLogic 7.0") {
    rows.push('<tr><td>Fejlstrøm</td><td>Ekstern sensor</td><td>Indstillinger og sensor er ikke modelleret.</td></tr>');
    out.push("Fejlstrøm: Indstillinger og ekstern sensor er ikke modelleret.");
  }
  if (s.series === "ComPacT NS" && ["MicroLogic 5.0", "MicroLogic 6.0", "MicroLogic 7.0"].includes(r.name)) {
    const detail = "Relævarianten er ikke identificeret. MicroLogic P har Ir-finjustering i 1 A-trin samt yderligere tr- og Isd-trin, som ikke vises.";
    rows.push(`<tr><td>Relævariant</td><td>Ikke identificeret</td><td>${detail}</td></tr>`);
    out.push(`Relævariant: ${detail}`);
    const curveDetail = "MicroLogic P kan have alternative langtidskurver og yderligere beskyttelser. Hvis IDMTL er valgt, er neutralens langtidsoverstrømsbeskyttelse frakoblet. Kontrollér den konkrete variant og kurve.";
    rows.push(`<tr><td>Langtidskurve</td><td>Variantafhængig</td><td>${curveDetail}</td></tr>`);
    out.push(`Langtidskurve: ${curveDetail}`);
  }
  if (s.series === "ComPacT NSX" && /^MicroLogic 6\./.test(r.name)) {
    rows.push('<tr><td>G</td><td>Jordfejl</td><td>Ig/tg er ikke modelleret.</td></tr>');
    out.push("G: Ig/tg er ikke modelleret; kontrollér jordfejlsbeskyttelsen.");
  }
  rows.push(`<tr><td>INC</td><td>Manuel værdi</td><td>${fmtA(inc)}</td></tr>`);
  out.push("INC: " + fmtA(inc));
  $("rows").innerHTML = rows.join("");
  $("docs").innerHTML = s.docs
    .map(
      (d) =>
        `<a href="${d[1]}" target="_blank" rel="noreferrer">${d[0]}<span>Åbn</span></a>`,
    )
    .join("");
  $("output").textContent = out.join("\n");
  renderDipSwitchGuide({
    s,
    f,
    r,
    inA,
    ir,
    selectedTr,
    siMode,
    i2Dip,
    i3Dip,
    selectedTsd,
    earthFault,
  });
  renderBackup415V(s, f, c, inA);
  renderDocumentationStatus();
  usageStats.trackCalculation();
}
function reset(prevPole) {
  st.frame = 0;
  st.cls = 0;
  st.relay = "";
  st.rating = 0;
  resetDipSelections();
  const idx = F().poles.indexOf(prevPole);
  st.poles = idx >= 0 ? idx : 0;
  resetResidual();
}
function syncInputsForRating(inA) {
  if (st.inputRating === inA) return;
  st.inputRating = inA;
  st.desired = String(inA);
  st.inc = String(inA);
}
function bind() {
  $("nsPlugConfirm").onchange = (e) => { nsPlugConfirmation.confirmed = e.target.checked; render(); };
  $("nsxNeutralChoice").onchange = (e) => { nsxNeutralState.value = e.target.value; render(); };
  $("abbXT2Confirmed").onchange = (e) => { abbXT2Panel.confirmed = e.target.checked; render(); };
  $("abbXT2Neutral").onchange = (e) => { abbXT2Panel.neutral = e.target.value; render(); };
  $("brand").onchange = (e) => {
    const oldPole = P();
    st.brand = e.target.value;
    st.series = DATA.find((x) => x.brand === st.brand).series;
    reset(oldPole);
    render();
  };
  $("series").onchange = (e) => {
    const oldPole = P();
    st.series = e.target.value;
    reset(oldPole);
    render();
  };
  $("frame").onchange = (e) => {
    const oldPole = P();
    st.frame = +e.target.value;
    st.cls = 0;
    st.relay = "";
    st.rating = 0;
    resetDipSelections();
    resetResidual();
    const idx = F().poles.indexOf(oldPole);
    st.poles = idx >= 0 ? idx : 0;
    render();
  };
  $("cls").onchange = (e) => {
    const previousRelay = st.relay;
    st.cls = +e.target.value;
    const selectedRelay = R();
    if (st.relay !== previousRelay) {
      st.rating = 0;
      resetDipSelections();
      resetResidual();
    } else if (selectedRelay.residualCurrent?.sensitivityByType) resetResidual();
    render();
  };
  $("relay").onchange = (e) => {
    st.relay = e.target.value;
    st.rating = 0;
    resetDipSelections();
    resetResidual();
    render();
  };
  $("rating").onchange = (e) => {
    st.rating = +e.target.value;
    resetDipSelections();
    if (R().residualCurrent?.sensitivityByType) resetResidual();
    render();
  };
  $("poles").onchange = (e) => {
    st.poles = +e.target.value;
    if (R().residualCurrent?.sensitivityByType) resetResidual();
    render();
  };
  ["desired", "ikmin", "ikmax", "inc"].forEach((id) => {
    $(id).oninput = (e) => (st[id] = e.target.value);
    $(id).onchange = render;
  });
  $("method").onchange = (e) => {
    st.method = e.target.value;
    render();
  };
  const trChoice = document.getElementById("trChoice");
  if (trChoice)
    trChoice.onchange = (e) => {
      st.trChoice = e.target.value;
      render();
    };
  const tsdChoice = document.getElementById("tsdChoice");
  if (tsdChoice)
    tsdChoice.onchange = (e) => {
      st.tsdChoice = e.target.value;
      render();
    };
  const siModeChoice = document.getElementById("siModeChoice");
  if (siModeChoice)
    siModeChoice.onchange = (e) => {
      st.siMode = e.target.value;
      render();
    };
  const i2Choice = document.getElementById("i2Choice");
  if (i2Choice)
    i2Choice.onchange = (e) => {
      st.i2Choice = e.target.value;
      render();
    };
  const gChoice = document.getElementById("gChoice");
  if (gChoice)
    gChoice.onchange = (e) => {
      st.gChoice = e.target.value;
      render();
    };
  const tgChoice = document.getElementById("tgChoice");
  if (tgChoice)
    tgChoice.onchange = (e) => {
      st.tgChoice = e.target.value;
      render();
    };
  const i3Choice = document.getElementById("i3Choice");
  if (i3Choice)
    i3Choice.onchange = (e) => {
      st.i3Choice = e.target.value;
      render();
    };
  const bc = document.getElementById("backupComponent");
  if (bc)
    bc.onchange = (e) => {
      st.backupComponent = e.target.value;
      render();
    };
  const irBox = document.getElementById("irSettings");
  if (irBox)
    irBox.onclick = (e) => {
      const b = e.target.closest("button[data-ir-setting]");
      if (b) {
        st.irSetting = b.dataset.irSetting;
        st.irChoiceSignature = currentIrSelectionSignature();
        render();
      }
    };
  const rcdToggle = document.getElementById("rcdToggle");
  if (rcdToggle)
    rcdToggle.onclick = () => {
      if (rcdToggle.disabled) return;
      st.rcdEnabled = !st.rcdEnabled;
      if (!st.rcdEnabled) {
        st.rcdDevice = 0;
        st.rcdSensitivity = 0;
        st.rcdType = 0;
        st.rcdDelay = 0;
      }
      render();
    };
  const rcdFields = {
    rcdDevice: "rcdDevice",
    rcdSensitivity: "rcdSensitivity",
    rcdType: "rcdType",
    rcdDelay: "rcdDelay",
  };
  Object.keys(rcdFields).forEach((id) => {
    const el = document.getElementById(id);
    if (el)
      el.onchange = (e) => {
        st[rcdFields[id]] = +e.target.value;
        if (id === "rcdType" && R().residualCurrent?.sensitivityByType) {
          st.rcdSensitivity = 0;
          st.rcdDelay = 0;
        }
        if (id === "rcdDevice") {
          st.rcdSensitivity = 0;
          st.rcdType = 0;
          st.rcdDelay = 0;
        }
        render();
      };
  });
  $("copy").onclick = async () => {
    if (!renderDocumentationStatus()) return;
    await navigator.clipboard.writeText($("output").textContent);
    usageStats.trackDocumentation();
    $("copy").textContent = "Kopieret";
    setTimeout(() => ($("copy").textContent = "Kopiér"), 1200);
  };
}
usageStats.trackVisit();
bind();
render();
