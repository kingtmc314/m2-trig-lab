import { UnitCircleModule } from './unit-circle/UnitCircleModule.jsx';
import { TransformationsModule } from './transformations/TransformationsModule.jsx';
import { CompoundAngleModule } from './compound/CompoundAngleModule.jsx';
import { SumToProductModule } from './superposition/SumToProductModule.jsx';
import { LimitModule } from './limit/LimitModule.jsx';
import { ExamStudioModule } from './exam/ExamStudioModule.jsx';

function Placeholder({ no }) {
  return (
    <div className="panel flex min-h-[280px] items-center justify-center p-8 text-center">
      <p className="text-[13px] text-graphite">Module {no} — building…</p>
    </div>
  );
}

export const MODULES = [
  {
    id: 'unit-circle',
    no: '01',
    titleZh: '單位圓與六大三角函數',
    titleEn: 'Unit Circle & the Six Trigonometric Functions',
    shortZh: '單位圓',
    shortEn: 'Unit Circle',
    tagZh: 'UNIT CIRCLE',
    tagEn: 'UNIT CIRCLE',
    subtitleZh:
      '把角度 θ 放在單位圓上，六個三角函數就是六條有向線段的長度；同一角度在右側展開成函數圖像。',
    subtitleEn:
      'Place θ on the unit circle: the six trigonometric functions become six signed segment lengths, unfolded into a graph on the right.',
    formula: ['\\sin^2\\theta+\\cos^2\\theta=1', '\\tan\\theta=\\dfrac{\\sin\\theta}{\\cos\\theta}'],
    Component: UnitCircleModule,
  },
  {
    id: 'transformations',
    no: '02',
    titleZh: '三角函數圖像變換',
    titleEn: 'Graph Transformations of Trigonometric Functions',
    shortZh: '圖像變換',
    shortEn: 'Transformations',
    tagZh: 'TRANSFORM',
    tagEn: 'TRANSFORM',
    subtitleZh: '以四個參數 A、B、C、D 控制振幅、週期、水平平移與垂直平移，即時追蹤最大值、最小值與漸近線。',
    subtitleEn: 'Four parameters A, B, C, D control amplitude, period, horizontal shift and vertical shift, with live extrema and asymptotes.',
    formula: ['y=A\\sin\\big(B(x-C)\\big)+D'],
    Component: TransformationsModule,
  },
  {
    id: 'compound-angle',
    no: '03',
    titleZh: '複角公式幾何證明',
    titleEn: 'Geometric Proof of Compound Angle Formulae',
    shortZh: '複角公式',
    shortEn: 'Compound Angles',
    tagZh: 'COMPOUND ANGLE',
    tagEn: 'COMPOUND ANGLE',
    subtitleZh: '在矩形內接直角三角形，用四步動畫把 sin(A+B) 與 cos(A+B) 的每一條邊長拆解出來。',
    subtitleEn: 'Inside a rectangle, four animated steps decompose every side length behind sin(A+B) and cos(A+B).',
    formula: [
      '\\sin(A+B)=\\sin A\\cos B+\\cos A\\sin B',
      '\\cos(A+B)=\\cos A\\cos B-\\sin A\\sin B',
    ],
    Component: CompoundAngleModule,
  },
  {
    id: 'sum-to-product',
    no: '04',
    titleZh: '和差化積與波形疊加',
    titleEn: 'Sum-to-Product & Wave Superposition',
    shortZh: '和差化積',
    shortEn: 'Sum-to-Product',
    tagZh: 'SUPERPOSITION',
    tagEn: 'SUPERPOSITION',
    subtitleZh: '兩個不同頻率的波相加，包絡線揭示了 2cos((A−B)x/2) 的幾何意義，也解釋了拍頻現象。',
    subtitleEn: 'Add two waves of different frequency: the envelope exposes 2cos((A−B)x/2) and explains beats.',
    formula: ['\\sin Ax+\\sin Bx=2\\sin\\tfrac{A+B}{2}x\\cos\\tfrac{A-B}{2}x'],
    Component: SumToProductModule,
  },
  {
    id: 'limit',
    no: '05',
    titleZh: '微積分重要極限',
    titleEn: 'The Fundamental Limit sin θ / θ',
    shortZh: '重要極限',
    shortEn: 'The Limit',
    tagZh: 'SANDWICH',
    tagEn: 'SANDWICH',
    subtitleZh: '內接三角形、扇形與外切直角三角形，三塊面積把 sin θ / θ 夾在 1 的兩側。',
    subtitleEn: 'An inscribed triangle, a sector and an outer right triangle squeeze sin θ / θ towards 1.',
    formula: ['\\lim_{\\theta\\to 0}\\dfrac{\\sin\\theta}{\\theta}=1'],
    Component: LimitModule,
  },
  {
    id: 'exam',
    no: '06',
    titleZh: 'DSE M2 實戰解題工作台',
    titleEn: 'DSE M2 Problem-Solving Studio',
    shortZh: 'DSE 解題',
    shortEn: 'DSE Studio',
    tagZh: 'EXAM STUDIO',
    tagEn: 'EXAM STUDIO',
    subtitleZh: '四類 DSE M2 常見題型：通解、恆等式、輔角形式與微積分應用，每題附考評局常犯錯誤。',
    subtitleEn: 'Four DSE M2 question types — general solutions, identities, auxiliary angle and calculus — each with exam pitfalls.',
    formula: [
      '2\\cos^2x+3\\sin x-3=0',
      '\\dfrac{d}{dx}(x\\sin x)=\\sin x+x\\cos x',
    ],
    Component: ExamStudioModule,
  },
];
