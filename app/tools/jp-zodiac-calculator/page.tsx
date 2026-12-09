"use client";

import { useState, useEffect } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "干支・星座・血液型占い — あなたの性格診断",
  description:
    "生年月日から干支（十二支）・星座を自動計算し、血液型と合わせた総合性格診断。干支早見表・相性チャート付きの無料占いツール。",
  keywords:
    "干支計算, 十二支調べる, 血液型性格, 今年の干支, 星座占い, 干支早見表",
};

/* ── 干支（十二支）データ ── */
interface EtoAnimal {
  kanji: string;
  reading: string;
  animal: string;
  emoji: string;
  personality: string;
  bestMatch: number[];
  worstMatch: number[];
}

const ETO_ANIMALS: EtoAnimal[] = [
  { kanji: "子", reading: "ね", animal: "ネズミ", emoji: "🐭", personality: "子年生まれの人は、機転が利き、社交的で愛嬌があります。勤勉で倹約家であり、細やかな気配りができる一方、やや心配性な面も持ち合わせています。ビジネスセンスに優れ、チャンスを逃さない鋭い直感を持っています。", bestMatch: [4, 8], worstMatch: [6] },
  { kanji: "丑", reading: "うし", animal: "ウシ", emoji: "🐮", personality: "丑年生まれの人は、忍耐強く、誠実で信頼される性格です。コツコツと努力を積み重ねる堅実なタイプで、一度決めたことは最後までやり遂げます。責任感が強く、周囲から頼りにされる存在です。", bestMatch: [5, 9], worstMatch: [7] },
  { kanji: "寅", reading: "とら", animal: "トラ", emoji: "🐯", personality: "寅年生まれの人は、勇敢でカリスマ性があり、リーダーシップに優れています。正義感が強く、困っている人を見ると放っておけない熱い心の持ち主です。大胆な行動力で周囲を引っ張る力があります。", bestMatch: [6, 10], worstMatch: [8] },
  { kanji: "卯", reading: "う", animal: "ウサギ", emoji: "🐰", personality: "卯年生まれの人は、温厚で上品、人当たりが良い穏やかな性格です。芸術的なセンスに恵まれ、美しいものを愛する感性豊かなタイプ。交渉上手で、人間関係を円滑にする才能があります。", bestMatch: [7, 11], worstMatch: [9] },
  { kanji: "辰", reading: "たつ", animal: "タツ（龍）", emoji: "🐲", personality: "辰年生まれの人は、エネルギッシュで野心的、天性のカリスマ性を持っています。自信に満ち溢れ、大きな目標に向かって突き進む行動力の持ち主です。創造力豊かで、周囲を魅了する華やかな存在感があります。", bestMatch: [0, 8], worstMatch: [10] },
  { kanji: "巳", reading: "み", animal: "ヘビ", emoji: "🐍", personality: "巳年生まれの人は、知的で洞察力に優れ、物事の本質を見抜く力があります。神秘的な魅力を持ち、直感力が鋭いタイプです。慎重に物事を進め、一度決めた目標は粘り強く追い求めます。", bestMatch: [1, 9], worstMatch: [11] },
  { kanji: "午", reading: "うま", animal: "ウマ", emoji: "🐴", personality: "午年生まれの人は、明るく活発で、自由を愛する情熱的な性格です。行動力があり、コミュニケーション能力に優れています。独立心が強く、自分の道を切り開く力を持っています。", bestMatch: [2, 10], worstMatch: [0] },
  { kanji: "未", reading: "ひつじ", animal: "ヒツジ", emoji: "🐑", personality: "未年生まれの人は、穏やかで思いやりがあり、芸術的才能に恵まれています。平和主義者で、人との調和を大切にするタイプです。想像力豊かで、クリエイティブな分野で才能を発揮します。", bestMatch: [3, 11], worstMatch: [1] },
  { kanji: "申", reading: "さる", animal: "サル", emoji: "🐵", personality: "申年生まれの人は、頭の回転が速く、ユーモアセンスに富んだ明るい性格です。好奇心旺盛で多才なタイプであり、新しいことに挑戦する意欲に溢れています。器用で何でもそつなくこなす能力があります。", bestMatch: [0, 4], worstMatch: [2] },
  { kanji: "酉", reading: "とり", animal: "トリ", emoji: "🐔", personality: "酉年生まれの人は、観察力が鋭く、几帳面で計画的な性格です。自信を持って行動し、決断力に優れています。正直で率直な性格のため、信頼を集めやすいタイプです。", bestMatch: [1, 5], worstMatch: [3] },
  { kanji: "戌", reading: "いぬ", animal: "イヌ", emoji: "🐶", personality: "戌年生まれの人は、忠実で正義感が強く、誠実な人柄です。仲間を大切にし、困っている人には手を差し伸べる温かい心の持ち主です。責任感があり、任されたことは確実にやり遂げます。", bestMatch: [2, 6], worstMatch: [4] },
  { kanji: "亥", reading: "い", animal: "イノシシ", emoji: "🐗", personality: "亥年生まれの人は、勇敢で正直、真っすぐな性格です。一度決めたらまっしぐらに突き進む行動力があり、強い意志の持ち主です。忍耐力があり、困難にも負けない精神力を持っています。", bestMatch: [3, 7], worstMatch: [5] },
];

/* ── 星座データ ── */
interface SeizaSign {
  name: string;
  element: string;
  startMonth: number;
  startDay: number;
  endMonth: number;
  endDay: number;
  emoji: string;
  personality: string;
}

const SEIZA_SIGNS: SeizaSign[] = [
  { name: "牡羊座", element: "火", startMonth: 3, startDay: 21, endMonth: 4, endDay: 19, emoji: "♈", personality: "情熱的でエネルギッシュ。リーダーシップがあり、新しいことへの挑戦を好みます。" },
  { name: "牡牛座", element: "地", startMonth: 4, startDay: 20, endMonth: 5, endDay: 20, emoji: "♉", personality: "堅実で忍耐強く、美的感覚に優れています。安定を求め、物事に着実に取り組みます。" },
  { name: "双子座", element: "風", startMonth: 5, startDay: 21, endMonth: 6, endDay: 21, emoji: "♊", personality: "知的好奇心旺盛で、コミュニケーション能力が高い。多才で適応力に富んでいます。" },
  { name: "蟹座", element: "水", startMonth: 6, startDay: 22, endMonth: 7, endDay: 22, emoji: "♋", personality: "家庭的で思いやりがあり、感受性が豊か。大切な人を守る強い愛情を持っています。" },
  { name: "獅子座", element: "火", startMonth: 7, startDay: 23, endMonth: 8, endDay: 22, emoji: "♌", personality: "華やかでカリスマ性があり、自信に満ちています。創造力豊かで、人を楽しませる才能があります。" },
  { name: "乙女座", element: "地", startMonth: 8, startDay: 23, endMonth: 9, endDay: 22, emoji: "♍", personality: "分析力に優れ、几帳面で完璧主義。実務能力が高く、細部にまで気を配ります。" },
  { name: "天秤座", element: "風", startMonth: 9, startDay: 23, endMonth: 10, endDay: 23, emoji: "♎", personality: "バランス感覚に優れ、社交的で洗練されています。公平さを大切にし、調和を重んじます。" },
  { name: "蠍座", element: "水", startMonth: 10, startDay: 24, endMonth: 11, endDay: 22, emoji: "♏", personality: "情熱的で洞察力が鋭く、一途な性格。深い感情を持ち、探究心旺盛です。" },
  { name: "射手座", element: "火", startMonth: 11, startDay: 23, endMonth: 12, endDay: 21, emoji: "♐", personality: "自由を愛し、冒険心旺盛。楽観的で哲学的な面を持ち、知識を追い求めます。" },
  { name: "山羊座", element: "地", startMonth: 12, startDay: 22, endMonth: 1, endDay: 19, emoji: "♑", personality: "野心的で責任感が強く、忍耐力があります。計画的に目標を達成する堅実なタイプです。" },
  { name: "水瓶座", element: "風", startMonth: 1, startDay: 20, endMonth: 2, endDay: 18, emoji: "♒", personality: "独創的で進歩的な考えの持ち主。個性を大切にし、革新的なアイデアを生み出します。" },
  { name: "魚座", element: "水", startMonth: 2, startDay: 19, endMonth: 3, endDay: 20, emoji: "♓", personality: "繊細で想像力豊か、共感力が高い。芸術的な才能に恵まれ、直感的に物事を感じ取ります。" },
];

/* ── 血液型データ ── */
interface BloodTypeInfo {
  type: string;
  traits: string;
  personality: string;
  bestMatch: string[];
  worstMatch: string[];
}

const BLOOD_TYPES: BloodTypeInfo[] = [
  { type: "A型", traits: "几帳面、真面目、責任感が強い", personality: "A型の人は几帳面で真面目、責任感が非常に強い性格です。ルールやマナーを大切にし、周囲への気配りができる人が多いです。計画性があり、コツコツと物事を進めるのが得意。やや心配性で繊細な面もありますが、それは相手を思いやる優しさの表れです。チームワークを重視し、和を大切にします。", bestMatch: ["A型", "O型"], worstMatch: ["B型"] },
  { type: "B型", traits: "マイペース、自由奔放、好奇心旺盛", personality: "B型の人はマイペースで自由奔放、好奇心旺盛な性格です。自分の興味のあることには集中力を発揮し、独創的なアイデアを生み出します。型にはまらない発想力があり、周囲を驚かせることも。正直で裏表がなく、ストレートな表現をするため、親しみやすい雰囲気を持っています。", bestMatch: ["B型", "AB型"], worstMatch: ["A型"] },
  { type: "O型", traits: "おおらか、リーダーシップ、社交的", personality: "O型の人はおおらかでリーダーシップがあり、社交的な性格です。大胆な行動力と決断力を持ち、目標に向かって力強く進みます。面倒見が良く、困っている人を放っておけない温かさがあります。ロマンチストな一面も持ち、情熱的に物事に取り組みます。", bestMatch: ["O型", "A型"], worstMatch: ["AB型"] },
  { type: "AB型", traits: "合理的、天才肌、ミステリアス", personality: "AB型の人は合理的で頭脳明晰、天才肌と言われることが多い性格です。クールで冷静な判断力を持ちながら、繊細で感受性豊かな面も持ち合わせています。ミステリアスな魅力があり、独特のセンスで周囲を惹きつけます。A型とB型の特徴を併せ持ち、状況に応じて柔軟に対応できます。", bestMatch: ["AB型", "B型"], worstMatch: ["O型"] },
];

/* ── 和暦変換用 ── */
const JP_ERAS = [
  { name: "令和", startYear: 2019 },
  { name: "平成", startYear: 1989 },
  { name: "昭和", startYear: 1926 },
];

/* ── 干支早見表用 年データ ── */
function getEtoIndex(year: number): number {
  return ((year - 4) % 12 + 12) % 12;
}

function getSeiza(month: number, day: number): SeizaSign | null {
  for (const sign of SEIZA_SIGNS) {
    if (sign.startMonth <= sign.endMonth) {
      if (
        (month === sign.startMonth && day >= sign.startDay) ||
        (month === sign.endMonth && day <= sign.endDay) ||
        (month > sign.startMonth && month < sign.endMonth)
      ) {
        return sign;
      }
    } else {
      if (
        (month === sign.startMonth && day >= sign.startDay) ||
        (month === sign.endMonth && day <= sign.endDay) ||
        month > sign.startMonth ||
        month < sign.endMonth
      ) {
        return sign;
      }
    }
  }
  return null;
}

/* ── 総合性格診断 ── */
function getCombinedReading(eto: EtoAnimal, blood: BloodTypeInfo): string {
  const combos: Record<string, Record<string, string>> = {
    "子": {
      "A型": "几帳面さと機転の良さを兼ね備えた堅実なタイプ。計画的に物事を進めながらも、チャンスを逃さない鋭い嗅覚があります。",
      "B型": "好奇心と社交性が合わさった自由奔放なタイプ。型にはまらない発想で、新しい道を切り開きます。",
      "O型": "リーダーシップと機転を活かし、周囲をまとめる力があります。大胆かつ繊細な行動で成功を掴みます。",
      "AB型": "知的で機転が利き、どんな状況でも冷静に対処できる万能タイプ。独特のセンスが光ります。",
    },
    "丑": {
      "A型": "真面目で忍耐強い最も堅実なタイプ。信頼度は抜群で、周囲から絶大な信頼を得ます。",
      "B型": "マイペースながらも芯が強く、自分のペースでコツコツと大きな成果を上げるタイプ。",
      "O型": "おおらかさと忍耐力が融合した頼もしいタイプ。リーダーとして安定感があります。",
      "AB型": "合理的思考と堅実さが融合。冷静な判断力で的確に物事を進めます。",
    },
    "寅": {
      "A型": "正義感と責任感が強い情熱的なリーダータイプ。計画的に大胆な行動を取ります。",
      "B型": "自由奔放で勇敢。型破りな発想と行動力で周囲を驚かせる存在です。",
      "O型": "カリスマ性とリーダーシップが最大限に発揮される生まれながらのリーダー。",
      "AB型": "知的で勇敢、戦略的に物事を進めるタイプ。冷静さと情熱を併せ持ちます。",
    },
    "卯": {
      "A型": "上品で几帳面、人間関係を大切にする調和型。芸術的センスも光ります。",
      "B型": "自由で感性豊か、独自の美学を持つクリエイティブなタイプ。",
      "O型": "社交的で温厚、人を惹きつける魅力的なタイプ。交渉力にも優れます。",
      "AB型": "知的で洗練された雰囲気を持ち、独特のセンスで周囲を魅了します。",
    },
    "辰": {
      "A型": "野心と計画性を兼ね備えた実力者。大きな目標を着実に達成します。",
      "B型": "エネルギッシュで自由、スケールの大きな夢を追いかけるタイプ。",
      "O型": "カリスマ性と行動力が最強レベル。生まれながらの大物気質です。",
      "AB型": "知性とカリスマが融合した天才肌。独自の視点で世界を変える力があります。",
    },
    "巳": {
      "A型": "知的で慎重、緻密な計画で目標を達成する策略家タイプ。",
      "B型": "直感力と好奇心が合わさった神秘的なタイプ。独自の世界観を持ちます。",
      "O型": "洞察力とリーダーシップが融合。人の心を読み取る力に長けています。",
      "AB型": "最も神秘的で知的なタイプ。深い洞察力と独創的な発想の持ち主です。",
    },
    "午": {
      "A型": "情熱的でありながら計画的。自由を愛しつつも責任をしっかり果たします。",
      "B型": "最も自由奔放で情熱的なタイプ。束縛を嫌い、自分の道をまっすぐ進みます。",
      "O型": "明るく社交的でリーダーシップのある人気者。行動力と決断力が光ります。",
      "AB型": "知的で自由、独立心の強いタイプ。クールな外見の内に熱い情熱を秘めています。",
    },
    "未": {
      "A型": "穏やかで繊細、芸術的才能に恵まれた癒し系タイプ。",
      "B型": "自由で創造的、独自の世界観を持つアーティスト気質。",
      "O型": "おおらかで思いやり深い、周囲を温かく包み込むタイプ。",
      "AB型": "感性豊かで合理的、独特の美意識を持つクリエイター。",
    },
    "申": {
      "A型": "頭脳明晰で計画的、器用に物事をこなすマルチプレイヤー。",
      "B型": "好奇心旺盛で多才、ユーモアセンス抜群の人気者。",
      "O型": "社交的で頭の回転が速い、ビジネスセンスに優れたタイプ。",
      "AB型": "天才的な頭脳と独創性を持つ知性派。何でも器用にこなします。",
    },
    "酉": {
      "A型": "几帳面で観察力鋭い完璧主義者。計画を確実に実行します。",
      "B型": "率直で自信に満ちた独自路線のタイプ。正直さが魅力です。",
      "O型": "決断力とリーダーシップのある実行力タイプ。信頼感があります。",
      "AB型": "分析力と直感を兼ね備えた知性派。冷静な判断が光ります。",
    },
    "戌": {
      "A型": "最も誠実で忠実なタイプ。責任感と正義感が人一倍強い信頼の人。",
      "B型": "正義感と自由さを併せ持つ独立心の強いタイプ。仲間思いです。",
      "O型": "おおらかで忠実、面倒見の良いリーダータイプ。周囲から慕われます。",
      "AB型": "合理的で誠実、冷静な判断力と温かい心を併せ持つバランス型。",
    },
    "亥": {
      "A型": "真面目で勇敢、目標に向かって一直線に進む努力家タイプ。",
      "B型": "自由で豪快、まっすぐな性格で周囲から愛されるタイプ。",
      "O型": "大胆で情熱的、強い意志とリーダーシップで道を切り開きます。",
      "AB型": "知的で勇敢、冷静さの中に熱い信念を秘めたタイプ。",
    },
  };
  return combos[eto.kanji]?.[blood.type] || "あなただけの特別な組み合わせです。干支と血液型の特徴が独自に融合し、ユニークな個性を生み出しています。";
}

export default function JpZodiacCalculatorPage() {
  const [inputMode, setInputMode] = useState<"western" | "japanese">("western");
  const [birthYear, setBirthYear] = useState<string>("");
  const [birthMonth, setBirthMonth] = useState<string>("");
  const [birthDay, setBirthDay] = useState<string>("");
  const [jpEra, setJpEra] = useState<string>("令和");
  const [jpEraYear, setJpEraYear] = useState<string>("");
  const [bloodType, setBloodType] = useState<string>("");
  const [currentYear, setCurrentYear] = useState<number>(2026);
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  /* ── 計算ロジック ── */
  function getWesternYear(): number | null {
    if (inputMode === "western") {
      const y = parseInt(birthYear);
      return isNaN(y) ? null : y;
    } else {
      const ey = parseInt(jpEraYear);
      if (isNaN(ey) || ey < 1) return null;
      const era = JP_ERAS.find((e) => e.name === jpEra);
      if (!era) return null;
      return era.startYear + ey - 1;
    }
  }

  function handleCalculate() {
    const year = getWesternYear();
    const month = parseInt(birthMonth);
    const day = parseInt(birthDay);
    if (!year || isNaN(month) || isNaN(day) || month < 1 || month > 12 || day < 1 || day > 31) return;
    setShowResults(true);
  }

  const westernYear = getWesternYear();
  const month = parseInt(birthMonth);
  const day = parseInt(birthDay);

  const etoIndex = westernYear ? getEtoIndex(westernYear) : null;
  const eto = etoIndex !== null ? ETO_ANIMALS[etoIndex] : null;
  const seiza = !isNaN(month) && !isNaN(day) ? getSeiza(month, day) : null;
  const blood = BLOOD_TYPES.find((b) => b.type === bloodType) || null;

  const currentYearEtoIndex = getEtoIndex(currentYear);
  const currentYearEto = ETO_ANIMALS[currentYearEtoIndex];

  /* ── 干支早見表データ（1960-2030） ── */
  const hayamiYears: { year: number; eto: EtoAnimal }[] = [];
  for (let y = 1960; y <= 2030; y++) {
    hayamiYears.push({ year: y, eto: ETO_ANIMALS[getEtoIndex(y)] });
  }

  const elementColors: Record<string, string> = {
    "火": "#ef4444",
    "地": "#a16207",
    "風": "#0ea5e9",
    "水": "#6366f1",
  };

  return (
    <>
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-sm text-[var(--primary)] hover:underline">&larr; すべてのツール</a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>
          干支・星座・血液型占い — あなたの性格診断
        </h1>
        <p style={{ color: "var(--muted)" }} className="mb-8">
          生年月日と血液型を入力するだけで、干支（十二支）・星座・血液型の3つの角度からあなたの性格を総合診断します。相性チャートや干支早見表も搭載しています。
        </p>

        {/* ── 今年の干支 ── */}
        <div className="result-card mb-8 text-center">
          <p className="text-lg font-bold" style={{ color: "var(--foreground)" }}>
            {currentYear}年は{currentYearEto.emoji}{currentYearEto.kanji}年（{currentYearEto.reading}どし）です
          </p>
          <p style={{ color: "var(--muted)" }} className="text-sm mt-1">
            {currentYearEto.animal}の年 — {currentYearEto.personality.slice(0, 40)}...
          </p>
        </div>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* ── 入力フォーム ── */}
        <div className="tool-card mb-8">
          <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>生年月日を入力</h2>

          {/* 入力モード切替 */}
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setInputMode("western")}
              className={`px-4 py-2 rounded text-sm font-medium ${inputMode === "western" ? "bg-[var(--primary)] text-white" : "bg-[var(--muted-bg)]"}`}
            >
              西暦入力
            </button>
            <button
              onClick={() => setInputMode("japanese")}
              className={`px-4 py-2 rounded text-sm font-medium ${inputMode === "japanese" ? "bg-[var(--primary)] text-white" : "bg-[var(--muted-bg)]"}`}
            >
              和暦入力
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              {inputMode === "western" ? (
                <div>
                  <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>西暦（年）</label>
                  <input
                    type="number"
                    value={birthYear}
                    onChange={(e) => { setBirthYear(e.target.value); setShowResults(false); }}
                    className="input-field"
                    placeholder="例：1990"
                    min="1900"
                    max={currentYear}
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>和暦</label>
                  <div className="flex gap-2">
                    <select
                      value={jpEra}
                      onChange={(e) => { setJpEra(e.target.value); setShowResults(false); }}
                      className="input-field"
                    >
                      {JP_ERAS.map((era) => (
                        <option key={era.name} value={era.name}>{era.name}</option>
                      ))}
                    </select>
                    <input
                      type="number"
                      value={jpEraYear}
                      onChange={(e) => { setJpEraYear(e.target.value); setShowResults(false); }}
                      className="input-field"
                      placeholder="年"
                      min="1"
                    />
                    <span className="flex items-center text-sm" style={{ color: "var(--muted)" }}>年</span>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 mt-4">
                <div>
                  <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>月</label>
                  <select
                    value={birthMonth}
                    onChange={(e) => { setBirthMonth(e.target.value); setShowResults(false); }}
                    className="input-field"
                  >
                    <option value="">選択</option>
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                      <option key={m} value={String(m)}>{m}月</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>日</label>
                  <select
                    value={birthDay}
                    onChange={(e) => { setBirthDay(e.target.value); setShowResults(false); }}
                    className="input-field"
                  >
                    <option value="">選択</option>
                    {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                      <option key={d} value={String(d)}>{d}日</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>血液型</label>
              <div className="grid grid-cols-2 gap-2">
                {["A型", "B型", "O型", "AB型"].map((bt) => (
                  <button
                    key={bt}
                    onClick={() => { setBloodType(bt); setShowResults(false); }}
                    className={`px-4 py-3 rounded-lg text-sm font-bold border-2 transition-all ${
                      bloodType === bt
                        ? "bg-[var(--primary)] text-white border-[var(--primary)]"
                        : "bg-[var(--muted-bg)] border-transparent hover:border-[var(--primary)]"
                    }`}
                  >
                    {bt}
                  </button>
                ))}
              </div>
              {westernYear && inputMode === "japanese" && (
                <p className="text-sm mt-3" style={{ color: "var(--muted)" }}>
                  西暦換算: {westernYear}年
                </p>
              )}
            </div>
          </div>

          <button onClick={handleCalculate} className="btn-primary mt-6 w-full">
            占い結果を見る
          </button>
        </div>

        {/* ── 診断結果 ── */}
        {showResults && eto && seiza && (
          <div className="space-y-6 mb-8">
            {/* 干支結果 */}
            <div className="result-card">
              <h3 className="text-lg font-bold mb-3" style={{ color: "var(--foreground)" }}>🐉 あなたの干支（十二支）</h3>
              <div className="text-center mb-4">
                <span className="text-6xl">{eto.emoji}</span>
                <p className="text-2xl font-extrabold mt-2" style={{ color: "var(--foreground)" }}>
                  {eto.kanji}（{eto.reading}）— {eto.animal}
                </p>
                <p className="text-sm" style={{ color: "var(--muted)" }}>
                  {westernYear}年生まれ
                </p>
              </div>
              <p style={{ color: "var(--foreground)" }} className="mb-4">{eto.personality}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3 rounded-lg" style={{ background: "rgba(34,197,94,0.1)" }}>
                  <p className="text-sm font-bold mb-1" style={{ color: "#16a34a" }}>相性が良い干支</p>
                  <p style={{ color: "var(--foreground)" }}>
                    {eto.bestMatch.map((i) => `${ETO_ANIMALS[i].emoji}${ETO_ANIMALS[i].kanji}（${ETO_ANIMALS[i].reading}）`).join("、")}
                  </p>
                </div>
                <div className="p-3 rounded-lg" style={{ background: "rgba(239,68,68,0.1)" }}>
                  <p className="text-sm font-bold mb-1" style={{ color: "#dc2626" }}>相性に注意</p>
                  <p style={{ color: "var(--foreground)" }}>
                    {eto.worstMatch.map((i) => `${ETO_ANIMALS[i].emoji}${ETO_ANIMALS[i].kanji}（${ETO_ANIMALS[i].reading}）`).join("、")}
                  </p>
                </div>
              </div>
            </div>

            {/* 星座結果 */}
            <div className="result-card">
              <h3 className="text-lg font-bold mb-3" style={{ color: "var(--foreground)" }}>⭐ あなたの星座</h3>
              <div className="text-center mb-4">
                <span className="text-5xl">{seiza.emoji}</span>
                <p className="text-2xl font-extrabold mt-2" style={{ color: "var(--foreground)" }}>{seiza.name}</p>
                <p className="text-sm mt-1">
                  <span
                    className="inline-block px-2 py-1 rounded-full text-white text-xs font-bold"
                    style={{ backgroundColor: elementColors[seiza.element] || "#666" }}
                  >
                    {seiza.element}のエレメント
                  </span>
                </p>
              </div>
              <p style={{ color: "var(--foreground)" }}>{seiza.personality}</p>
            </div>

            {/* 血液型結果 */}
            {blood && (
              <div className="result-card">
                <h3 className="text-lg font-bold mb-3" style={{ color: "var(--foreground)" }}>🩸 血液型性格診断</h3>
                <div className="text-center mb-4">
                  <p className="text-3xl font-extrabold" style={{ color: "var(--foreground)" }}>{blood.type}</p>
                  <p className="text-sm font-medium mt-1" style={{ color: "var(--muted)" }}>{blood.traits}</p>
                </div>
                <p style={{ color: "var(--foreground)" }} className="mb-4">{blood.personality}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-3 rounded-lg" style={{ background: "rgba(34,197,94,0.1)" }}>
                    <p className="text-sm font-bold mb-1" style={{ color: "#16a34a" }}>相性が良い血液型</p>
                    <p style={{ color: "var(--foreground)" }}>{blood.bestMatch.join("、")}</p>
                  </div>
                  <div className="p-3 rounded-lg" style={{ background: "rgba(239,68,68,0.1)" }}>
                    <p className="text-sm font-bold mb-1" style={{ color: "#dc2626" }}>相性に注意</p>
                    <p style={{ color: "var(--foreground)" }}>{blood.worstMatch.join("、")}</p>
                  </div>
                </div>
              </div>
            )}

            {/* 総合診断 */}
            {blood && (
              <div className="result-card" style={{ background: "linear-gradient(135deg, rgba(99,102,241,0.05), rgba(236,72,153,0.05))" }}>
                <h3 className="text-lg font-bold mb-3" style={{ color: "var(--foreground)" }}>🔮 総合性格診断</h3>
                <p className="text-center text-sm mb-2" style={{ color: "var(--muted)" }}>
                  {eto.emoji}{eto.kanji}年 × {seiza.emoji}{seiza.name} × {blood.type}
                </p>
                <p style={{ color: "var(--foreground)" }} className="text-lg leading-relaxed">
                  {getCombinedReading(eto, blood)}
                </p>
              </div>
            )}
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* ── 干支早見表 ── */}
        <div className="tool-card mb-8">
          <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>📋 干支早見表（1960年〜2030年）</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr>
                  <th className="p-2 text-left border-b-2 border-[var(--border)]" style={{ color: "var(--foreground)" }}>西暦</th>
                  <th className="p-2 text-left border-b-2 border-[var(--border)]" style={{ color: "var(--foreground)" }}>干支</th>
                  <th className="p-2 text-left border-b-2 border-[var(--border)]" style={{ color: "var(--foreground)" }}>読み</th>
                  <th className="p-2 text-left border-b-2 border-[var(--border)]" style={{ color: "var(--foreground)" }}>動物</th>
                </tr>
              </thead>
              <tbody>
                {hayamiYears.map(({ year, eto: e }) => (
                  <tr
                    key={year}
                    className={`border-b border-[var(--border)] ${year === currentYear ? "font-bold" : ""}`}
                    style={{
                      background: year === currentYear ? "rgba(99,102,241,0.08)" : westernYear === year ? "rgba(236,72,153,0.08)" : "transparent",
                    }}
                  >
                    <td className="p-2" style={{ color: "var(--foreground)" }}>
                      {year}年{year === currentYear ? "（今年）" : ""}
                    </td>
                    <td className="p-2" style={{ color: "var(--foreground)" }}>
                      {e.emoji} {e.kanji}
                    </td>
                    <td className="p-2" style={{ color: "var(--muted)" }}>{e.reading}どし</td>
                    <td className="p-2" style={{ color: "var(--muted)" }}>{e.animal}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── 血液型相性チャート ── */}
        <div className="tool-card mb-8">
          <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>💉 血液型相性チャート</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse text-center">
              <thead>
                <tr>
                  <th className="p-2 border-b-2 border-[var(--border)]" style={{ color: "var(--foreground)" }}></th>
                  <th className="p-2 border-b-2 border-[var(--border)]" style={{ color: "var(--foreground)" }}>A型</th>
                  <th className="p-2 border-b-2 border-[var(--border)]" style={{ color: "var(--foreground)" }}>B型</th>
                  <th className="p-2 border-b-2 border-[var(--border)]" style={{ color: "var(--foreground)" }}>O型</th>
                  <th className="p-2 border-b-2 border-[var(--border)]" style={{ color: "var(--foreground)" }}>AB型</th>
                </tr>
              </thead>
              <tbody>
                {BLOOD_TYPES.map((bt) => (
                  <tr key={bt.type} className="border-b border-[var(--border)]">
                    <td className="p-2 font-bold" style={{ color: "var(--foreground)" }}>{bt.type}</td>
                    {["A型", "B型", "O型", "AB型"].map((other) => {
                      const isBest = bt.bestMatch.includes(other);
                      const isWorst = bt.worstMatch.includes(other);
                      return (
                        <td key={other} className="p-2">
                          {isBest ? (
                            <span className="text-green-500 font-bold" title="相性◎">◎</span>
                          ) : isWorst ? (
                            <span className="text-red-500 font-bold" title="相性△">△</span>
                          ) : (
                            <span style={{ color: "var(--muted)" }} title="相性○">○</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs mt-2" style={{ color: "var(--muted)" }}>◎=相性抜群 ○=普通 △=要注意</p>
        </div>

        {/* ── 干支相性チャート ── */}
        <div className="tool-card mb-8">
          <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>🐉 干支（十二支）相性チャート</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {ETO_ANIMALS.map((animal, idx) => (
              <div key={idx} className="p-3 rounded-lg border border-[var(--border)]">
                <p className="text-center text-2xl mb-1">{animal.emoji}</p>
                <p className="text-center font-bold text-sm" style={{ color: "var(--foreground)" }}>
                  {animal.kanji}（{animal.reading}）
                </p>
                <div className="mt-2 text-xs">
                  <p style={{ color: "#16a34a" }}>
                    ◎ {animal.bestMatch.map((i) => ETO_ANIMALS[i].kanji).join("・")}
                  </p>
                  <p style={{ color: "#dc2626" }}>
                    △ {animal.worstMatch.map((i) => ETO_ANIMALS[i].kanji).join("・")}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* ── SEOコンテンツ（400語以上の日本語） ── */}
        <div className="seo-content tool-card">
          <h2>干支（十二支）とは？</h2>
          <p>
            干支（えと）は、中国を起源とする暦法で用いられる12種の動物を使った年の数え方です。正式には「十干十二支」（じっかんじゅうにし）と呼ばれ、
            十干（甲・乙・丙・丁・戊・己・庚・辛・壬・癸）と十二支（子・丑・寅・卯・辰・巳・午・未・申・酉・戌・亥）を組み合わせた60年周期のシステムです。
            一般的には十二支だけを「干支」と呼ぶことが多く、子（ネズミ）、丑（ウシ）、寅（トラ）、卯（ウサギ）、辰（タツ/龍）、巳（ヘビ）、午（ウマ）、
            未（ヒツジ）、申（サル）、酉（トリ）、戌（イヌ）、亥（イノシシ）の12匹の動物が12年で一巡します。
          </p>

          <h2>干支の歴史と文化</h2>
          <p>
            干支の起源は紀元前1600年頃の中国・殷（商）王朝にまで遡ります。当初は日にちを数えるために使われていましたが、後に年を数える手段としても採用されました。
            日本には6世紀頃に仏教と共に伝来し、以来1400年以上にわたって日本文化に深く根付いています。年賀状に干支の動物が描かれたり、
            「丙午（ひのえうま）」の年に出生率が下がるなど、現代の日本人の生活にも大きな影響を与えています。
            干支は生まれ年によって決まり、その人の性格や運勢を占うために古くから用いられてきました。各動物にはそれぞれ固有の性格特性が割り当てられており、
            中国や日本をはじめとするアジア各国で今も親しまれています。
          </p>

          <h2>血液型占いの文化</h2>
          <p>
            血液型による性格診断は、日本独特の文化現象です。1970年代に能見正比古氏の著書「血液型でわかる相性」が大ヒットして以来、
            日本では血液型性格診断が爆発的に普及しました。A型は几帳面で真面目、B型はマイペースで自由奔放、O型はおおらかでリーダーシップがあり、
            AB型は合理的で天才肌と言われています。科学的根拠については議論がありますが、日本では自己紹介の際に血液型を聞くことも珍しくなく、
            テレビ番組や雑誌でも血液型特集が頻繁に組まれるほど、日常に浸透した文化となっています。
            また、血液型による相性診断も非常に人気があり、恋愛や友人関係の参考にされることが多いです。
            A型とO型、B型とAB型の組み合わせが良いとされるなど、様々な相性パターンが広く知られています。
          </p>

          <h2>星座（十二宮）の基本</h2>
          <p>
            西洋占星術における12星座は、太陽が黄道上を移動する際に通過する12の星座（黄道十二宮）に基づいています。
            牡羊座・牡牛座・双子座・蟹座・獅子座・乙女座・天秤座・蠍座・射手座・山羊座・水瓶座・魚座の12種類があり、
            それぞれが火・地・風・水の4つのエレメントに分類されます。火のエレメント（牡羊座・獅子座・射手座）は情熱的で活動的、
            地のエレメント（牡牛座・乙女座・山羊座）は堅実で現実的、風のエレメント（双子座・天秤座・水瓶座）は知的で社交的、
            水のエレメント（蟹座・蠍座・魚座）は感情豊かで直感的とされています。
            日本では雑誌やテレビの「今日の星座占い」が日常的に楽しまれており、朝のニュース番組でも毎日星座占いが紹介されています。
          </p>

          <h2>干支・星座・血液型の組み合わせ占い</h2>
          <p>
            東洋の干支占いと西洋の星座占い、そして日本独自の血液型占いを組み合わせることで、より多角的で詳細な性格診断が可能になります。
            例えば、同じ子年生まれでも、A型で蟹座の人と、O型で獅子座の人では大きく性格が異なります。
            この3つの占いを組み合わせた総合診断は、自分自身の新たな一面を発見するきっかけになるかもしれません。
            当ツールでは、干支早見表で過去から未来までの干支を一覧で確認でき、さらに血液型相性チャートや干支の相性も簡単にチェックできます。
            ぜひ家族や友人の生年月日でも試してみてください。意外な性格の一致や、相性の良さに驚くかもしれません。
          </p>
        </div>
      </div>

      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: "干支・星座・血液型占い",
            description: META.description,
            url: `${SITE_URL}/tools/jp-zodiac-calculator`,
            applicationCategory: "EntertainmentApplication",
            operatingSystem: "Any",
            inLanguage: "ja",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          }),
        }}
      />
    </>
  );
}
