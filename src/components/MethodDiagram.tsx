// CARE-DP method diagram (pure SVG, no client JS). Scales to its container;
// on narrow screens the wrapper scrolls horizontally so the text stays readable.

const C = {
  ink: "#0F1B2D",
  sub: "#4A5870",
  line: "#C9D2DE",
  arrow: "#55657C",
  paper: "#F4F7FA",
  white: "#FFFFFF",
  privacy: "#0072B2",
  fairness: "#CC79A7",
  efficiency: "#009E73",
  explain: "#E69F00",
  validation: "#56B4E9",
  brand: "#1B4F8A",
  neutral: "#6B778A",
};

type BoxProps = {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  lines?: string[];
  accent?: string;
  fill?: string;
  titleSize?: number;
  center?: boolean;
};

function Box({ x, y, w, h, title, lines = [], accent, fill = C.white, titleSize = 15, center }: BoxProps) {
  const tx = center ? x + w / 2 : x + (accent ? 16 : 14);
  const anchor = center ? "middle" : "start";
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={10} fill={fill} stroke={C.line} strokeWidth={1.2} />
      {accent && <rect x={x} y={y} width={5} height={h} rx={2.5} fill={accent} />}
      <text x={tx} y={y + 26} fontSize={titleSize} fontWeight={650} fill={C.ink} textAnchor={anchor}>
        {title}
      </text>
      {lines.map((l, i) => (
        <text key={i} x={tx} y={y + 48 + i * 19} fontSize={13} fill={C.sub} textAnchor={anchor}>
          {l}
        </text>
      ))}
    </g>
  );
}

function Arrow({ x1, y1, x2, y2, label, lx, ly, anchor = "start" }: { x1: number; y1: number; x2: number; y2: number; label?: string; lx?: number; ly?: number; anchor?: "start" | "middle" | "end" }) {
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.arrow} strokeWidth={1.8} markerEnd="url(#arrowhead)" />
      {label && (
        <text x={lx ?? (x1 + x2) / 2 + 8} y={ly ?? (y1 + y2) / 2} fontSize={13} fontWeight={600} fill={C.ink} textAnchor={anchor}>
          {label}
        </text>
      )}
    </g>
  );
}

function StageLabel({ y, n, text }: { y: number; n: string; text: string }) {
  return (
    <g>
      <circle cx={31} cy={y - 5} r={11} fill={C.brand} />
      <text x={31} y={y - 1} fontSize={12} fontWeight={700} fill="#fff" textAnchor="middle">
        {n}
      </text>
      <text x={50} y={y} fontSize={14} fontWeight={700} fill={C.brand} letterSpacing={0.3}>
        {text}
      </text>
    </g>
  );
}

export default function MethodDiagram({ id = "caredp-diagram" }: { id?: string }) {
  const steps = [
    { t: "1  Learn", l: ["the model learns from", "each patient's X-rays"], a: C.neutral },
    { t: "2  Limit", l: ["no single patient can", "change the model too much"], a: C.privacy },
    { t: "3  Keep 20%", l: ["keep only the useful", "part chosen in C"], a: C.efficiency },
    { t: "4  Add noise", l: ["random noise hides", "every patient"], a: C.privacy },
    { t: "5  Send", l: ["a small update:", "1.68 MB instead of 33.6 MB"], a: C.efficiency },
  ];
  const sx = [40, 266, 492, 718, 944];
  const ev = [
    { t: "Accuracy", l: ["does it find", "the diseases?"], a: C.neutral },
    { t: "Privacy", l: ["can an attacker", "find a patient?"], a: C.privacy },
    { t: "Fairness", l: ["is it equal for", "women and men?"], a: C.fairness },
    { t: "Upload size", l: ["how much data does", "each hospital send?"], a: C.efficiency },
    { t: "Explanations", l: ["does the model look", "at the right place?"], a: C.explain },
    { t: "Second dataset", l: ["does it also work", "on new data?"], a: C.validation },
  ];
  return (
    <div className="overflow-x-auto">
      <svg
        id={id}
        viewBox="0 0 1200 830"
        role="img"
        aria-labelledby={`${id}-title ${id}-desc`}
        className="h-auto w-full min-w-[880px]"
        style={{ fontFamily: "'Inter Variable', Inter, Arial, sans-serif" }}
      >
        <title id={`${id}-title`}>How CARE-DP works</title>
        <desc id={`${id}-desc`}>
          The data is split by patient into eight hospitals, a public set and a test set. In each of 25 rounds the server sends the
          model and three settings to the hospitals. Each hospital learns from its own patients, limits each patient&apos;s
          influence, keeps 20 percent of the model directions, adds noise and sends a small 8-bit update. The server averages the
          updates. The final model is checked for accuracy, privacy, fairness, upload size, explanations and on a second dataset.
        </desc>
        <defs>
          <marker id="arrowhead" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill={C.arrow} />
          </marker>
        </defs>
        <rect x={0} y={0} width={1200} height={830} fill="#FFFFFF" />

        {/* 1 Data */}
        <StageLabel y={30} n="1" text="DATA" />
        <Box x={20} y={48} w={280} h={70} title="NIH ChestX-ray14" lines={["112,120 X-rays from 30,805 patients"]} accent={C.brand} />
        <Box x={20} y={128} w={280} h={70} title="CheXpert" lines={["a second dataset, to check results"]} accent={C.validation} />
        <Arrow x1={300} y1={123} x2={336} y2={123} />
        <Box x={340} y={48} w={210} h={150} title="Split by patient" lines={["all X-rays of one", "patient go to one", "place only"]} />
        <Arrow x1={550} y1={123} x2={576} y2={123} />
        <Box x={580} y={48} w={195} h={150} title="8 hospitals" lines={["35,496 X-rays", "11,269 patients", "each keeps its", "own X-rays"]} accent={C.brand} />
        <Box x={785} y={48} w={195} h={150} title="Public set" lines={["9,000 X-rays", "the server uses them", "to choose settings"]} accent={C.neutral} />
        <Box x={990} y={48} w={190} h={150} title="Test set" lines={["6,000 X-rays", "used only at the end", "to score the model"]} accent={C.neutral} />

        {/* 2 Training round */}
        <StageLabel y={252} n="2" text="ONE TRAINING ROUND (REPEATED 25 TIMES)" />
        <rect x={20} y={268} width={1160} height={168} rx={12} fill={C.paper} stroke={C.line} />
        <text x={40} y={296} fontSize={16} fontWeight={700} fill={C.ink}>
          Server
        </text>
        <text x={102} y={296} fontSize={13} fill={C.sub}>
          never sees patient X-rays, only small noisy updates
        </text>
        <text x={1160} y={296} fontSize={13} fill={C.sub} textAnchor="end">
          No patient can lose more than ε = 8
        </text>
        <Box x={40} y={312} w={270} h={106} title="A · Extra protection" lines={["finds the ~20% of patients", "easiest to identify and", "hides them with more noise"]} accent={C.privacy} />
        <Box x={325} y={312} w={270} h={106} title="B · Fairness check" lines={["if the model gets worse", "for women or for men,", "it balances them"]} accent={C.fairness} />
        <Box x={610} y={312} w={270} h={106} title="C · Smart compression" lines={["picks the most useful", "20% of the model", "to send"]} accent={C.efficiency} />
        <Box x={895} y={312} w={265} h={106} title="Combine" lines={["joins the 8 updates", "into one better model"]} accent={C.brand} />

        {/* arrows between server and hospitals */}
        <Arrow x1={300} y1={436} x2={300} y2={484} label="model + settings from A, B, C" lx={312} ly={466} />
        <Arrow x1={1027} y1={484} x2={1027} y2={436} label="small, noisy update" lx={1015} ly={466} anchor="end" />

        {/* Hospital */}
        <rect x={32} y={500} width={1160} height={172} rx={12} fill="#EEF2F6" stroke={C.line} />
        <rect x={26} y={494} width={1160} height={172} rx={12} fill="#F1F4F8" stroke={C.line} />
        <rect x={20} y={488} width={1160} height={172} rx={12} fill={C.paper} stroke={C.line} />
        <text x={40} y={516} fontSize={16} fontWeight={700} fill={C.ink}>
          Each hospital (× 8)
        </text>
        <text x={190} y={516} fontSize={13} fill={C.sub}>
          X-rays never leave the hospital. Noise is added to the update, not to the images.
        </text>
        {steps.map((s, i) => (
          <g key={s.t}>
            <Box x={sx[i]} y={532} w={212} h={110} title={s.t} lines={s.l} accent={s.a} titleSize={14} />
            {i < 4 && <Arrow x1={sx[i] + 212} y1={587} x2={sx[i + 1] - 2} y2={587} />}
          </g>
        ))}

        {/* 3 Evaluation */}
        <StageLabel y={712} n="3" text="WHAT WE CHECK AT THE END" />
        {ev.map((e, i) => (
          <Box key={e.t} x={20 + i * 195} y={728} w={183} h={88} title={e.t} lines={e.l} accent={e.a} titleSize={14} />
        ))}
      </svg>
    </div>
  );
}
