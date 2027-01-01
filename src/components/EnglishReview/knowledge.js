/**
 * 知识点大类映射：原始 550 个细标签合并成约 22 个大类，方便孩子多选。
 * 原始标签仍保留在题数据里，这里只做展示与抽题映射。
 */

export const KNOWLEDGE_CATEGORY_RULES = [
  ["表格/海报/图片信息", /表格|海报|图片信息|思维导图/],
  ["发音与音标", /发音|音标|同音词|不发音|辅音丛/],
  ["完形与语境理解", /完形|上下文理解|语境理解/],
  ["情景交际与对话", /情景交际|补全对话|对话|问答配对|应答配对|就医|交际用语/],
  ["阅读理解", /阅读|细节|信息提取|段落标题|判断正误|回答问题/],
  ["比较级与最高级", /比较级|最高级|as\.\.\.as|less\/fewer|less的|more than|much修饰/],
  ["时态", /一般现在时|一般过去时|一般将来时|现在进行时|将来时|be going to|客观真理|^will$|will意志|will的否定/],
  ["疑问句与句型转换", /疑问句|特殊疑问|提问|否定句|祈使句|感叹句|连词成句|because答句/],
  [
    "词形变化与派生",
    /词形变化|派生|词性转换|副词构成|China-Chinese|child-children|create-creative|invent-invention|quiet-quietly|use-useful|win-winner|-ing与-ed|amazed|amazing与|interested|interesting|careless\/careful|hard\/hardly|hard与hardly|sleepy/,
  ],
  ["名词单复数与代词", /名词复数|单复数|不可数名词|名词所有格|代词/],
  [
    "动词形式与非谓语",
    /动名词|不定式|现在分词|过去分词|动词过去式|动词不规则|不规则动词|动词原形|动词第三人称|第三人称单数|break的过去式|discover过去式|被动语态/,
  ],
  ["介词与冠词", /介词|冠词|定冠词/],
  ["情态动词与主谓一致", /情态动词|主谓一致|should|can的用法|can疑问|系动词|be动词|感官动词/],
  ["形容词与副词", /形容词|副词|复合形容词|hard-working/],
  ["词性分类", /词性分类|词汇分类|词性：/],
  [
    "数量与限定词",
    /a few|a little|a lot|lots of|many\/much|some\/any|some与any|another|other的|many other|both的|all的|any的|序数词|年龄表达|票价|thousands of|one\.\.\.the other|less|little的|little比较/,
  ],
  ["连词与从句", /连词|if条件句|while\+doing/],
  [
    "常用句型结构",
    /固定句型|It is\+|It's|here be|here倒装|there be|one of|too\.\.\.to|too much|how to do|疑问词\+不定式|how提问|What\.\.\.be like|keep\+|make\+|make sb|help sb|see sb|watch sb|spend|like doing|love doing|forget to do|need to|need的|use to do|used to|use\.\.\.to|would like|try one's best|in one's opinion|部分否定|or连接/,
  ],
  ["拼写与看图填空", /看图写词|首字母填空/],
  ["写作", /写作|开放题/],
  ["词汇运用与固定搭配", /词汇运用|固定搭配|短语|选词填空|动词搭配|动词辨析|动词词义|名词词义|反义词|辨析|的用法|前缀/],
  [
    "主题词汇与话题",
    /词汇|环保|垃圾分类|科学家|张仲景|钱学森|达尔文|航天|火车|森林|雨天|图书馆|日常活动|学科与梦想|护眼|3Rs|节水|植物|动物|疾病|社团|家电|园艺|花卉|职业|竞赛|地域|地名|地点|时间|身体部位|传统|健康|发明|电脑|海洋|地球|team合作/,
  ],
];

export const FALLBACK_CATEGORY = "词汇运用与固定搭配";

export const KNOWLEDGE_CATEGORIES = [
  ...new Set([...KNOWLEDGE_CATEGORY_RULES.map(([c]) => c), FALLBACK_CATEGORY]),
];

export function knowledgeCategory(raw) {
  for (const [category, pattern] of KNOWLEDGE_CATEGORY_RULES) {
    if (pattern.test(raw)) return category;
  }
  return FALLBACK_CATEGORY;
}

export function questionCategories(knowledgePoints) {
  return new Set((knowledgePoints || []).map(knowledgeCategory));
}
