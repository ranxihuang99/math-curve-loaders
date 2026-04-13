const SVG_NS = "http://www.w3.org/2000/svg";
const MAX_COMBO_ITEMS = 5;
const gallery = document.querySelector("#gallery");
const comboEyebrow = document.querySelector("#combo-eyebrow");
const comboTitle = document.querySelector("#combo-title");
const comboDesc = document.querySelector("#combo-desc");
const comboEmpty = document.querySelector("#combo-empty");
const comboList = document.querySelector("#combo-list");
const comboPreview = document.querySelector("#combo-preview");
const comboClear = document.querySelector("#combo-clear");
const viewerModal = document.querySelector("#viewer-modal");
const viewerBackdrop = document.querySelector("#viewer-backdrop");
const viewer = document.querySelector("#viewer");
const viewerGroup = document.querySelector("#viewer-group");
const viewerPath = document.querySelector("#viewer-path");
const viewerTitle = document.querySelector("#viewer-title");
const viewerTag = document.querySelector("#viewer-tag");
const viewerDesc = document.querySelector("#viewer-desc");
const viewerControls = document.querySelector("#viewer-controls");
const viewerFormula = document.querySelector("#viewer-formula");
const viewerCode = document.querySelector("#viewer-code code");
const viewerCopy = document.querySelector("#viewer-copy");
const viewerPlayPause = document.querySelector("#viewer-play-pause");
const viewerClose = document.querySelector("#viewer-close");
const viewerReset = document.querySelector("#viewer-reset");
const heroEyebrow = document.querySelector("#hero-eyebrow");
const heroTitle = document.querySelector("#hero-title");
const viewerControlsLabel = document.querySelector("#viewer-controls-label");
const viewerFormulaLabel = document.querySelector("#viewer-formula-label");
const viewerCodeLabel = document.querySelector("#viewer-code-label");
const viewerSequenceBlock = document.querySelector("#viewer-sequence-block");
const viewerSequenceLabel = document.querySelector("#viewer-sequence-label");
const viewerSequenceNote = document.querySelector("#viewer-sequence-note");
const viewerSequenceHelp = document.querySelector("#viewer-sequence-help");
const viewerSequenceList = document.querySelector("#viewer-sequence-list");
let openAnimationFrame = 0;
const UI_TEXT = {
  heroEyebrow: "数学曲线运动",
  heroTitle: "基于数学曲线的加载动画集",
  comboEyebrow: "组合动画",
  comboTitle: "勾选并排序，生成连续动画序列",
  comboDesc: "从下方动画中最多选择 5 个，拖动排序后即可连续预览。",
  comboEmpty: "还没有加入动画。先从下方卡片里勾选几个，最多 5 个。",
  comboPreview: "预览组合",
  comboClear: "清空",
  comboAdd: "加入组合",
  comboAdded: "已加入",
  comboRemove: "移除",
  comboLimit: `最多 ${MAX_COMBO_ITEMS} 个`,
  comboOrder: "顺序",
  comboViewerTitle: "组合动画预览",
  comboViewerTag: "连续动画序列",
  comboSequence: "组合顺序",
  comboPlaying: "当前播放",
  comboEditing: "当前编辑",
  comboTransition: "当前过渡",
  comboDragHint: "拖动下方条目可调整组合顺序。",
  comboPlay: "播放",
  comboPause: "暂停",
  comboPaused: "已暂停",
  comboPausedPreview: "暂停预览",
  galleryLabel: "数学曲线动画画廊",
  controls: "配置项",
  formula: "公式",
  code: "代码",
  reset: "重置",
  copy: "复制",
  copied: "已复制",
  copyFailed: "复制失败",
  close: "关闭",
  ariaOpen: "查看放大预览与代码：",
};

const CONTROL_DEFS = [
  { key: "particleCount", label: "粒子数", min: 1, max: 140, step: 1 },
  { key: "trailSpan", label: "尾迹长度", min: 0.02, max: 0.68, step: 0.01 },
  { key: "durationMs", label: "循环时长", min: 2400, max: 12000, step: 100 },
  { key: "animationRate", label: "动画速率", min: 0.2, max: 2, step: 0.05 },
  { key: "pulseDurationMs", label: "呼吸时长", min: 1800, max: 10000, step: 100 },
  { key: "rotationDurationMs", label: "旋转时长", min: 6000, max: 60000, step: 500 },
  { key: "strokeWidth", label: "轨迹粗细", min: 0.1, max: 3.6, step: 0.1 },
];

function getPolygonRadius(angle, sides, circumRadius) {
  const sector = (Math.PI * 2) / sides;
  const normalized = ((angle % sector) + sector) % sector;
  const localAngle = normalized - sector / 2;
  return (circumRadius * Math.cos(Math.PI / sides)) / Math.cos(localAngle);
}

function project3DPoint(x, y, z, options = {}) {
  const {
    yaw = 0,
    pitch = 0,
    roll = 0,
    scaleX = 10,
    scaleY = 10,
    perspective = 0.14,
  } = options;

  let px = x;
  let py = y;
  let pz = z;

  const xYaw = px * Math.cos(yaw) + pz * Math.sin(yaw);
  const zYaw = -px * Math.sin(yaw) + pz * Math.cos(yaw);
  px = xYaw;
  pz = zYaw;

  const yPitch = py * Math.cos(pitch) - pz * Math.sin(pitch);
  const zPitch = py * Math.sin(pitch) + pz * Math.cos(pitch);
  py = yPitch;
  pz = zPitch;

  const xRoll = px * Math.cos(roll) - py * Math.sin(roll);
  const yRoll = px * Math.sin(roll) + py * Math.cos(roll);
  px = xRoll;
  py = yRoll;

  const depthScale = Math.max(0.72, 1 + pz * perspective);

  return {
    x: 50 + px * scaleX * depthScale,
    y: 50 + py * scaleY * depthScale,
  };
}

const curves = [
  {
    name: "Original Thinking",
    tag: "Custom Rose Trail",
    descriptionEn: "The base circle is carved by a sevenfold cosine term, so the trail blooms into a rotating seven-petal ring.",
    descriptionZh: "基础圆周叠加了 7 倍频余弦项，所以轨迹会长成一个旋转中的七瓣花环。",
    formula: [
      "x(t) = 50 + (7 cos t - 3s cos 7t) * 3.9",
      "y(t) = 50 + (7 sin t - 3s sin 7t) * 3.9",
      "s = detailScale(time)",
    ].join("\n"),
    rotate: true,
    particleCount: 64,
    trailSpan: 0.38,
    durationMs: 4600,
    rotationDurationMs: 28000,
    pulseDurationMs: 4200,
    strokeWidth: 5.5,
    point(progress, detailScale) {
      const t = progress * Math.PI * 2;
      const x = 7 * Math.cos(t) - 3 * detailScale * Math.cos(7 * t);
      const y = 7 * Math.sin(t) - 3 * detailScale * Math.sin(7 * t);
      return {
        x: 50 + x * 3.9,
        y: 50 + y * 3.9,
      };
    },
  },
  {
    name: "Thinking Five",
    tag: "Custom Rose Trail",
    descriptionEn: "Replacing the sevenfold term with a fivefold term reduces the inner loops, giving the curve a cleaner five-petal rhythm.",
    descriptionZh: "把 7 倍频项换成 5 倍频后，内部环绕圈减少，整条轨迹会呈现更简洁的五瓣节奏。",
    formula: [
      "x(t) = 50 + (7 cos t - 3s cos 5t) * 3.9",
      "y(t) = 50 + (7 sin t - 3s sin 5t) * 3.9",
      "s = detailScale(time)",
    ].join("\n"),
    rotate: true,
    particleCount: 62,
    trailSpan: 0.38,
    durationMs: 4600,
    rotationDurationMs: 28000,
    pulseDurationMs: 4200,
    strokeWidth: 5.5,
    point(progress, detailScale) {
      const t = progress * Math.PI * 2;
      const x = 7 * Math.cos(t) - 3 * detailScale * Math.cos(5 * t);
      const y = 7 * Math.sin(t) - 3 * detailScale * Math.sin(5 * t);
      return {
        x: 50 + x * 3.9,
        y: 50 + y * 3.9,
      };
    },
  },
  {
    name: "Thinking Nine",
    tag: "Custom Rose Trail",
    descriptionEn: "A ninefold term packs more inner turns into the same orbit, so the floral ring feels denser and more finely braided.",
    descriptionZh: "9 倍频项会把更多小回环压进同一圈轨道里，所以花环会更密、更细。",
    formula: [
      "x(t) = 50 + (7 cos t - 3s cos 9t) * 3.9",
      "y(t) = 50 + (7 sin t - 3s sin 9t) * 3.9",
      "s = detailScale(time)",
    ].join("\n"),
    rotate: true,
    particleCount: 68,
    trailSpan: 0.39,
    durationMs: 4700,
    rotationDurationMs: 30000,
    pulseDurationMs: 4200,
    strokeWidth: 5.5,
    point(progress, detailScale) {
      const t = progress * Math.PI * 2;
      const x = 7 * Math.cos(t) - 3 * detailScale * Math.cos(9 * t);
      const y = 7 * Math.sin(t) - 3 * detailScale * Math.sin(9 * t);
      return {
        x: 50 + x * 3.9,
        y: 50 + y * 3.9,
      };
    },
  },
  {
    name: "Rose Orbit",
    tag: "r = cos(kθ)",
    descriptionEn: "The radius expands and contracts with cos(7t), so the orbit breathes into repeated petals while staying anchored to a circle.",
    descriptionZh: "半径随 cos(7t) 起伏，所以整条轨迹会在圆周上反复鼓起花瓣，同时保持绕圈感。",
    formula: [
      "r(t) = 7 - 2.7s cos(7t)",
      "x(t) = 50 + cos t · r(t) · 3.9",
      "y(t) = 50 + sin t · r(t) · 3.9",
    ].join("\n"),
    rotate: true,
    particleCount: 72,
    trailSpan: 0.42,
    durationMs: 5200,
    rotationDurationMs: 28000,
    pulseDurationMs: 4600,
    strokeWidth: 5.2,
    point(progress, detailScale) {
      const t = progress * Math.PI * 2;
      const r = 7 - 2.7 * detailScale * Math.cos(7 * t);
      return {
        x: 50 + Math.cos(t) * r * 3.9,
        y: 50 + Math.sin(t) * r * 3.9,
      };
    },
  },
  {
    name: "Rose Curve",
    tag: "r = a cos(kθ)",
    descriptionEn: "Using r = a cos(5t) creates five evenly spaced lobes, and the breathing multiplier gently swells each petal in and out.",
    descriptionZh: "使用 r = a cos(5t) 会得到五个均匀分布的花瓣，再叠加呼吸倍率后，每片花瓣都会轻微胀缩。",
    formula: [
      "r(t) = a(0.72 + 0.28s) cos(5t)",
      "a = 9.2 + 0.6s",
      "x(t) = 50 + cos t · r(t) · 3.25",
      "y(t) = 50 + sin t · r(t) · 3.25",
    ].join("\n"),
    rotate: true,
    particleCount: 78,
    trailSpan: 0.32,
    durationMs: 5400,
    rotationDurationMs: 28000,
    pulseDurationMs: 4600,
    strokeWidth: 4.5,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const a = 9.2 + detailScale * 0.6;
      const r = a * (0.72 + detailScale * 0.28) * Math.cos(5 * t);
      return {
        x: 50 + Math.cos(t) * r * 3.25,
        y: 50 + Math.sin(t) * r * 3.25,
      };
    },
  },
  {
    name: "Rose Two",
    tag: "r = a cos(2θ)",
    descriptionEn: "With k = 2, the cosine radius forms broad opposing petals, and the breathing factor makes the center pulse like the original.",
    descriptionZh: "当 k = 2 时，余弦半径会生成一组宽阔的对称花瓣，呼吸倍率则让中心像原版一样鼓动。",
    formula: [
      "r(t) = a(0.72 + 0.28s) cos(2t)",
      "a = 9.2 + 0.6s",
      "x(t) = 50 + cos t · r(t) · 3.25",
      "y(t) = 50 + sin t · r(t) · 3.25",
    ].join("\n"),
    rotate: true,
    particleCount: 74,
    trailSpan: 0.3,
    durationMs: 5200,
    rotationDurationMs: 28000,
    pulseDurationMs: 4300,
    strokeWidth: 4.6,
    point(progress, detailScale) {
      const t = progress * Math.PI * 2;
      const a = 9.2 + detailScale * 0.6;
      const r = a * (0.72 + detailScale * 0.28) * Math.cos(2 * t);
      return {
        x: 50 + Math.cos(t) * r * 3.25,
        y: 50 + Math.sin(t) * r * 3.25,
      };
    },
  },
  {
    name: "Rose Three",
    tag: "r = a cos(3θ)",
    descriptionEn: "With k = 3, the curve resolves into three rotating petals, and the inner breathing keeps the motion from feeling mathematically rigid.",
    descriptionZh: "当 k = 3 时，曲线会落成三瓣旋转结构，而内层呼吸感会让它不只是静态的数学图形。",
    formula: [
      "r(t) = a(0.72 + 0.28s) cos(3t)",
      "a = 9.2 + 0.6s",
      "x(t) = 50 + cos t · r(t) · 3.25",
      "y(t) = 50 + sin t · r(t) · 3.25",
    ].join("\n"),
    rotate: true,
    particleCount: 76,
    trailSpan: 0.31,
    durationMs: 5300,
    rotationDurationMs: 28000,
    pulseDurationMs: 4400,
    strokeWidth: 4.6,
    point(progress, detailScale) {
      const t = progress * Math.PI * 2;
      const a = 9.2 + detailScale * 0.6;
      const r = a * (0.72 + detailScale * 0.28) * Math.cos(3 * t);
      return {
        x: 50 + Math.cos(t) * r * 3.25,
        y: 50 + Math.sin(t) * r * 3.25,
      };
    },
  },
  {
    name: "Rose Four",
    tag: "r = a cos(4θ)",
    descriptionEn: "With k = 4, the petals settle into a balanced cross-like rose, and the breathing core adds the same soft pulse as the original loader.",
    descriptionZh: "当 k = 4 时，花瓣会落成更均衡的十字型玫瑰，而内圆呼吸让它保留原版那种轻微脉动。",
    formula: [
      "r(t) = a(0.72 + 0.28s) cos(4t)",
      "a = 9.2 + 0.6s",
      "x(t) = 50 + cos t · r(t) · 3.25",
      "y(t) = 50 + sin t · r(t) · 3.25",
    ].join("\n"),
    rotate: true,
    particleCount: 78,
    trailSpan: 0.32,
    durationMs: 5400,
    rotationDurationMs: 28000,
    pulseDurationMs: 4500,
    strokeWidth: 4.6,
    point(progress, detailScale) {
      const t = progress * Math.PI * 2;
      const a = 9.2 + detailScale * 0.6;
      const r = a * (0.72 + detailScale * 0.28) * Math.cos(4 * t);
      return {
        x: 50 + Math.cos(t) * r * 3.25,
        y: 50 + Math.sin(t) * r * 3.25,
      };
    },
  },
  {
    name: "Lissajous Drift",
    tag: "x = sin(at), y = sin(bt)",
    descriptionEn: "Different sine frequencies on x and y make the path cross itself repeatedly, producing the woven feel of an oscilloscope trace.",
    descriptionZh: "x 和 y 使用不同频率的正弦后，路径会不断交叉回绕，所以会呈现示波器一样的编织感。",
    formula: [
      "A = 24 + 6s",
      "x(t) = 50 + sin(3t + π/2) · A",
      "y(t) = 50 + sin(4t) · 0.92A",
    ].join("\n"),
    rotate: false,
    particleCount: 68,
    trailSpan: 0.34,
    durationMs: 6000,
    rotationDurationMs: 36000,
    pulseDurationMs: 5400,
    strokeWidth: 4.7,
    point(progress, detailScale) {
      const t = progress * Math.PI * 2;
      const amp = 24 + detailScale * 6;
      return {
        x: 50 + Math.sin(3 * t + Math.PI / 2) * amp,
        y: 50 + Math.sin(4 * t) * (amp * 0.92),
      };
    },
  },
  {
    name: "Lemniscate Bloom",
    tag: "Bernoulli Lemniscate",
    descriptionEn: "The 1 + sin²t denominator pinches the center while preserving two lobes, so the curve naturally reads as a breathing infinity sign.",
    descriptionZh: "分母里的 1 + sin²t 会把中间收紧、两侧保留双环，因此它天然像一个会呼吸的无限符号。",
    formula: [
      "a = 20 + 7s",
      "x(t) = 50 + a cos t / (1 + sin² t)",
      "y(t) = 50 + a sin t cos t / (1 + sin² t)",
    ].join("\n"),
    rotate: false,
    particleCount: 70,
    trailSpan: 0.4,
    durationMs: 5600,
    rotationDurationMs: 34000,
    pulseDurationMs: 5000,
    strokeWidth: 4.8,
    point(progress, detailScale) {
      const t = progress * Math.PI * 2;
      const scale = 20 + detailScale * 7;
      const denom = 1 + Math.sin(t) ** 2;
      return {
        x: 50 + (scale * Math.cos(t)) / denom,
        y: 50 + (scale * Math.sin(t) * Math.cos(t)) / denom,
      };
    },
  },
  {
    name: "Epicycloid Crown",
    tag: "Outer Cycloid",
    descriptionEn: "Rolling the circle on the outside creates sharp cusps, so the loader reads like a rotating crown or petaled gear.",
    descriptionZh: "让小圆沿外侧滚动后会生成一圈清晰尖点，所以这条轨迹会像一顶旋转花冠或花瓣齿轮。",
    formula: [
      "u(t) = ((R+r) cos t - r cos((R+r)t/r), (R+r) sin t - r sin((R+r)t/r))",
      "(x, y) = 50 + u(t) · (4.9 + 0.35s)",
      "R = 4, r = 1",
    ].join("\n"),
    rotate: true,
    particleCount: 84,
    trailSpan: 0.34,
    durationMs: 5000,
    rotationDurationMs: 30000,
    pulseDurationMs: 4300,
    strokeWidth: 4.4,
    point(progress, detailScale) {
      const t = progress * Math.PI * 2;
      const R = 4;
      const r = 1;
      const x = (R + r) * Math.cos(t) - r * Math.cos(((R + r) / r) * t);
      const y = (R + r) * Math.sin(t) - r * Math.sin(((R + r) / r) * t);
      const scale = 4.9 + detailScale * 0.35;
      return {
        x: 50 + x * scale,
        y: 50 + y * scale,
      };
    },
  },
  {
    name: "Epitrochoid Bloom",
    tag: "Outer Spirograph",
    descriptionEn: "Offsetting the tracing point on an outward-rolling circle opens the loops into airy petals that feel more floral than mechanical.",
    descriptionZh: "把描点放到外滚圆的偏移位置后，回环会被拉成更通透的花瓣，看起来比机械轨迹更像一朵花。",
    formula: [
      "x(t) = 50 + ((R+r) cos t - d cos((R+r)t/r)) · 4.2",
      "y(t) = 50 + ((R+r) sin t - d sin((R+r)t/r)) · 4.2",
      "R = 4.8, r = 1.6, d = 2.4 + 0.8s",
    ].join("\n"),
    rotate: false,
    particleCount: 86,
    trailSpan: 0.4,
    durationMs: 7400,
    rotationDurationMs: 42000,
    pulseDurationMs: 6200,
    strokeWidth: 4.5,
    point(progress, detailScale) {
      const t = progress * Math.PI * 2;
      const R = 4.8;
      const r = 1.6;
      const d = 2.4 + detailScale * 0.8;
      const x = (R + r) * Math.cos(t) - d * Math.cos(((R + r) / r) * t);
      const y = (R + r) * Math.sin(t) - d * Math.sin(((R + r) / r) * t);
      return {
        x: 50 + x * 4.2,
        y: 50 + y * 4.2,
      };
    },
  },
  {
    name: "Astroid Echo",
    tag: "x = a cos³ t, y = a sin³ t",
    descriptionEn: "Cubing the sine and cosine rounds the sides but sharpens the corners, giving the motion a crisp four-point star pulse.",
    descriptionZh: "把正弦和余弦做三次方后，边会被压圆、四角会被拉尖，所以动画会像一颗干净利落的四角星在脉动。",
    formula: [
      "a = 26 + 3s",
      "x(t) = 50 + a cos³ t",
      "y(t) = 50 + a sin³ t",
    ].join("\n"),
    rotate: true,
    particleCount: 72,
    trailSpan: 0.28,
    durationMs: 5200,
    rotationDurationMs: 28000,
    pulseDurationMs: 4200,
    strokeWidth: 4.8,
    point(progress, detailScale) {
      const t = progress * Math.PI * 2;
      const a = 26 + detailScale * 3;
      return {
        x: 50 + a * Math.cos(t) ** 3,
        y: 50 + a * Math.sin(t) ** 3,
      };
    },
  },
  {
    name: "Superformula Bloom",
    tag: "Superformula",
    descriptionEn: "The superformula can slide between petals, spikes, and polygons with tiny exponent changes, so the loader feels like a living mathematical emblem.",
    descriptionZh: "超公式只靠细小的指数变化，就能在花瓣、尖刺和多边形之间游走，所以这条轨迹会像一枚活着的数学徽章。",
    formula: [
      "q(t) = (|cos(mt/4)|^n2 + |sin(mt/4)|^n3)^(-1/n1)",
      "m = 7, n1 = 0.42 + 0.18s",
      "n2 = n3 = 1.3 + 0.5s",
      "x(t) = 50 + cos t · q(t) · (16.8 + 3.2s)",
      "y(t) = 50 + sin t · q(t) · (16.8 + 3.2s)",
    ].join("\n"),
    rotate: true,
    particleCount: 90,
    trailSpan: 0.3,
    durationMs: 6800,
    rotationDurationMs: 34000,
    pulseDurationMs: 5600,
    strokeWidth: 4.2,
    point(progress, detailScale) {
      const t = progress * Math.PI * 2;
      const m = 7;
      const n1 = 0.42 + detailScale * 0.18;
      const n2 = 1.3 + detailScale * 0.5;
      const n3 = 1.3 + detailScale * 0.5;
      const term1 = Math.abs(Math.cos((m * t) / 4)) ** n2;
      const term2 = Math.abs(Math.sin((m * t) / 4)) ** n3;
      const radius = Math.max(term1 + term2, 1e-6) ** (-1 / n1);
      const scale = 16.8 + detailScale * 3.2;
      return {
        x: 50 + Math.cos(t) * radius * scale,
        y: 50 + Math.sin(t) * radius * scale,
      };
    },
  },
  {
    name: "Hexagon Pulse",
    tag: "Regular Hexagon",
    descriptionEn: "A true six-sided radial support function keeps each edge flat and each corner crisp, so the motion feels more like a geometric badge than a flower.",
    descriptionZh: "这次直接用正六边形的径向支撑函数来构形，所以边会保持平直、角会保持清脆，整体更像几何徽章而不是花形曲线。",
    formula: [
      "ρ(θ) = R cos(π/6) / cos(mod(θ, π/3) - π/6)",
      "θ(t) = t + π/6",
      "R = 12.4 + 1.5s",
      "(x, y) = 50 + ρ(θ)(cos θ, sin θ) · 1.95",
    ].join("\n"),
    rotate: true,
    particleCount: 68,
    trailSpan: 0.24,
    durationMs: 4700,
    rotationDurationMs: 24000,
    pulseDurationMs: 4000,
    strokeWidth: 4.9,
    point(progress, detailScale) {
      const theta = progress * Math.PI * 2 + Math.PI / 6;
      const radius = getPolygonRadius(theta, 6, 12.4 + detailScale * 1.5);
      return {
        x: 50 + Math.cos(theta) * radius * 1.95,
        y: 50 + Math.sin(theta) * radius * 1.95,
      };
    },
  },
  {
    name: "Gear Bloom",
    tag: "12-Tooth Gear",
    descriptionEn: "A base circle plus sharply sharpened cosine teeth turns the ring into a compact gear, landing much closer to mechanical drafting than floral ornament.",
    descriptionZh: "基础圆环叠加被大幅锐化的余弦齿槽后，整条轨迹会更像一枚紧凑齿轮，明显更接近机械制图而不是花纹装饰。",
    formula: [
      "r(t) = 10.4 + (4.2 + 1.1s)|cos(6t)|^(4.8 + 1.4s)",
      "x(t) = 50 + cos t · r(t) · 2.08",
      "y(t) = 50 + sin t · r(t) · 2.08",
    ].join("\n"),
    rotate: true,
    particleCount: 84,
    trailSpan: 0.26,
    durationMs: 5600,
    rotationDurationMs: 20000,
    pulseDurationMs: 4500,
    strokeWidth: 4.6,
    point(progress, detailScale) {
      const t = progress * Math.PI * 2;
      const toothDepth = 4.2 + detailScale * 1.1;
      const sharpness = 4.8 + detailScale * 1.4;
      const radius = 10.4 + toothDepth * Math.abs(Math.cos(6 * t)) ** sharpness;
      return {
        x: 50 + Math.cos(t) * radius * 2.08,
        y: 50 + Math.sin(t) * radius * 2.08,
      };
    },
  },
  {
    name: "Precessing Orbit",
    tag: "Apsidal Precession",
    descriptionEn: "Letting the radial cycle lag behind the angular cycle makes the periapsis rotate turn after turn, producing the classic rosette-like precession trace.",
    descriptionZh: "让半径变化的节奏略慢于角速度后，近日点就会一圈圈偏转，于是轨道会展开成天体力学里非常典型的玫瑰形进动轨迹。",
    formula: [
      "φ(t) = t,   r(t) = p / (1 + e cos(4t/5))",
      "t spans five orbital turns",
      "p = 8.6 + 1.1s, e = 0.54",
      "(x, y) = 50 + r(t)(cos φ, sin φ) · 2.12",
    ].join("\n"),
    rotate: false,
    particleCount: 94,
    trailSpan: 0.18,
    durationMs: 8600,
    rotationDurationMs: 44000,
    pulseDurationMs: 6200,
    strokeWidth: 4.1,
    point(progress, detailScale) {
      const t = progress * Math.PI * 2 * 5;
      const semiLatusRectum = 8.6 + detailScale * 1.1;
      const eccentricity = 0.54;
      const radius =
        semiLatusRectum / (1 + eccentricity * Math.cos((4 * t) / 5));
      return {
        x: 50 + Math.cos(t) * radius * 2.12,
        y: 50 + Math.sin(t) * radius * 2.12,
      };
    },
  },
  {
    name: "Spherical Helix",
    tag: "Sphere Spiral",
    descriptionEn: "A fast longitude sweep wrapped over a slow polar sweep traces a spiral on the surface of a sphere, then projects it back into a front-view globe.",
    descriptionZh: "让经度快速旋转、纬度缓慢从北极走到南极，就能在球面上缠出一条螺旋线；再投影回正视图后，就会得到你图里那种绕球面的轨迹。",
    formula: [
      "ρ = 4",
      "θ(t) = t · 180°",
      "φ(t) = t · 360° · 20",
      "x(t) = 50 + R sinθ cosφ",
      "y(t) = 50 + R cosθ",
    ].join("\n"),
    rotate: false,
    particleCount: 92,
    trailSpan: 0.22,
    durationMs: 8200,
    rotationDurationMs: 42000,
    pulseDurationMs: 6200,
    strokeWidth: 4.2,
    point(progress, detailScale) {
      const theta = progress * Math.PI;
      const phi = progress * Math.PI * 40;
      const radius = 31 + detailScale * 2.8;
      return {
        x: 50 + Math.sin(theta) * Math.cos(phi) * radius,
        y: 50 + Math.cos(theta) * radius,
      };
    },
  },
  {
    name: "Braided Orbit",
    tag: "Torus Knot (2,3)",
    descriptionEn: "A torus-knot style radius twists around a double-angle orbit, so the trail looks like two strands of thought braiding around the same idea.",
    descriptionZh: "把环面结式的半径起伏缠到双倍角轨道上后，尾迹会像两股思路绕着同一个问题来回编织。",
    formula: [
      "r(t) = 13 + (4.6 + 1.1s) cos(3t)",
      "x(t) = 50 + cos(2t) · r(t) · 1.58",
      "y(t) = 50 + sin(2t) · r(t) · 1.58",
    ].join("\n"),
    rotate: true,
    particleCount: 88,
    trailSpan: 0.26,
    durationMs: 6200,
    rotationDurationMs: 30000,
    pulseDurationMs: 5000,
    strokeWidth: 4.4,
    point(progress, detailScale) {
      const t = progress * Math.PI * 2;
      const radius = 13 + (4.6 + detailScale * 1.1) * Math.cos(3 * t);
      return {
        x: 50 + Math.cos(2 * t) * radius * 1.58,
        y: 50 + Math.sin(2 * t) * radius * 1.58,
      };
    },
  },
  {
    name: "Wave Interference",
    tag: "Standing Waves",
    descriptionEn: "Several horizontal standing waves share the same envelope, so the ribbon keeps reorganizing itself like layered signals competing for clarity.",
    descriptionZh: "几组横向驻波共用同一包络后，整条带状轨迹会不断重组，像多路信号彼此干涉、逐步争取清晰。",
    formula: [
      "x(t) = 50 + 36 sin t",
      "y(t) = 50 + E(t)[9.3 sin(3t) + 6.6 sin(5t+φ) + 3.9 sin(7t-φ)]",
      "E(t) = 0.58 + 0.42 cos²(t/2),   φ = 0.45 + 0.3s",
    ].join("\n"),
    rotate: false,
    particleCount: 92,
    trailSpan: 0.18,
    durationMs: 7600,
    rotationDurationMs: 36000,
    pulseDurationMs: 5600,
    strokeWidth: 4.1,
    point(progress, detailScale) {
      const t = progress * Math.PI * 2;
      const phase = 0.45 + detailScale * 0.3;
      const envelope = 0.58 + 0.42 * Math.cos(t / 2) ** 2;
      const wave =
        9.3 * Math.sin(3 * t) +
        6.6 * Math.sin(5 * t + phase) +
        3.9 * Math.sin(7 * t - phase);
      return {
        x: 50 + Math.sin(t) * 36,
        y: 50 + envelope * wave * 1.55,
      };
    },
  },
  {
    name: "Three-Petal Spiral",
    tag: "R = 3, r = 1, d = 3",
    descriptionEn: "This rolling-circle setup resolves into three large looping petals, all breathing together like a compact spiral flower.",
    descriptionZh: "这组滚动圆参数会展开成 3 个大回环，而且整组圆环会像原版一样统一呼吸，像一朵紧凑的三瓣螺旋花。",
    formula: [
      "u(t) = ((R-r) cos t + d cos((R-r)t/r), (R-r) sin t - d sin((R-r)t/r))",
      "m(t) = 4.4 + 0.9s",
      "(x, y) = 50 + u(t) · m(t)",
      "R = 3, r = 1, d = 3",
    ].join("\n"),
    rotate: true,
    particleCount: 82,
    trailSpan: 0.34,
    durationMs: 4600,
    rotationDurationMs: 28000,
    pulseDurationMs: 4200,
    strokeWidth: 4.4,
    point(progress, detailScale) {
      const t = progress * Math.PI * 2;
      const R = 3;
      const r = 1;
      const d = 3 + detailScale * 0.25;
      const baseX = (R - r) * Math.cos(t) + d * Math.cos(((R - r) / r) * t);
      const baseY = (R - r) * Math.sin(t) - d * Math.sin(((R - r) / r) * t);
      const scale = 4.4 + detailScale * 0.9;
      return {
        x: 50 + baseX * scale,
        y: 50 + baseY * scale,
      };
    },
  },
  {
    name: "Four-Petal Spiral",
    tag: "R = 4, r = 1, d = 3",
    descriptionEn: "With R = 4, the rolling-circle path settles into four looping petals, rotating and breathing as one ring.",
    descriptionZh: "当 R = 4 时，滚动圆路径会稳定成 4 个回环花瓣，并且整组会一起旋转、一起呼吸。",
    formula: [
      "u(t) = ((R-r) cos t + d cos((R-r)t/r), (R-r) sin t - d sin((R-r)t/r))",
      "m(t) = 2.2 + 0.45s",
      "(x, y) = 50 + u(t) · m(t)",
      "R = 4, r = 1, d = 3",
    ].join("\n"),
    rotate: true,
    particleCount: 84,
    trailSpan: 0.34,
    durationMs: 4600,
    rotationDurationMs: 28000,
    pulseDurationMs: 4200,
    strokeWidth: 4.4,
    point(progress, detailScale) {
      const t = progress * Math.PI * 2;
      const R = 4;
      const r = 1;
      const d = 3 + detailScale * 0.25;
      const baseX = (R - r) * Math.cos(t) + d * Math.cos(((R - r) / r) * t);
      const baseY = (R - r) * Math.sin(t) - d * Math.sin(((R - r) / r) * t);
      const scale = 2.2 + detailScale * 0.45;
      return {
        x: 50 + baseX * scale,
        y: 50 + baseY * scale,
      };
    },
  },
  {
    name: "Five-Petal Spiral",
    tag: "R = 5, r = 1, d = 3",
    descriptionEn: "With R = 5, the loop count increases to five petals, giving the spiral flower a denser and more ornate rhythm.",
    descriptionZh: "当 R = 5 时，回环数量会变成 5 个花瓣，整朵螺旋花会显得更密、更华丽。",
    formula: [
      "u(t) = ((R-r) cos t + d cos((R-r)t/r), (R-r) sin t - d sin((R-r)t/r))",
      "m(t) = 2.2 + 0.45s",
      "(x, y) = 50 + u(t) · m(t)",
      "R = 5, r = 1, d = 3",
    ].join("\n"),
    rotate: true,
    particleCount: 85,
    trailSpan: 0.34,
    durationMs: 4600,
    rotationDurationMs: 28000,
    pulseDurationMs: 4200,
    strokeWidth: 4.4,
    point(progress, detailScale) {
      const t = progress * Math.PI * 2;
      const R = 5;
      const r = 1;
      const d = 3 + detailScale * 0.25;
      const baseX = (R - r) * Math.cos(t) + d * Math.cos(((R - r) / r) * t);
      const baseY = (R - r) * Math.sin(t) - d * Math.sin(((R - r) / r) * t);
      const scale = 2.2 + detailScale * 0.45;
      return {
        x: 50 + baseX * scale,
        y: 50 + baseY * scale,
      };
    },
  },
  {
    name: "Six-Petal Spiral",
    tag: "R = 6, r = 1, d = 3",
    descriptionEn: "The rolling-circle path splits into six petals, and the whole ring breathes in one unified pulse like the original loader.",
    descriptionZh: "滚动圆路径会展开成六个花瓣，而且整组圆环会像原版一样以统一节奏一起呼吸缩放。",
    formula: [
      "u(t) = ((R-r) cos t + d cos((R-r)t/r), (R-r) sin t - d sin((R-r)t/r))",
      "m(t) = 3.3 + 0.675s",
      "(x, y) = 50 + u(t) · m(t)",
      "R = 6, r = 1, d = 3",
    ].join("\n"),
    rotate: true,
    particleCount: 86,
    trailSpan: 0.34,
    durationMs: 4600,
    rotationDurationMs: 28000,
    pulseDurationMs: 4200,
    strokeWidth: 4.4,
    point(progress, detailScale) {
      const t = progress * Math.PI * 2;
      const R = 6;
      const r = 1;
      const d = 3 + detailScale * 0.25;
      const baseX = (R - r) * Math.cos(t) + d * Math.cos(((R - r) / r) * t);
      const baseY = (R - r) * Math.sin(t) - d * Math.sin(((R - r) / r) * t);
      const scale = 3.3 + detailScale * 0.675;
      return {
        x: 50 + baseX * scale,
        y: 50 + baseY * scale,
      };
    },
  },
  {
    name: "Butterfly Phase",
    tag: "Butterfly Curve",
    descriptionEn: "Exponential and high-frequency cosine terms stretch the wings unevenly, giving the path its unmistakably fluttering butterfly shape.",
    descriptionZh: "指数项和高频余弦会把两侧翅膀不均匀地拉开，所以整条轨迹会像蝴蝶一样拍动。",
    formula: [
      "u = 12t",
      "B(u) = e^{cos u} - 2 cos 4u - sin^5(u/12)",
      "x(t) = 50 + sin u · B(u) · (15.2 + 1.5s)",
      "y(t) = 50 + cos u · B(u) · (10.8 + 1.0s)",
    ].join("\n"),
    rotate: false,
    particleCount: 88,
    trailSpan: 0.32,
    durationMs: 13500,
    rotationDurationMs: 50000,
    pulseDurationMs: 9800,
    strokeWidth: 4.4,
    point(progress, detailScale) {
      const t = progress * Math.PI * 12;
      const s =
        Math.exp(Math.cos(t)) -
        2 * Math.cos(4 * t) -
        Math.sin(t / 12) ** 5;
      const scaleX = 15.2 + detailScale * 1.5;
      const scaleY = 10.8 + detailScale * 1.0;
      return {
        x: 50 + Math.sin(t) * s * scaleX,
        y: 50 + Math.cos(t) * s * scaleY,
      };
    },
  },
  {
    name: "Heart Wave",
    tag: "f(x) Heart Wave",
    descriptionEn: "The x^(2/3) envelope supplies the heart outline, while sin(bπx) fills its interior with adjustable horizontal ripples.",
    descriptionZh: "x^(2/3) 负责给出爱心外轮廓，sin(bπx) 则把可调密度的横向波纹填进心形内部。",
    formula: [
      "f(x) = x^(2/3) + 0.9√(3.3 - x²) sin(bπx)",
      "screenY ∝ 1.75 - f(x)",
      "b controls the ripple density inside the heart",
    ].join("\n"),
    rotate: false,
    particleCount: 104,
    trailSpan: 0.18,
    durationMs: 8400,
    rotationDurationMs: 22000,
    pulseDurationMs: 5600,
    strokeWidth: 3.9,
    heartWaveB: 6.4,
    controls: [
      { key: "heartWaveB", label: "b", min: 2, max: 12, step: 0.1 },
    ],
    point(progress, detailScale, config) {
      const xLimit = Math.sqrt(3.3);
      const x = -xLimit + progress * xLimit * 2;
      const safeRoot = Math.max(0, 3.3 - x * x);
      const b = config.heartWaveB;
      const wave = 0.9 * Math.sqrt(safeRoot) * Math.sin(b * Math.PI * x);
      const curve = Math.pow(Math.abs(x), 2 / 3);
      const y = curve + wave;
      const scaleX = 23.2;
      const scaleY = 24.5 + detailScale * 1.5;

      return {
        x: 50 + x * scaleX,
        y: 18 + (1.75 - y) * scaleY,
      };
    },
  },
  {
    name: "Spiral Search",
    tag: "Archimedean Spiral",
    descriptionEn: "A fast-growing angle combined with a cosine-modulated radius creates a spiral that opens out and closes cleanly back into itself.",
    descriptionZh: "快速增长的角度配合被余弦调制的半径，会形成向外展开又能平顺闭合的螺旋轨迹。",
    formula: [
      "θ(t) = 4t",
      "r(t) = 8 + (1 - cos t)(8.5 + 2.4s)",
      "x(t) = 50 + cos θ · r(t)",
      "y(t) = 50 + sin θ · r(t)",
    ].join("\n"),
    rotate: false,
    particleCount: 86,
    trailSpan: 0.28,
    durationMs: 7800,
    rotationDurationMs: 44000,
    pulseDurationMs: 6800,
    strokeWidth: 4.3,
    point(progress, detailScale) {
      const t = progress * Math.PI * 2;
      const angle = t * 4;
      const radius = 8 + (1 - Math.cos(t)) * (8.5 + detailScale * 2.4);
      return {
        x: 50 + Math.cos(angle) * radius,
        y: 50 + Math.sin(angle) * radius,
      };
    },
  },
  {
    name: "Fourier Flow",
    tag: "Fourier Curve",
    descriptionEn: "Several sine and cosine components interfere with one another, so the shape keeps mutating like a living waveform.",
    descriptionZh: "多组正弦和余弦彼此干涉后，轮廓会持续变形，看起来像一条有生命的信号波。",
    formula: [
      "x(t) = 50 + 17 cos t + 7.5 cos(3t + 0.6m) + 3.2 sin(5t - 0.4)",
      "y(t) = 50 + 15 sin t + 8.2 sin(2t + 0.25) - 4.2 cos(4t - 0.5m)",
      "m = 1 + 0.16s",
    ].join("\n"),
    rotate: false,
    particleCount: 92,
    trailSpan: 0.31,
    durationMs: 8400,
    rotationDurationMs: 44000,
    pulseDurationMs: 6800,
    strokeWidth: 4.2,
    point(progress, detailScale) {
      const t = progress * Math.PI * 2;
      const mix = 1 + detailScale * 0.16;
      const x =
        17 * Math.cos(t) +
        7.5 * Math.cos(3 * t + 0.6 * mix) +
        3.2 * Math.sin(5 * t - 0.4);
      const y =
        15 * Math.sin(t) +
        8.2 * Math.sin(2 * t + 0.25) -
        4.2 * Math.cos(4 * t - 0.5 * mix);
      return {
        x: 50 + x,
        y: 50 + y,
      };
    },
  },
  {
    name: "Quad Weave Torus",
    tag: "Torus Knot (4,3)",
    descriptionEn: "A fourfold torus braid keeps the projected shape balanced on every side, while the depth term still lets the weave pass in front of and behind itself.",
    descriptionZh: "四重对称的环面编结会让投影后的轮廓在四个方向上都更规整，同时深度项仍然会保留前后穿插的拓扑编织感。",
    formula: [
      "x(t) = (2.28 + (0.74 + 0.12s) cos 3t) cos 4t",
      "y(t) = (2.28 + (0.74 + 0.12s) cos 3t) sin 4t",
      "z(t) = (1.15 + 0.12s) sin 3t",
      "(screenX, screenY) = Π_front(x, y, z)",
    ].join("\n"),
    rotate: true,
    closed: true,
    particleCount: 94,
    trailSpan: 0.22,
    durationMs: 8200,
    motionLoops: 1,
    rotationDurationMs: 26000,
    pulseDurationMs: 6400,
    strokeWidth: 4.2,
    point(progress, detailScale, _config, motionPhase = 0) {
      const t = progress * Math.PI * 2;
      const ring = 2.28 + (0.74 + detailScale * 0.12) * Math.cos(3 * t);
      const x = ring * Math.cos(4 * t);
      const y = ring * Math.sin(4 * t);
      const z =
        Math.sin(3 * t) *
        (1.15 + detailScale * 0.12) *
        (0.92 + 0.08 * Math.sin(motionPhase));
      return project3DPoint(x, y, z, {
        yaw: 0.34 + Math.sin(motionPhase) * 0.62,
        pitch: -0.22 + Math.cos(motionPhase) * 0.44,
        roll: Math.sin(motionPhase * 2) * 0.18,
        scaleX: 11.2,
        scaleY: 11.2,
        perspective: 0.24 + 0.04 * Math.cos(motionPhase),
      });
    },
  },
  {
    name: "Celtic Lattice",
    tag: "Torus Knot (4,5)",
    descriptionEn: "Using a denser fourfold torus knot adds more crossings without breaking the square-like balance of the projected silhouette.",
    descriptionZh: "把同样的四向对称结构换成更高频的环面结后，交叉次数会更多，但投影轮廓依然保持近似方形的规整感。",
    formula: [
      "x(t) = (2.12 + (0.58 + 0.10s) cos 5t) cos 4t",
      "y(t) = (2.12 + (0.58 + 0.10s) cos 5t) sin 4t",
      "z(t) = (1.08 + 0.12s) sin 5t",
      "(screenX, screenY) = Π_front(x, y, z)",
    ].join("\n"),
    rotate: true,
    closed: true,
    particleCount: 98,
    trailSpan: 0.2,
    durationMs: 8600,
    motionLoops: 1,
    rotationDurationMs: 28000,
    pulseDurationMs: 6800,
    strokeWidth: 4.1,
    point(progress, detailScale, _config, motionPhase = 0) {
      const t = progress * Math.PI * 2;
      const ring = 2.12 + (0.58 + detailScale * 0.1) * Math.cos(5 * t);
      const x = ring * Math.cos(4 * t);
      const y = ring * Math.sin(4 * t);
      const z =
        Math.sin(5 * t) *
        (1.08 + detailScale * 0.12) *
        (0.92 + 0.09 * Math.cos(motionPhase));
      return project3DPoint(x, y, z, {
        yaw: 0.28 + Math.sin(motionPhase + 0.28) * 0.58,
        pitch: -0.18 + Math.cos(motionPhase) * 0.38,
        roll: Math.sin(motionPhase * 2 - 0.2) * 0.16,
        scaleX: 10.8,
        scaleY: 10.8,
        perspective: 0.25 + 0.035 * Math.sin(motionPhase),
      });
    },
  },
  {
    name: "Crown Braid",
    tag: "Torus Knot (4,7)",
    descriptionEn: "A sevenfold minor cycle produces a richer crown-like braid, while the fourfold carrier keeps the overall outline symmetric and centered.",
    descriptionZh: "七倍频的小回环会织出更华丽的冠状编结，而四向对称的主轨道会把整体轮廓稳稳收在中心。",
    formula: [
      "x(t) = (2.02 + (0.46 + 0.08s) cos 7t) cos 4t",
      "y(t) = (2.02 + (0.46 + 0.08s) cos 7t) sin 4t",
      "z(t) = (1.02 + 0.14s) sin 7t",
      "(screenX, screenY) = Π_front(x, y, z)",
    ].join("\n"),
    rotate: true,
    closed: true,
    particleCount: 102,
    trailSpan: 0.18,
    durationMs: 9200,
    motionLoops: 1,
    rotationDurationMs: 30000,
    pulseDurationMs: 7000,
    strokeWidth: 4.0,
    point(progress, detailScale, _config, motionPhase = 0) {
      const t = progress * Math.PI * 2;
      const ring = 2.02 + (0.46 + detailScale * 0.08) * Math.cos(7 * t);
      const x = ring * Math.cos(4 * t);
      const y = ring * Math.sin(4 * t);
      const z =
        Math.sin(7 * t) *
        (1.02 + detailScale * 0.14) *
        (0.9 + 0.1 * Math.sin(motionPhase));
      return project3DPoint(x, y, z, {
        yaw: 0.22 + Math.sin(motionPhase - 0.18) * 0.54,
        pitch: -0.16 + Math.cos(motionPhase + 0.2) * 0.36,
        roll: Math.sin(motionPhase * 2 + 0.14) * 0.18,
        scaleX: 10.6,
        scaleY: 10.6,
        perspective: 0.26 + 0.03 * Math.cos(motionPhase),
      });
    },
  },
  {
    name: "Interlocked Quad Lattice",
    tag: "Toroidal Celtic Weave",
    descriptionEn: "Layering multiple fourfold toroidal harmonics turns the orbit into a dense knot lattice, so the silhouette stays square-balanced while the interior looks braided and interlocked.",
    descriptionZh: "把多层四向对称的环面谐波叠在一起后，轨迹会变成更密的花结格构成，所以外轮廓依然规整，但内部会明显更像复杂编织。",
    formula: [
      "r(t) = 2.34 + (0.72 + 0.10s) cos 4t + (0.34 + 0.06s) cos 8t",
      "x(t) = r(t) cos 4t",
      "y(t) = r(t) sin 4t",
      "z(t) = (0.92 sin 8t + 0.38 sin 12t)(1 + 0.12s)",
      "(screenX, screenY) = Π_front(x, y, z)",
    ].join("\n"),
    rotate: true,
    closed: true,
    particleCount: 104,
    trailSpan: 0.2,
    durationMs: 9400,
    motionLoops: 1,
    rotationDurationMs: 30000,
    pulseDurationMs: 7000,
    strokeWidth: 4.1,
    point(progress, detailScale, _config, motionPhase = 0) {
      const t = progress * Math.PI * 2;
      const ring =
        2.34 +
        (0.72 + detailScale * 0.1) * Math.cos(4 * t) +
        (0.34 + detailScale * 0.06) * Math.cos(8 * t);
      const x = ring * Math.cos(4 * t);
      const y = ring * Math.sin(4 * t);
      const z =
        (0.92 * Math.sin(8 * t) + 0.38 * Math.sin(12 * t)) *
        (1 + detailScale * 0.12) *
        (0.94 + 0.08 * Math.cos(motionPhase));
      return project3DPoint(x, y, z, {
        yaw: 0.26 + Math.sin(motionPhase) * 0.52,
        pitch: -0.2 + Math.cos(motionPhase - 0.16) * 0.34,
        roll: Math.sin(motionPhase * 2) * 0.16,
        scaleX: 11.8,
        scaleY: 11.8,
        perspective: 0.27 + 0.03 * Math.sin(motionPhase),
      });
    },
  },
];

function normalizeProgress(progress) {
  return ((progress % 1) + 1) % 1;
}

function createCard(config, sourceIndex) {
  const article = document.createElement("article");
  article.className = "curve-card";
  article.tabIndex = 0;
  article.setAttribute("role", "button");

  article.innerHTML = `
    <div class="curve-frame">
      <button class="curve-select" type="button">${UI_TEXT.comboAdd}</button>
    </div>
    <div class="curve-meta">
      <h2 class="curve-title">${config.name}</h2>
      <span class="curve-tag">${config.tag}</span>
    </div>
    <p class="curve-desc"></p>
  `;

  const frame = article.querySelector(".curve-frame");
  const selectButton = article.querySelector(".curve-select");
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("class", "curve-svg");
  svg.setAttribute("viewBox", "0 0 100 100");
  svg.setAttribute("fill", "none");
  svg.setAttribute("aria-hidden", "true");

  const group = document.createElementNS(SVG_NS, "g");
  const path = document.createElementNS(SVG_NS, "path");
  path.setAttribute("stroke", "currentColor");
  path.setAttribute("stroke-width", String(config.strokeWidth));
  path.setAttribute("stroke-linecap", "round");
  path.setAttribute("stroke-linejoin", "round");
  path.setAttribute("opacity", "0.1");
  const trailPath = document.createElementNS(SVG_NS, "path");
  trailPath.setAttribute("stroke", "currentColor");
  trailPath.setAttribute("stroke-width", String(config.strokeWidth));
  trailPath.setAttribute("stroke-linecap", "round");
  trailPath.setAttribute("stroke-linejoin", "round");
  trailPath.setAttribute("opacity", "0.84");

  group.appendChild(path);
  group.appendChild(trailPath);
  svg.appendChild(group);
  frame.appendChild(svg);

  const particles = Array.from({ length: config.particleCount }, () => {
    const circle = document.createElementNS(SVG_NS, "circle");
    circle.setAttribute("fill", "currentColor");
    group.appendChild(circle);
    return circle;
  });

  return {
    article,
    config,
    group,
    path,
    trailPath,
    particles,
    selectButton,
    sourceIndex,
    startTime: performance.now(),
    phaseOffset: Math.random(),
  };
}

function getDescription(config) {
  return config.descriptionZh;
}

function applyLanguage() {
  document.documentElement.lang = "zh-CN";
  heroEyebrow.textContent = UI_TEXT.heroEyebrow;
  heroTitle.textContent = UI_TEXT.heroTitle;
  comboEyebrow.textContent = UI_TEXT.comboEyebrow;
  comboTitle.textContent = UI_TEXT.comboTitle;
  comboDesc.textContent = UI_TEXT.comboDesc;
  comboEmpty.textContent = UI_TEXT.comboEmpty;
  comboPreview.textContent = UI_TEXT.comboPreview;
  comboClear.textContent = UI_TEXT.comboClear;
  gallery.setAttribute("aria-label", UI_TEXT.galleryLabel);
  viewerControlsLabel.textContent = UI_TEXT.controls;
  viewerFormulaLabel.textContent = UI_TEXT.formula;
  viewerCodeLabel.textContent = UI_TEXT.code;
  viewerSequenceLabel.textContent = UI_TEXT.comboSequence;
  viewerSequenceHelp.textContent = UI_TEXT.comboDragHint;
  viewerReset.textContent = UI_TEXT.reset;
  viewerCopy.textContent = UI_TEXT.copy;
  viewerClose.textContent = UI_TEXT.close;
  syncViewerActionState();

  instances.forEach((instance) => {
    const desc = instance.article.querySelector(".curve-desc");
    if (desc) {
      desc.textContent = getDescription(instance.config);
    }
    instance.article.setAttribute("aria-label", `${UI_TEXT.ariaOpen}${instance.config.name}`);
  });

  renderCardSelectionState();
  renderComboBuilder();
  renderViewerSequenceList();

  if (activeViewerConfig) {
    syncViewerHeader(activeViewerConfig);
  }
}

function buildPath(config, detailScale, steps = 480) {
  const motionPhase = 0;
  return buildPathFromPoint(
    (progress) => config.point(progress, detailScale, config, motionPhase),
    steps
  );
}

function buildTrailPath(config, detailScale, progress, steps = 160) {
  const motionPhase = 0;
  return buildTrailPathFromPoint(
    (sampleProgress) => config.point(sampleProgress, detailScale, config, motionPhase),
    progress,
    config.trailSpan,
    steps,
    Boolean(config.closed)
  );
}

function buildPathFromPoint(getPoint, steps = 480) {
  return Array.from({ length: steps + 1 }, (_, index) => {
    const point = getPoint(index / steps);
    return `${index === 0 ? "M" : "L"} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`;
  }).join(" ");
}

function samplePathSource(getPoint, steps = 480, headProgress = 0) {
  const points = Array.from({ length: steps + 1 }, (_, index) => getPoint(index / steps));
  const lengths = [0];

  for (let index = 1; index < points.length; index += 1) {
    const previous = points[index - 1];
    const current = points[index];
    lengths[index] = lengths[index - 1] + Math.hypot(current.x - previous.x, current.y - previous.y);
  }

  const totalLength = lengths[lengths.length - 1] || 1;
  const pathD = points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`)
    .join(" ");

  function getPointAtArc(progress) {
    const normalized = clamp(progress, 0, 1);
    const target = normalized * totalLength;
    let index = 1;

    while (index < lengths.length && lengths[index] < target) {
      index += 1;
    }

    if (index >= points.length) {
      return points[points.length - 1];
    }

    const previousLength = lengths[index - 1];
    const currentLength = lengths[index];
    const segmentLength = Math.max(0.0001, currentLength - previousLength);
    const segmentProgress = (target - previousLength) / segmentLength;
    return {
      x: lerp(points[index - 1].x, points[index].x, segmentProgress),
      y: lerp(points[index - 1].y, points[index].y, segmentProgress),
    };
  }

  const headIndex = clamp(Math.round(normalizeProgress(headProgress) * steps), 0, steps);
  const headArcProgress = lengths[headIndex] / totalLength;

  return {
    pathD,
    point: getPointAtArc,
    headArcProgress,
  };
}

function sampleTimeSource(getPoint, steps = 960) {
  const points = Array.from({ length: steps + 1 }, (_, index) => getPoint(index / steps));
  const pathD = points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`)
    .join(" ");

  function getPointAtTime(progress) {
    const normalized = normalizeProgress(progress);
    const scaled = normalized * steps;
    const index = Math.floor(scaled);
    const amount = scaled - index;
    const current = points[index];
    const next = points[(index + 1) % points.length];
    return {
      x: lerp(current.x, next.x, amount),
      y: lerp(current.y, next.y, amount),
    };
  }

  return {
    pathD,
    point: getPointAtTime,
  };
}

function buildTrailPathFromPoint(getPoint, progress, trailSpan, steps = 160, closed = false) {
  let previousProgress = -1;
  const start = progress - trailSpan;

  return Array.from({ length: steps + 1 }, (_, index) => {
    const sampleProgress = start + (trailSpan * index) / steps;
    const normalized = normalizeProgress(sampleProgress);
    const point = getPoint(normalized);
    const command = index === 0 || (!closed && normalized < previousProgress) ? "M" : "L";
    previousProgress = normalized;
    return `${command} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`;
  }).join(" ");
}

function buildWindowPathFromPoint(getPoint, centerProgress, span, steps = 240, closed = true) {
  let previousProgress = -1;
  const halfSpan = span / 2;
  const start = centerProgress - halfSpan;

  return Array.from({ length: steps + 1 }, (_, index) => {
    const sampleProgress = start + (span * index) / steps;
    const normalized = normalizeProgress(sampleProgress);
    const point = getPoint(normalized);
    const command = index === 0 || (!closed && normalized < previousProgress) ? "M" : "L";
    previousProgress = normalized;
    return `${command} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`;
  }).join(" ");
}

function scalePointAroundCenter(point, scale) {
  return {
    x: 50 + (point.x - 50) * scale,
    y: 50 + (point.y - 50) * scale,
  };
}

function rotatePointAround(point, center, degrees) {
  const radians = (degrees * Math.PI) / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  const dx = point.x - center.x;
  const dy = point.y - center.y;
  return {
    x: center.x + dx * cos - dy * sin,
    y: center.y + dx * sin + dy * cos,
  };
}

function cubicBezierPoint(p0, p1, p2, p3, t) {
  const oneMinusT = 1 - t;
  return {
    x:
      oneMinusT ** 3 * p0.x +
      3 * oneMinusT ** 2 * t * p1.x +
      3 * oneMinusT * t ** 2 * p2.x +
      t ** 3 * p3.x,
    y:
      oneMinusT ** 3 * p0.y +
      3 * oneMinusT ** 2 * t * p1.y +
      3 * oneMinusT * t ** 2 * p2.y +
      t ** 3 * p3.y,
  };
}

function normalizeVector(vector) {
  const length = Math.hypot(vector.x, vector.y);
  if (length < 0.0001) {
    return { x: 1, y: 0 };
  }
  return {
    x: vector.x / length,
    y: vector.y / length,
  };
}

function withBreathScale(getPoint, breathScale) {
  return (sampleProgress) => scalePointAroundCenter(getPoint(sampleProgress), breathScale);
}

function withRotation(getPoint, rotation) {
  return (sampleProgress) =>
    rotatePointAround(getPoint(sampleProgress), { x: 50, y: 50 }, rotation);
}

function withTransform(getPoint, transform) {
  const { anchor, rotation = 0, translateX = 0, translateY = 0 } = transform;
  return (sampleProgress) => {
    const point = rotatePointAround(getPoint(sampleProgress), anchor, rotation);
    return {
      x: point.x + translateX,
      y: point.y + translateY,
    };
  };
}

function getShortestAngleDelta(from, to) {
  return ((((to - from) % 360) + 540) % 360) - 180;
}

function getPointAngle(getPoint, progress, step = 1 / 240) {
  const previous = getPoint(normalizeProgress(progress - step));
  const next = getPoint(normalizeProgress(progress + step));
  return (Math.atan2(next.y - previous.y, next.x - previous.x) * 180) / Math.PI;
}

function estimateBezierLength(p0, p1, p2, p3, samples = 18) {
  let length = 0;
  let previous = p0;

  for (let index = 1; index <= samples; index += 1) {
    const point = cubicBezierPoint(p0, p1, p2, p3, index / samples);
    length += Math.hypot(point.x - previous.x, point.y - previous.y);
    previous = point;
  }

  return length;
}

function scoreBridgeCandidate(p0, p1, p2, p3) {
  const center = { x: 50, y: 50 };
  let minRadius = Number.POSITIVE_INFINITY;
  let radiusSum = 0;

  for (let index = 0; index <= 24; index += 1) {
    const point = cubicBezierPoint(p0, p1, p2, p3, index / 24);
    const radius = Math.hypot(point.x - center.x, point.y - center.y);
    minRadius = Math.min(minRadius, radius);
    radiusSum += radius;
  }

  const averageRadius = radiusSum / 25;
  const length = estimateBezierLength(p0, p1, p2, p3);
  return minRadius * 7 + averageRadius * 1.6 - length * 0.12;
}

function createBridgePointSource(fromSource, fromProgress, toSource, toProgress) {
  const tangentStep = 1 / 240;
  const center = { x: 50, y: 50 };
  const start = fromSource(fromProgress);
  const end = toSource(toProgress);
  const startPrev = fromSource(normalizeProgress(fromProgress - tangentStep));
  const startNext = fromSource(normalizeProgress(fromProgress + tangentStep));
  const endPrev = toSource(normalizeProgress(toProgress - tangentStep));
  const endNext = toSource(normalizeProgress(toProgress + tangentStep));
  const startDirection = normalizeVector({
    x: startNext.x - startPrev.x,
    y: startNext.y - startPrev.y,
  });
  const endDirection = normalizeVector({
    x: endNext.x - endPrev.x,
    y: endNext.y - endPrev.y,
  });
  const distance = Math.hypot(end.x - start.x, end.y - start.y);
  const tangentLength = clamp(distance * 0.22, 5, 18);
  const bridgeLift = clamp(distance * 0.45, 10, 30);
  const midpoint = {
    x: (start.x + end.x) / 2,
    y: (start.y + end.y) / 2,
  };
  const radialDirection = normalizeVector({
    x: midpoint.x - center.x,
    y: midpoint.y - center.y,
  });
  const segmentDirection = normalizeVector({
    x: end.x - start.x,
    y: end.y - start.y,
  });
  let normalDirection = normalizeVector({
    x: -segmentDirection.y,
    y: segmentDirection.x,
  });
  if (
    normalDirection.x * (midpoint.x - center.x) +
      normalDirection.y * (midpoint.y - center.y) <
    0
  ) {
    normalDirection = {
      x: -normalDirection.x,
      y: -normalDirection.y,
    };
  }

  const bendCandidates = [
    radialDirection,
    normalDirection,
    normalizeVector({
      x: radialDirection.x * 0.65 + normalDirection.x * 0.35,
      y: radialDirection.y * 0.65 + normalDirection.y * 0.35,
    }),
    normalizeVector({
      x: radialDirection.x * 0.35 + normalDirection.x * 0.65,
      y: radialDirection.y * 0.35 + normalDirection.y * 0.65,
    }),
  ];

  let bestControl1 = {
    x: start.x + startDirection.x * tangentLength,
    y: start.y + startDirection.y * tangentLength,
  };
  let bestControl2 = {
    x: end.x - endDirection.x * tangentLength,
    y: end.y - endDirection.y * tangentLength,
  };
  let bestScore = Number.NEGATIVE_INFINITY;

  bendCandidates.forEach((bendDirection) => {
    const control1 = {
      x: start.x + startDirection.x * tangentLength + bendDirection.x * bridgeLift,
      y: start.y + startDirection.y * tangentLength + bendDirection.y * bridgeLift,
    };
    const control2 = {
      x: end.x - endDirection.x * tangentLength + bendDirection.x * bridgeLift,
      y: end.y - endDirection.y * tangentLength + bendDirection.y * bridgeLift,
    };
    const score = scoreBridgeCandidate(start, control1, control2, end);
    if (score > bestScore) {
      bestScore = score;
      bestControl1 = control1;
      bestControl2 = control2;
    }
  });

  const sampledBridge = samplePathSource(
    (progress) =>
      cubicBezierPoint(start, bestControl1, bestControl2, end, clamp(progress, 0, 1)),
    160,
    0
  );

  return sampledBridge.point;
}

function getStrokeScale(config) {
  return config.strokeWidth / 4.6;
}

function getParticle(config, index, progress, detailScale) {
  const motionPhase = 0;
  return getParticleFromSource(
    {
      particleCount: config.particleCount,
      trailSpan: config.trailSpan,
      strokeWidth: config.strokeWidth,
      point: (sampleProgress) => config.point(sampleProgress, detailScale, config, motionPhase),
    },
    index,
    progress
  );
}

function getParticleFromSource(source, index, progress) {
  const tailOffset = source.particleCount <= 1 ? 0 : index / (source.particleCount - 1);
  const point = source.point(normalizeProgress(progress - tailOffset * source.trailSpan));
  const fade = Math.pow(1 - tailOffset, 0.56);
  const strokeScale = getStrokeScale(source);

  return {
    x: point.x,
    y: point.y,
    radius: (0.9 + fade * 2.7) * strokeScale,
    opacity: 0.04 + fade * 0.96,
  };
}

function getDetailScale(time, config, phaseOffset) {
  const pulseProgress =
    ((time + phaseOffset * config.pulseDurationMs) % config.pulseDurationMs) /
    config.pulseDurationMs;
  const pulseAngle = pulseProgress * Math.PI * 2;
  return 0.52 + ((Math.sin(pulseAngle + 0.55) + 1) / 2) * 0.48;
}

function getBreathScale(detailScale) {
  const normalized = clamp((detailScale - 0.52) / 0.48, 0, 1);
  return lerp(0.94, 1.06, normalized);
}

function getMotionPhase(time, config, phaseOffset) {
  const motionLoops = Math.max(1, Math.round(config.motionLoops ?? 1));
  const motionProgress =
    ((time + phaseOffset * config.durationMs) % config.durationMs) / config.durationMs;
  return motionProgress * Math.PI * 2 * motionLoops;
}

function getRotation(time, config, phaseOffset) {
  if (!config.rotate) {
    return 0;
  }

  return -(
    ((time + phaseOffset * config.rotationDurationMs) % config.rotationDurationMs) /
    config.rotationDurationMs
  ) * 360;
}

const instances = curves.map((config, sourceIndex) => {
  const instance = createCard(config, sourceIndex);
  gallery.appendChild(instance.article);
  return instance;
});

const viewerTrailPath = document.createElementNS(SVG_NS, "path");
viewerTrailPath.setAttribute("stroke", "currentColor");
viewerTrailPath.setAttribute("stroke-linecap", "round");
viewerTrailPath.setAttribute("stroke-linejoin", "round");
viewerTrailPath.setAttribute("opacity", "0.84");
const viewerBackgroundPath = document.createElementNS(SVG_NS, "path");
viewerBackgroundPath.setAttribute("stroke", "currentColor");
viewerBackgroundPath.setAttribute("stroke-linecap", "round");
viewerBackgroundPath.setAttribute("stroke-linejoin", "round");
viewerBackgroundPath.setAttribute("opacity", "0");
viewerGroup.insertBefore(viewerBackgroundPath, viewerPath);
viewerGroup.appendChild(viewerTrailPath);

const viewerParticles = Array.from({ length: 120 }, () => {
  const circle = document.createElementNS(SVG_NS, "circle");
  circle.setAttribute("fill", "currentColor");
  viewerGroup.appendChild(circle);
  return circle;
});

let activeInstance = null;
let activeViewerConfig = null;
let activeViewMode = "single";
let activeComboEditorIndex = 0;
let activeComboPlaybackIndex = -1;
let activeComboStartTime = 0;
let activeComboPlaybackState = null;
let activeComboPaused = false;
let activeComboPausedAt = 0;
let draggedComboSourceIndex = null;
const comboSelection = [];
let comboTrajectoryCache = null;

function lerp(start, end, amount) {
  return start + (end - start) * amount;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function smoothstep(value) {
  const t = clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
}

function lerpAngle(start, end, amount) {
  const delta = ((((end - start) % 360) + 540) % 360) - 180;
  return start + delta * amount;
}

function lerpProgress(start, end, amount) {
  let from = start;
  let to = end;
  if (to < from) {
    to += 1;
  }
  return normalizeProgress(lerp(from, to, amount));
}

function invalidateComboTrajectoryCache() {
  comboTrajectoryCache = null;
}

function getComboRepeatCount(config) {
  return clamp(Math.round(config.comboRepeatCount ?? 1), 1, 5);
}

function getAnimationRate(config) {
  return clamp(config.animationRate ?? 1, 0.2, 2);
}

function getEffectiveDurationMs(config) {
  return config.durationMs / getAnimationRate(config);
}

function formatControlValue(key, value) {
  if (key.endsWith("Ms")) {
    return `${(value / 1000).toFixed(1)}s`;
  }

  if (key === "animationRate") {
    return `${Number(value).toFixed(2)}x`;
  }

  if (key === "trailSpan" || key === "strokeWidth") {
    return Number(value).toFixed(2);
  }

  return `${Math.round(value)}`;
}

function createViewerConfig(config) {
  return {
    ...config,
    animationRate: config.animationRate ?? 1,
    point: config.point,
    formula: config.formula,
  };
}

function isComboView() {
  return activeViewMode === "combo";
}

function getComboSelectionIndex(sourceIndex) {
  return comboSelection.findIndex((item) => item.sourceIndex === sourceIndex);
}

function createComboItem(sourceIndex) {
  const instance = instances[sourceIndex];
  const config = createViewerConfig(instance.config);
  const extraControls = [...(config.controls ?? [])];
  if (!extraControls.some((control) => control.key === "comboRepeatCount")) {
    extraControls.push({
      key: "comboRepeatCount",
      label: "播放次数",
      min: 1,
      max: 5,
      step: 1,
    });
  }

  return {
    sourceIndex,
    phaseOffset: 0,
    config: {
      ...config,
      comboRepeatCount: 1,
      controls: extraControls,
    },
  };
}

function moveComboItem(fromIndex, toIndex) {
  if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) {
    return;
  }

  const [moved] = comboSelection.splice(fromIndex, 1);
  comboSelection.splice(toIndex, 0, moved);

  if (activeComboEditorIndex === fromIndex) {
    activeComboEditorIndex = toIndex;
  } else if (fromIndex < activeComboEditorIndex && toIndex >= activeComboEditorIndex) {
    activeComboEditorIndex -= 1;
  } else if (fromIndex > activeComboEditorIndex && toIndex <= activeComboEditorIndex) {
    activeComboEditorIndex += 1;
  }

  invalidateComboTrajectoryCache();
}

function syncViewerActionState() {
  const showComboControls = isComboView() && comboSelection.length > 0;
  viewerPlayPause.hidden = !showComboControls;
  if (!showComboControls) {
    viewerPlayPause.textContent = UI_TEXT.comboPause;
    viewerPlayPause.classList.remove("is-active");
    return;
  }

  viewerPlayPause.textContent = activeComboPaused ? UI_TEXT.comboPlay : UI_TEXT.comboPause;
  viewerPlayPause.classList.toggle("is-active", activeComboPaused);
}

function restartComboPlayback() {
  const restartAt = activeComboPaused ? activeComboPausedAt : performance.now();
  activeComboStartTime = restartAt;
  activeComboPlaybackState = null;
  activeComboPlaybackIndex = Math.min(activeComboEditorIndex, comboSelection.length - 1);
}

function setComboPaused(shouldPause) {
  if (!isComboView() || comboSelection.length === 0 || shouldPause === activeComboPaused) {
    syncViewerActionState();
    return;
  }

  if (shouldPause) {
    activeComboPausedAt = performance.now();
    activeComboPaused = true;
  } else {
    activeComboStartTime += performance.now() - activeComboPausedAt;
    activeComboPaused = false;
    activeComboPausedAt = 0;
  }

  syncViewerActionState();
  renderViewerSequenceList();
}

function refreshComboState(options = {}) {
  const { restartPlayback = false } = options;

  if (restartPlayback && isComboView() && comboSelection.length > 0) {
    restartComboPlayback();
  }

  renderComboBuilder();
  renderCardSelectionState();
  syncComboView();
}

function renderComboBuilder() {
  comboList.innerHTML = "";

  comboEmpty.hidden = comboSelection.length > 0;
  comboList.classList.toggle("is-active", comboSelection.length > 0);
  comboPreview.disabled = comboSelection.length === 0;
  comboClear.disabled = comboSelection.length === 0;

  comboSelection.forEach((item, index) => {
    const wrap = document.createElement("div");
    wrap.className = "combo-item";
    wrap.draggable = true;
    wrap.dataset.sourceIndex = String(item.sourceIndex);
    wrap.innerHTML = `
      <div class="combo-drag" aria-hidden="true">::</div>
      <div class="combo-item-main">
        <p class="combo-item-order">${UI_TEXT.comboOrder} ${index + 1}</p>
        <p class="combo-item-title">${item.config.name}</p>
        <p class="combo-item-tag">${item.config.tag} · 播放 ${item.config.comboRepeatCount} 次</p>
      </div>
      <button class="combo-remove" type="button">${UI_TEXT.comboRemove}</button>
    `;

    wrap.addEventListener("dragstart", (event) => {
      draggedComboSourceIndex = item.sourceIndex;
      wrap.classList.add("is-dragging");
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", String(item.sourceIndex));
    });

    wrap.addEventListener("dragend", () => {
      draggedComboSourceIndex = null;
      comboList.querySelectorAll(".combo-item").forEach((node) => {
        node.classList.remove("is-dragging");
        node.classList.remove("is-drop-target");
      });
    });

    wrap.addEventListener("dragover", (event) => {
      event.preventDefault();
      if (draggedComboSourceIndex === null || draggedComboSourceIndex === item.sourceIndex) {
        return;
      }
      event.dataTransfer.dropEffect = "move";
      wrap.classList.add("is-drop-target");
    });

    wrap.addEventListener("dragleave", () => {
      wrap.classList.remove("is-drop-target");
    });

    wrap.addEventListener("drop", (event) => {
      event.preventDefault();
      wrap.classList.remove("is-drop-target");

      if (draggedComboSourceIndex === null || draggedComboSourceIndex === item.sourceIndex) {
        return;
      }

      const fromIndex = getComboSelectionIndex(draggedComboSourceIndex);
      const toIndex = getComboSelectionIndex(item.sourceIndex);
      moveComboItem(fromIndex, toIndex);
      refreshComboState({ restartPlayback: true });
    });

    wrap.querySelector(".combo-remove").addEventListener("click", () => {
      toggleComboSelection(item.sourceIndex);
    });

    comboList.appendChild(wrap);
  });
}

function renderCardSelectionState() {
  const isFull = comboSelection.length >= MAX_COMBO_ITEMS;

  instances.forEach((instance) => {
    const selectedIndex = getComboSelectionIndex(instance.sourceIndex);
    const isSelected = selectedIndex !== -1;
    instance.article.classList.toggle("is-selected", isSelected);
    instance.selectButton.classList.toggle("is-selected", isSelected);
    instance.selectButton.textContent = isSelected
      ? `${UI_TEXT.comboAdded} ${selectedIndex + 1}`
      : UI_TEXT.comboAdd;
    instance.selectButton.disabled = !isSelected && isFull;
    instance.selectButton.title = !isSelected && isFull ? UI_TEXT.comboLimit : "";
    instance.selectButton.setAttribute(
      "aria-label",
      `${isSelected ? UI_TEXT.comboRemove : UI_TEXT.comboAdd}：${instance.config.name}`
    );
  });
}

function toggleComboSelection(sourceIndex) {
  const existingIndex = getComboSelectionIndex(sourceIndex);

  if (existingIndex !== -1) {
    comboSelection.splice(existingIndex, 1);
    if (activeComboEditorIndex >= comboSelection.length) {
      activeComboEditorIndex = Math.max(0, comboSelection.length - 1);
    }
  } else {
    if (comboSelection.length >= MAX_COMBO_ITEMS) {
      return;
    }
    comboSelection.push(createComboItem(sourceIndex));
    activeComboEditorIndex = comboSelection.length - 1;
  }

  invalidateComboTrajectoryCache();
  refreshComboState({ restartPlayback: true });
}

function clearComboSelection() {
  comboSelection.splice(0, comboSelection.length);
  activeComboEditorIndex = 0;
  activeComboPaused = false;
  activeComboPausedAt = 0;
  invalidateComboTrajectoryCache();
  renderComboBuilder();
  renderCardSelectionState();

  if (isComboView()) {
    clearActiveInstance();
  }
}

function getComboBlendDuration(config) {
  return clamp(getEffectiveDurationMs(config) * 0.48, 900, 3400);
}

function createCurveRuntime(config, localTime, phaseOffset) {
  const effectiveTime = localTime * getAnimationRate(config);
  const progress = ((effectiveTime % config.durationMs) + config.durationMs) % config.durationMs / config.durationMs;
  const detailScale = getDetailScale(effectiveTime, config, phaseOffset);
  const rotation = getRotation(effectiveTime, config, phaseOffset);
  const breathScale = getBreathScale(detailScale);
  const motionPhase = getMotionPhase(effectiveTime, config, phaseOffset);

  return {
    config,
    progress,
    detailScale,
    breathScale,
    motionPhase,
    rotation,
    point(sampleProgress) {
      return config.point(sampleProgress, detailScale, config, motionPhase);
    },
  };
}

function createRuntimeDisplaySource(runtime, progressOffset = 0) {
  return withRotation(
    withBreathScale(
      (sampleProgress) =>
        runtime.point(normalizeProgress(sampleProgress + progressOffset)),
      runtime.breathScale
    ),
    runtime.rotation
  );
}

function getSegmentHeadState(segment, localTime) {
  const runtime = createCurveRuntime(segment.config, localTime, segment.phaseOffset);
  const source = createRuntimeDisplaySource(runtime, segment.startOffset ?? 0);
  return {
    segment,
    runtime,
    source,
    headProgress: runtime.progress,
    point: source(runtime.progress),
    angle: getPointAngle(source, runtime.progress),
  };
}

function getHeadAlignmentScore(outgoingState, incomingSegment, offset) {
  const incomingRuntime = createCurveRuntime(
    incomingSegment.config,
    0,
    incomingSegment.phaseOffset
  );
  const incomingSource = createRuntimeDisplaySource(incomingRuntime, offset);
  const incomingPoint = incomingSource(incomingRuntime.progress);
  const incomingAngle = getPointAngle(incomingSource, incomingRuntime.progress);
  const leadOffset = 0.04;
  const outgoingLead = outgoingState.source(
    normalizeProgress(outgoingState.headProgress + leadOffset)
  );
  const incomingLead = incomingSource(normalizeProgress(incomingRuntime.progress + leadOffset));
  const deltaX = outgoingState.point.x - incomingPoint.x;
  const deltaY = outgoingState.point.y - incomingPoint.y;
  const leadDeltaX = outgoingLead.x - incomingLead.x;
  const leadDeltaY = outgoingLead.y - incomingLead.y;
  const angleDelta = getShortestAngleDelta(outgoingState.angle, incomingAngle);
  return (
    (deltaX * deltaX + deltaY * deltaY) * 16 +
    (leadDeltaX * leadDeltaX + leadDeltaY * leadDeltaY) * 10 +
    angleDelta * angleDelta * 0.24
  );
}

function getRuntimeAlignmentOffset(outgoingState, incomingSegment) {
  if (outgoingState.segment.config.name === incomingSegment.config.name) {
    return outgoingState.segment.startOffset ?? 0;
  }

  const candidates = 96;
  let bestOffset = 0;
  let bestScore = Number.POSITIVE_INFINITY;

  for (let index = 0; index < candidates; index += 1) {
    const offset = index / candidates;
    const score = getHeadAlignmentScore(outgoingState, incomingSegment, offset);
    if (score < bestScore) {
      bestScore = score;
      bestOffset = offset;
    }
  }
  return bestOffset;
}

function createComboSegments() {
  return comboSelection.map((item, comboIndex) => {
    const repeatCount = getComboRepeatCount(item.config);
    const baseDuration = getEffectiveDurationMs(item.config);
    return {
      comboIndex,
      item,
      config: item.config,
      phaseOffset: item.phaseOffset,
      repeatCount,
      baseDuration,
      durationMs: baseDuration * repeatCount,
      blendDuration: comboSelection.length > 1 ? getComboBlendDuration(item.config) : 0,
      startOffset: 0,
    };
  });
}

function getComboSegmentLabel(segment, localTime = 0) {
  if (!segment) {
    return "";
  }

  if (segment.repeatCount > 1) {
    const lap = clamp(
      Math.floor(localTime / Math.max(1, segment.baseDuration)),
      0,
      segment.repeatCount - 1
    );
    return `${segment.config.name} ${lap + 1}/${segment.repeatCount}`;
  }

  return segment.config.name;
}

function getSegmentEndLocalTime(segment) {
  return Math.max(0, segment.durationMs - 0.001);
}

function createComboPhases(segments) {
  const phases = [];
  let cursor = 0;

  segments.forEach((segment, index) => {
    phases.push({
      type: "play",
      startTime: cursor,
      segment,
      durationMs: segment.durationMs,
    });
    cursor += segment.durationMs;
  });

  return {
    phases,
    totalDuration: cursor,
  };
}

function getComboPhaseState(cache, elapsed) {
  let phaseElapsed =
    ((elapsed % cache.totalDuration) + cache.totalDuration) % cache.totalDuration;

  for (const phase of cache.phases) {
    if (phaseElapsed >= phase.durationMs) {
      phaseElapsed -= phase.durationMs;
      continue;
    }

    if (phase.type === "play") {
      const runtime = createCurveRuntime(
        phase.segment.config,
        phaseElapsed,
        phase.segment.phaseOffset
      );
      const source = createRuntimeDisplaySource(runtime, phase.segment.startOffset);
      return {
        type: "play",
        segment: phase.segment,
        runtime,
        source,
        pathD: buildPathFromPoint(source),
        trailD: buildTrailPathFromPoint(
          source,
          runtime.progress,
          phase.segment.config.trailSpan,
          160,
          Boolean(phase.segment.config.closed)
        ),
        dominantIndex: phase.segment.comboIndex,
        fromIndex: phase.segment.comboIndex,
        toIndex: phase.segment.comboIndex,
        transitionLabel: getComboSegmentLabel(phase.segment, phaseElapsed),
        particleCount: phase.segment.config.particleCount,
        strokeWidth: phase.segment.config.strokeWidth,
        trailSpan: phase.segment.config.trailSpan,
        backgroundPathD: "",
        backgroundOpacity: 0,
        pathOpacity: 0.1,
        trailOpacity: 0.84,
        particleSets: [
          {
            source,
            progress: runtime.progress,
            count: phase.segment.config.particleCount,
            opacityScale: 1,
            radiusScale: 1,
            trailSpan: phase.segment.config.trailSpan,
            strokeWidth: phase.segment.config.strokeWidth,
          },
        ],
      };
    }

    const blend = phase.durationMs === 0 ? 1 : phaseElapsed / phase.durationMs;
    const outgoingRuntime = createCurveRuntime(
      phase.fromSegment.config,
      getSegmentEndLocalTime(phase.fromSegment),
      phase.fromSegment.phaseOffset
    );
    const outgoingSource = createRuntimeDisplaySource(
      outgoingRuntime,
      phase.fromSegment.startOffset
    );
    const incomingIntroTime =
      blend * Math.min(phase.toSegment.baseDuration * 0.58, phase.durationMs * 1.15);
    const incomingRuntime = createCurveRuntime(
      phase.toSegment.config,
      incomingIntroTime,
      phase.toSegment.phaseOffset
    );
    const incomingSource = createRuntimeDisplaySource(
      incomingRuntime,
      phase.toSegment.startOffset
    );
    const outgoingWindowSpan = clamp(
      lerp(
        Math.max(phase.fromSegment.config.trailSpan * 3.2, 0.18),
        Math.max(phase.fromSegment.config.trailSpan * 1.6, 0.1),
        blend
      ),
      0.12,
      0.42
    );
    const incomingWindowSpan = clamp(
      lerp(
        Math.max(phase.toSegment.config.trailSpan * 1.35, 0.1),
        Math.max(phase.toSegment.config.trailSpan * 4.6, 0.34),
        blend
      ),
      0.12,
      0.58
    );

    return {
      type: "handoff",
      fromSegment: phase.fromSegment,
      toSegment: phase.toSegment,
      blend,
      dominantIndex: blend < 0.58 ? phase.fromSegment.comboIndex : phase.toSegment.comboIndex,
      fromIndex: phase.fromSegment.comboIndex,
      toIndex: phase.toSegment.comboIndex,
      transitionLabel: `${getComboSegmentLabel(phase.fromSegment, phase.fromSegment.durationMs)} → ${getComboSegmentLabel(phase.toSegment, 0)}`,
      particleCount: Math.round(
        lerp(phase.fromSegment.config.particleCount, phase.toSegment.config.particleCount, blend)
      ),
      strokeWidth: lerp(
        phase.fromSegment.config.strokeWidth,
        phase.toSegment.config.strokeWidth,
        blend
      ),
      trailSpan: lerp(
        phase.fromSegment.config.trailSpan,
        phase.toSegment.config.trailSpan,
        blend
      ),
      pathD: buildWindowPathFromPoint(
        incomingSource,
        incomingRuntime.progress,
        incomingWindowSpan,
        220,
        Boolean(phase.toSegment.config.closed)
      ),
      trailD: buildTrailPathFromPoint(
        incomingSource,
        incomingRuntime.progress,
        phase.toSegment.config.trailSpan,
        160,
        Boolean(phase.toSegment.config.closed)
      ),
      backgroundPathD: buildWindowPathFromPoint(
        outgoingSource,
        outgoingRuntime.progress,
        outgoingWindowSpan,
        220,
        Boolean(phase.fromSegment.config.closed)
      ),
      backgroundOpacity: lerp(0.14, 0.02, blend),
      pathOpacity: lerp(0.03, 0.1, blend),
      trailOpacity: lerp(0.18, 0.84, blend),
      particleSets: [
        {
          source: outgoingSource,
          progress: outgoingRuntime.progress,
          count: phase.fromSegment.config.particleCount,
          opacityScale: 1 - blend,
          radiusScale: lerp(1, 0.86, blend),
          trailSpan: phase.fromSegment.config.trailSpan,
          strokeWidth: phase.fromSegment.config.strokeWidth,
        },
        {
          source: incomingSource,
          progress: incomingRuntime.progress,
          count: phase.toSegment.config.particleCount,
          opacityScale: blend,
          radiusScale: lerp(0.82, 1, blend),
          trailSpan: phase.toSegment.config.trailSpan,
          strokeWidth: phase.toSegment.config.strokeWidth,
        },
      ],
    };
  }

  const fallbackSegment = cache.segments[0];
  const fallbackRuntime = createCurveRuntime(
    fallbackSegment.config,
    0,
    fallbackSegment.phaseOffset
  );
  const fallbackSource = createRuntimeDisplaySource(fallbackRuntime, fallbackSegment.startOffset);
  return {
    type: "play",
    segment: fallbackSegment,
    runtime: fallbackRuntime,
    source: fallbackSource,
    pathD: buildPathFromPoint(fallbackSource),
    trailD: buildTrailPathFromPoint(
      fallbackSource,
      fallbackRuntime.progress,
      fallbackSegment.config.trailSpan,
      160,
      Boolean(fallbackSegment.config.closed)
    ),
    dominantIndex: fallbackSegment.comboIndex,
    fromIndex: fallbackSegment.comboIndex,
    toIndex: fallbackSegment.comboIndex,
    transitionLabel: getComboSegmentLabel(fallbackSegment, 0),
    particleCount: fallbackSegment.config.particleCount,
    strokeWidth: fallbackSegment.config.strokeWidth,
    trailSpan: fallbackSegment.config.trailSpan,
    backgroundPathD: "",
    backgroundOpacity: 0,
    pathOpacity: 0.1,
    trailOpacity: 0.84,
    particleSets: [
      {
        source: fallbackSource,
        progress: fallbackRuntime.progress,
        count: fallbackSegment.config.particleCount,
        opacityScale: 1,
        radiusScale: 1,
        trailSpan: fallbackSegment.config.trailSpan,
        strokeWidth: fallbackSegment.config.strokeWidth,
      },
    ],
  };
}

function buildComboTrajectoryCache() {
  if (comboTrajectoryCache) {
    return comboTrajectoryCache;
  }

  const segments = createComboSegments();
  if (segments.length === 0) {
    return null;
  }

  segments[0].startOffset = 0;

  for (let index = 1; index < segments.length; index += 1) {
    const previous = segments[index - 1];
    const outgoingState = getSegmentHeadState(previous, getSegmentEndLocalTime(previous));
    segments[index].startOffset = getRuntimeAlignmentOffset(outgoingState, segments[index]);
  }

  const cache = createComboPhases(segments);
  cache.segments = segments;
  comboTrajectoryCache = cache;
  return cache;
}

function getComboPlaybackState(now) {
  const cache = buildComboTrajectoryCache();
  if (!cache || cache.totalDuration <= 0) {
    return null;
  }
  const elapsed =
    ((now - activeComboStartTime) % cache.totalDuration + cache.totalDuration) %
    cache.totalDuration;
  const phaseState = getComboPhaseState(cache, elapsed);

  return {
    type: phaseState.type,
    dominantIndex: phaseState.dominantIndex,
    blend: phaseState.blend ?? 0,
    source: phaseState.source,
    pathD: phaseState.pathD,
    backgroundPathD: phaseState.backgroundPathD,
    backgroundOpacity: phaseState.backgroundOpacity,
    pathOpacity: phaseState.pathOpacity,
    trailD: phaseState.trailD,
    trailOpacity: phaseState.trailOpacity,
    particleSets: phaseState.particleSets,
    particleCount: phaseState.particleCount,
    trailSpan: phaseState.trailSpan,
    strokeWidth: phaseState.strokeWidth,
    closed: phaseState.type === "play"
      ? Boolean(phaseState.segment.config.closed)
      : Boolean(phaseState.toSegment.config.closed),
    breathScale: 1,
    rotation: 0,
    progress:
      phaseState.type === "play"
        ? phaseState.runtime.progress
        : phaseState.particleSets[1].progress,
    transitionLabel: phaseState.transitionLabel,
    fromIndex: phaseState.fromIndex,
    toIndex: phaseState.toIndex,
  };
}

function formatComboFormula() {
  const order = comboSelection
    .map((item) => `${item.config.name} ×${item.config.comboRepeatCount}`)
    .join(" → ");
  return [
    `组合顺序 = ${order}`,
    "每段动画都会完整播放",
    "一段结束后直接切到下一段，不做中间过渡",
    "路径、亮尾和粒子都会同步硬切",
    "state(t) = segment_i",
    "state(t + Δ) = segment_{i+1}",
  ].join("\n");
}

function formatComboCode() {
  const order = comboSelection
    .map(
      (item) =>
        `{ name: "${item.config.name}", repeat: ${item.config.comboRepeatCount}, rate: ${item.config.animationRate} }`
    )
    .join(", ");
  return [
    `const combo = [${order}];`,
    ``,
    `const phases = buildComboPhases(combo);`,
    ``,
    `function renderSegment(segment) {`,
    `  drawPath(segment.path);`,
    `  drawTrail(segment.trail);`,
    `  drawParticles(segment.particles);`,
    `}`,
  ].join("\n");
}

function syncComboView() {
  if (!isComboView()) {
    syncViewerActionState();
    return;
  }

  if (comboSelection.length === 0) {
    clearActiveInstance();
    return;
  }

  activeComboEditorIndex = Math.min(activeComboEditorIndex, comboSelection.length - 1);
  activeViewerConfig = comboSelection[activeComboEditorIndex].config;
  syncViewerHeader(activeViewerConfig);
  syncViewerMeta(activeViewerConfig);
  renderViewerSequenceList();
  syncViewerActionState();
}

function renderViewerSequenceList() {
  if (!isComboView()) {
    viewerSequenceBlock.hidden = true;
    viewerSequenceList.innerHTML = "";
    viewerSequenceNote.textContent = "";
    return;
  }

  viewerSequenceBlock.hidden = false;
  viewerSequenceList.innerHTML = "";
  viewerSequenceHelp.textContent = UI_TEXT.comboDragHint;

  const editingItem = comboSelection[activeComboEditorIndex];
  const playingIndex = activeComboPaused ? activeComboEditorIndex : activeComboPlaybackIndex;
  const playingItem = comboSelection[playingIndex] ?? editingItem;
  const transitionLabel = activeComboPaused
    ? `${editingItem.config.name} · ${UI_TEXT.comboPausedPreview}`
    : activeComboPlaybackState?.transitionLabel ?? playingItem.config.name;
  const pausedText = activeComboPaused ? ` · ${UI_TEXT.comboPaused}` : "";
  viewerSequenceNote.textContent =
    `${UI_TEXT.comboTransition}：${transitionLabel} · ${UI_TEXT.comboEditing}：${editingItem.config.name}${pausedText}`;

  comboSelection.forEach((item, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "viewer-sequence-button";
    button.draggable = true;
    button.dataset.sourceIndex = String(item.sourceIndex);
    if (index === activeComboEditorIndex) {
      button.classList.add("is-active");
    }
    if (index === playingIndex) {
      button.classList.add("is-playing");
    }
    button.innerHTML = `
      <span class="viewer-sequence-button-order">${UI_TEXT.comboOrder} ${index + 1}</span>
      <span class="viewer-sequence-button-title">${item.config.name} · ×${item.config.comboRepeatCount}</span>
    `;

    button.addEventListener("dragstart", (event) => {
      draggedComboSourceIndex = item.sourceIndex;
      button.classList.add("is-drop-target");
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", String(item.sourceIndex));
    });

    button.addEventListener("dragend", () => {
      draggedComboSourceIndex = null;
      viewerSequenceList.querySelectorAll(".viewer-sequence-button").forEach((node) => {
        node.classList.remove("is-drop-target");
      });
    });

    button.addEventListener("dragover", (event) => {
      event.preventDefault();
      if (draggedComboSourceIndex === null || draggedComboSourceIndex === item.sourceIndex) {
        return;
      }
      event.dataTransfer.dropEffect = "move";
      button.classList.add("is-drop-target");
    });

    button.addEventListener("dragleave", () => {
      button.classList.remove("is-drop-target");
    });

    button.addEventListener("drop", (event) => {
      event.preventDefault();
      button.classList.remove("is-drop-target");

      if (draggedComboSourceIndex === null || draggedComboSourceIndex === item.sourceIndex) {
        return;
      }

      const fromIndex = getComboSelectionIndex(draggedComboSourceIndex);
      const toIndex = getComboSelectionIndex(item.sourceIndex);
      moveComboItem(fromIndex, toIndex);
      refreshComboState({ restartPlayback: true });
    });

    button.addEventListener("click", () => {
      activeComboEditorIndex = index;
      if (activeComboPaused) {
        activeComboPlaybackIndex = index;
      }
      activeViewerConfig = comboSelection[index].config;
      syncViewerHeader(activeViewerConfig);
      syncViewerMeta(activeViewerConfig);
      renderViewerSequenceList();
    });
    viewerSequenceList.appendChild(button);
  });
}

function syncViewerHeader(config) {
  if (isComboView()) {
    viewerTitle.textContent = UI_TEXT.comboViewerTitle;
    viewerTag.textContent = `${UI_TEXT.comboViewerTag} · ${comboSelection.length}/${MAX_COMBO_ITEMS}`;
    viewerDesc.textContent = `${getDescription(config)} 当前编辑项：${config.name}。`;
    return;
  }

  viewerTitle.textContent = config.name;
  viewerTag.textContent = config.tag;
  viewerDesc.textContent = getDescription(config);
}

function renderControls(config) {
  viewerControls.innerHTML = "";

  const controls = [...CONTROL_DEFS, ...(config.controls ?? [])];

  controls.forEach((control) => {
    const wrap = document.createElement("label");
    wrap.className = "viewer-control";
    wrap.innerHTML = `
      <div class="viewer-control-head">
        <span class="viewer-control-label">${control.label}</span>
        <span class="viewer-control-value" data-value-key="${control.key}">
          ${formatControlValue(control.key, config[control.key])}
        </span>
      </div>
      <input
        type="range"
        min="${control.min}"
        max="${control.max}"
        step="${control.step}"
        value="${config[control.key]}"
        data-key="${control.key}"
      />
    `;
    viewerControls.appendChild(wrap);
  });
}

function syncViewerMeta(config) {
  if (isComboView()) {
    viewerFormula.textContent = formatComboFormula();
    viewerCode.textContent = formatComboCode();
  } else {
    viewerFormula.textContent = config.formula;
    viewerCode.textContent = formatCurveCode(config);
  }
  viewerPath.setAttribute("stroke-width", String(config.strokeWidth));
  renderControls(config);
  renderViewerSequenceList();
}

function formatCurveCode(config) {
  const pointSource = config.point.toString().replace(/^point/, "function point");
  const controls = config.controls ?? [];
  const customLines = controls.map((control) => `  ${control.key}: ${config[control.key]},`);
  return [
    `const curve = {`,
    `  name: "${config.name}",`,
    `  tag: "${config.tag}",`,
    `  rotate: ${config.rotate},`,
    `  particleCount: ${config.particleCount},`,
    `  trailSpan: ${config.trailSpan},`,
    `  durationMs: ${config.durationMs},`,
    `  animationRate: ${config.animationRate},`,
    `  rotationDurationMs: ${config.rotationDurationMs},`,
    `  pulseDurationMs: ${config.pulseDurationMs},`,
    `  strokeWidth: ${config.strokeWidth},`,
    ...customLines,
    `};`,
    ``,
    pointSource,
  ].join("\n");
}

function setActiveInstance(instance) {
  activeViewMode = "single";
  activeInstance = instance;
  activeComboPlaybackState = null;
  activeComboPlaybackIndex = -1;
  activeComboPaused = false;
  activeComboPausedAt = 0;
  document.body.classList.add("modal-open");
  if (openAnimationFrame) {
    cancelAnimationFrame(openAnimationFrame);
    openAnimationFrame = 0;
  }
  const rect = instance.article.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const modalWidth = Math.min(1200, vw - 32);
  const modalHeight = Math.min(vh - 32, vw <= 640 ? vh - 24 : vh - 32);
  const targetLeft = (vw - modalWidth) / 2;
  const targetTop = (vh - modalHeight) / 2;
  const scaleX = Math.max(0.18, rect.width / modalWidth);
  const scaleY = Math.max(0.18, rect.height / modalHeight);
  viewer.style.setProperty("--viewer-translate-x", `${rect.left - targetLeft}px`);
  viewer.style.setProperty("--viewer-translate-y", `${rect.top - targetTop}px`);
  viewer.style.setProperty("--viewer-scale", `${Math.min(scaleX, scaleY)}`);
  viewerModal.classList.remove("is-open");
  viewerModal.classList.add("is-entering");
  viewerModal.setAttribute("aria-hidden", "false");
  activeViewerConfig = createViewerConfig(instance.config);
  syncViewerHeader(activeViewerConfig);
  syncViewerMeta(activeViewerConfig);
  syncViewerActionState();

  instances.forEach((item) => {
    item.article.classList.toggle("is-active", item === instance);
    item.article.setAttribute("aria-pressed", item === instance ? "true" : "false");
  });

  openAnimationFrame = requestAnimationFrame(() => {
    openAnimationFrame = requestAnimationFrame(() => {
      viewerModal.classList.add("is-open");
      viewerModal.classList.remove("is-entering");
      openAnimationFrame = 0;
    });
  });
}

function setActiveComboView() {
  if (comboSelection.length === 0) {
    return;
  }

  activeViewMode = "combo";
  activeInstance = null;
  activeComboPlaybackState = null;
  activeComboEditorIndex = Math.min(activeComboEditorIndex, comboSelection.length - 1);
  activeComboPlaybackIndex = 0;
  activeComboStartTime = performance.now();
  activeComboPaused = false;
  activeComboPausedAt = 0;
  document.body.classList.add("modal-open");
  viewer.style.setProperty("--viewer-translate-x", "0px");
  viewer.style.setProperty("--viewer-translate-y", "24px");
  viewer.style.setProperty("--viewer-scale", "0.92");
  viewerModal.classList.remove("is-open");
  viewerModal.classList.add("is-entering");
  viewerModal.setAttribute("aria-hidden", "false");
  activeViewerConfig = comboSelection[activeComboEditorIndex].config;
  syncViewerHeader(activeViewerConfig);
  syncViewerMeta(activeViewerConfig);
  syncViewerActionState();

  instances.forEach((item) => {
    item.article.classList.remove("is-active");
    item.article.setAttribute("aria-pressed", "false");
  });

  openAnimationFrame = requestAnimationFrame(() => {
    openAnimationFrame = requestAnimationFrame(() => {
      viewerModal.classList.add("is-open");
      viewerModal.classList.remove("is-entering");
      openAnimationFrame = 0;
    });
  });
}

function clearActiveInstance() {
  activeInstance = null;
  activeViewMode = "single";
  document.body.classList.remove("modal-open");
  if (openAnimationFrame) {
    cancelAnimationFrame(openAnimationFrame);
    openAnimationFrame = 0;
  }
  viewerModal.classList.remove("is-open");
  viewerModal.classList.remove("is-entering");
  viewerModal.setAttribute("aria-hidden", "true");
  instances.forEach((item) => {
    item.article.classList.remove("is-active");
    item.article.setAttribute("aria-pressed", "false");
  });
  viewerTitle.textContent = "";
  viewerTag.textContent = "";
  viewerDesc.textContent = "";
  viewerControls.innerHTML = "";
  viewerFormula.textContent = "";
  viewerCode.textContent = "";
  viewerBackgroundPath.setAttribute("d", "");
  viewerBackgroundPath.setAttribute("opacity", "0");
  viewerPath.setAttribute("d", "");
  viewerTrailPath.setAttribute("d", "");
  viewerSequenceBlock.hidden = true;
  viewerSequenceList.innerHTML = "";
  viewerSequenceNote.textContent = "";
  activeComboStartTime = 0;
  activeComboPlaybackState = null;
  activeComboPlaybackIndex = -1;
  activeComboPaused = false;
  activeComboPausedAt = 0;
  activeViewerConfig = null;
  syncViewerActionState();
}

instances.forEach((instance) => {
  const open = () => setActiveInstance(instance);
  instance.article.addEventListener("click", open);
  instance.article.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      open();
    }
  });
  instance.selectButton.addEventListener("click", (event) => {
    event.stopPropagation();
    toggleComboSelection(instance.sourceIndex);
  });
});

viewerClose.addEventListener("click", () => {
  clearActiveInstance();
});

viewerPlayPause.addEventListener("click", () => {
  if (!isComboView()) {
    return;
  }
  setComboPaused(!activeComboPaused);
});

comboPreview.addEventListener("click", () => {
  setActiveComboView();
});

comboClear.addEventListener("click", () => {
  clearComboSelection();
});

viewerCopy.addEventListener("click", async () => {
  if ((!activeInstance && !isComboView()) || !activeViewerConfig) {
    return;
  }

  const comboOrder = isComboView()
    ? [
        "组合顺序",
        ...comboSelection.map((item, index) => `${index + 1}. ${item.config.name}`),
        "",
      ]
    : [];

  const textToCopy = [
    `${isComboView() ? UI_TEXT.comboViewerTitle : activeViewerConfig.name}`,
    "",
    ...comboOrder,
    "公式",
    viewerFormula.textContent,
    "",
    "代码",
    viewerCode.textContent,
  ].join("\n");

  try {
    await navigator.clipboard.writeText(textToCopy);
    viewerCopy.textContent = UI_TEXT.copied;
    window.setTimeout(() => {
      viewerCopy.textContent = UI_TEXT.copy;
    }, 1400);
  } catch (_error) {
    viewerCopy.textContent = UI_TEXT.copyFailed;
    window.setTimeout(() => {
      viewerCopy.textContent = UI_TEXT.copy;
    }, 1400);
  }
});

viewerReset.addEventListener("click", () => {
  if (!activeInstance && !isComboView()) {
    return;
  }

  if (isComboView()) {
    const comboItem = comboSelection[activeComboEditorIndex];
    if (!comboItem) {
      return;
    }
    const resetItem = createComboItem(comboItem.sourceIndex);
    comboItem.config = resetItem.config;
    invalidateComboTrajectoryCache();
    activeViewerConfig = comboItem.config;
    syncViewerHeader(activeViewerConfig);
    syncViewerMeta(activeViewerConfig);
    refreshComboState({ restartPlayback: true });
    return;
  }

  activeViewerConfig = createViewerConfig(activeInstance.config);
  syncViewerHeader(activeViewerConfig);
  syncViewerMeta(activeViewerConfig);
});

viewerControls.addEventListener("input", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement) || !activeViewerConfig) {
    return;
  }

  const { key } = target.dataset;
  if (!key) {
    return;
  }

  const nextValue = key === "particleCount" || key === "comboRepeatCount"
    ? Math.round(Number(target.value))
    : Number(target.value);

  activeViewerConfig[key] = nextValue;
  const valueEl = viewerControls.querySelector(`[data-value-key="${key}"]`);
  if (valueEl) {
    valueEl.textContent = formatControlValue(key, nextValue);
  }

  if (isComboView()) {
    invalidateComboTrajectoryCache();
    viewerFormula.textContent = formatComboFormula();
    viewerCode.textContent = formatComboCode();
  } else {
    viewerCode.textContent = formatCurveCode(activeViewerConfig);
  }
  viewerPath.setAttribute("stroke-width", String(activeViewerConfig.strokeWidth));
  viewerTrailPath.setAttribute("stroke-width", String(activeViewerConfig.strokeWidth));
  renderViewerSequenceList();

  if (isComboView()) {
    renderComboBuilder();
    if (key === "durationMs" || key === "comboRepeatCount" || key === "animationRate") {
      restartComboPlayback();
    }
  }
});

viewerBackdrop.addEventListener("click", () => {
  clearActiveInstance();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && (activeInstance || isComboView())) {
    clearActiveInstance();
  }
});

function renderInstance(instance, now) {
  const time = now - instance.startTime;
  const { config, group, path, trailPath, particles, phaseOffset } = instance;
  const effectiveTime = time * getAnimationRate(config);
  const progress =
    ((effectiveTime + phaseOffset * config.durationMs) % config.durationMs) / config.durationMs;
  const detailScale = getDetailScale(effectiveTime, config, phaseOffset);
  const breathScale = getBreathScale(detailScale);
  const motionPhase = getMotionPhase(effectiveTime, config, phaseOffset);
  const rotation = getRotation(effectiveTime, config, phaseOffset);
  const pointSource = withBreathScale(
    (sampleProgress) => config.point(sampleProgress, detailScale, config, motionPhase),
    breathScale
  );
  const particleSource = {
    particleCount: config.particleCount,
    trailSpan: config.trailSpan,
    strokeWidth: config.strokeWidth,
    point: pointSource,
  };

  group.setAttribute("transform", `rotate(${rotation} 50 50)`);
  path.setAttribute("d", buildPathFromPoint(pointSource));
  path.setAttribute("stroke-width", String(config.strokeWidth));
  trailPath.setAttribute(
    "d",
    buildTrailPathFromPoint(pointSource, progress, config.trailSpan, 160, Boolean(config.closed))
  );
  trailPath.setAttribute("stroke-width", String(config.strokeWidth));

  particles.forEach((node, index) => {
    const particle = getParticleFromSource(particleSource, index, progress);
    node.setAttribute("cx", particle.x.toFixed(2));
    node.setAttribute("cy", particle.y.toFixed(2));
    node.setAttribute("r", particle.radius.toFixed(2));
    node.setAttribute("opacity", particle.opacity.toFixed(3));
  });
}

function renderViewer(now) {
  if (!activeInstance && !isComboView()) {
    return;
  }

  const playbackNow = isComboView() && activeComboPaused ? activeComboPausedAt : now;
  let config;
  let progress;
  let rotation;
  let pointSource;
  let pathD = "";
  let particleSource;
  let breathScale = 1;
  let groupTransform = "";
  let backgroundPathD = "";
  let backgroundOpacity = 0;
  let pathOpacity = 0.1;
  let trailD = "";
  let trailOpacity = 0.84;
  let comboParticleSets = null;

  if (isComboView()) {
    const playback = getComboPlaybackState(playbackNow);
    if (!playback) {
      return;
    }
    activeComboPlaybackState = playback;
    const editingItem = comboSelection[activeComboEditorIndex];
    config = activeViewerConfig ?? editingItem.config;

    if (activeComboPaused) {
      const previewRuntime = createCurveRuntime(
        config,
        playbackNow - activeComboStartTime,
        editingItem.phaseOffset
      );
      progress = previewRuntime.progress;
      rotation = 0;
      breathScale = previewRuntime.breathScale;
      pointSource = createRuntimeDisplaySource(previewRuntime);
      pathD = buildPathFromPoint(pointSource);
      particleSource = {
        particleCount: config.particleCount,
        trailSpan: config.trailSpan,
        strokeWidth: config.strokeWidth,
        closed: Boolean(config.closed),
        point: pointSource,
      };
      trailD = buildTrailPathFromPoint(
        pointSource,
        progress,
        particleSource.trailSpan,
        160,
        Boolean(particleSource.closed)
      );
      if (activeComboPlaybackIndex !== activeComboEditorIndex) {
        activeComboPlaybackIndex = activeComboEditorIndex;
        renderViewerSequenceList();
      }
    } else {
      progress = playback.progress;
      rotation = playback.rotation;
      breathScale = playback.breathScale ?? 1;
      pointSource = playback.source ?? null;
      pathD = playback.pathD;
      backgroundPathD = playback.backgroundPathD ?? "";
      backgroundOpacity = playback.backgroundOpacity ?? 0;
      pathOpacity = playback.pathOpacity ?? 0.1;
      trailD = playback.trailD ?? "";
      trailOpacity = playback.trailOpacity ?? 0.84;
      particleSource = {
        particleCount: playback.particleCount,
        trailSpan: playback.trailSpan,
        strokeWidth: playback.strokeWidth,
        closed: Boolean(playback.closed),
        point: pointSource ?? (() => ({ x: 50, y: 50 })),
      };
      comboParticleSets = playback.particleSets ?? null;
    }

    if (!activeComboPaused && playback.dominantIndex !== activeComboPlaybackIndex) {
      activeComboPlaybackIndex = playback.dominantIndex;
      renderViewerSequenceList();
    }
    groupTransform = "";
  } else {
    activeComboPlaybackState = null;
    const time = playbackNow - activeInstance.startTime;
    const { phaseOffset } = activeInstance;
    config = activeViewerConfig ?? activeInstance.config;
    const effectiveTime = time * getAnimationRate(config);
    progress =
      ((effectiveTime + phaseOffset * config.durationMs) % config.durationMs) / config.durationMs;
    rotation = getRotation(effectiveTime, config, phaseOffset);
    const detailScale = getDetailScale(effectiveTime, config, phaseOffset);
    const motionPhase = getMotionPhase(effectiveTime, config, phaseOffset);
    breathScale = getBreathScale(detailScale);
    pointSource = withBreathScale(
      (sampleProgress) => config.point(sampleProgress, detailScale, config, motionPhase),
      breathScale
    );
    pathD = buildPathFromPoint(pointSource);
    particleSource = {
      particleCount: config.particleCount,
      trailSpan: config.trailSpan,
      strokeWidth: config.strokeWidth,
      closed: Boolean(config.closed),
      point: pointSource,
    };
    groupTransform = `rotate(${rotation} 50 50)`;
  }

  viewerGroup.setAttribute("transform", groupTransform);
  viewerBackgroundPath.setAttribute("d", backgroundPathD);
  viewerBackgroundPath.setAttribute("opacity", String(backgroundOpacity));
  viewerPath.setAttribute("d", pathD);
  viewerPath.setAttribute("stroke-width", String(particleSource.strokeWidth));
  viewerPath.setAttribute("opacity", String(pathOpacity));
  viewerTrailPath.setAttribute(
    "d",
    trailD ||
      buildTrailPathFromPoint(
        pointSource,
        progress,
        particleSource.trailSpan,
        160,
        Boolean(particleSource.closed)
      )
  );
  viewerTrailPath.setAttribute("stroke-width", String(particleSource.strokeWidth));
  viewerTrailPath.setAttribute("opacity", String(trailOpacity));

  if (comboParticleSets && comboParticleSets.length > 0) {
    const totalRequested = comboParticleSets.reduce((sum, set) => sum + set.count, 0) || 1;
    const normalizedCounts =
      totalRequested <= viewerParticles.length
        ? comboParticleSets.map((set) => set.count)
        : comboParticleSets.map((set, setIndex) => {
            if (setIndex === comboParticleSets.length - 1) {
              return 0;
            }
            return Math.max(
              1,
              Math.round((set.count / totalRequested) * viewerParticles.length)
            );
          });
    if (totalRequested > viewerParticles.length && normalizedCounts.length > 0) {
      const assigned = normalizedCounts.slice(0, -1).reduce((sum, count) => sum + count, 0);
      normalizedCounts[normalizedCounts.length - 1] = Math.max(
        1,
        viewerParticles.length - assigned
      );
    }
    let particleCursor = 0;

    comboParticleSets.forEach((set, setIndex) => {
      const remainingSlots = viewerParticles.length - particleCursor;
      if (remainingSlots <= 0) {
        return;
      }
      const drawCount = Math.min(remainingSlots, normalizedCounts[setIndex] ?? 0);

      for (let index = 0; index < drawCount; index += 1) {
        const node = viewerParticles[particleCursor + index];
        const particle = getParticleFromSource(
          {
            particleCount: drawCount,
            trailSpan: set.trailSpan,
            strokeWidth: set.strokeWidth,
            point: set.source,
          },
          index,
          set.progress
        );
        node.setAttribute("cx", particle.x.toFixed(2));
        node.setAttribute("cy", particle.y.toFixed(2));
        node.setAttribute("r", (particle.radius * 1.35 * set.radiusScale).toFixed(2));
        node.setAttribute(
          "opacity",
          Math.min(1, (particle.opacity + 0.04) * set.opacityScale).toFixed(3)
        );
      }

      particleCursor += drawCount;
    });

    for (let index = particleCursor; index < viewerParticles.length; index += 1) {
      viewerParticles[index].setAttribute("opacity", "0");
    }
    return;
  }

  viewerParticles.forEach((node, index) => {
    if (index >= particleSource.particleCount) {
      node.setAttribute("opacity", "0");
      return;
    }

    const particle = getParticleFromSource(particleSource, index, progress);
    node.setAttribute("cx", particle.x.toFixed(2));
    node.setAttribute("cy", particle.y.toFixed(2));
    node.setAttribute("r", (particle.radius * 1.35).toFixed(2));
    node.setAttribute("opacity", Math.min(1, particle.opacity + 0.04).toFixed(3));
  });
}

function tick(now) {
  instances.forEach((instance) => renderInstance(instance, now));
  renderViewer(now);
  window.requestAnimationFrame(tick);
}

instances.forEach((instance) => renderInstance(instance, performance.now()));
applyLanguage();
window.requestAnimationFrame(tick);
