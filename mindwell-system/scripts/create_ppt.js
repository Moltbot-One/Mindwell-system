const pptxgen = require("pptxgenjs");

let pres = new pptxgen();
pres.layout = 'LAYOUT_16x9';
pres.author = 'MindWell Team';
pres.title = '心理健康评估与行动能力分析辅助支持系统';

// ============================================================
// SLIDE DIMENSIONS - DECLARE FIRST, USE EVERYWHERE
// ============================================================
const SLIDE_W = 10;
const SLIDE_H = 5.625;

// Define safe content area (with margins)
const MARGIN = 0.5;
const CONTENT_X = MARGIN;
const CONTENT_Y = MARGIN;
const CONTENT_W = SLIDE_W - (2 * MARGIN);  // 9 inches
const CONTENT_H = SLIDE_H - (2 * MARGIN);  // 4.625 inches

const CENTER_X = SLIDE_W / 2;
const CENTER_Y = SLIDE_H / 2;

// ============================================================
// COLOR PALETTE - Teal Trust theme for wellness
// ============================================================
const COLORS = {
  primary: '0D6E6E',      // Deep teal
  secondary: '14A3A3',    // Lighter teal
  accent: '20B2AA',       // Light sea green
  light: 'E8F6F6',        // Very light teal
  background: 'F5FAFA',   // Background
  text: '1F4E4E',         // Dark teal text
  white: 'FFFFFF',
  dark: '0A4A4A',         // Darker for emphasis
  muted: '5A8A8A'         // Muted text
};

// ============================================================
// CONTAINER SYSTEM WITH TEXT OVERFLOW PROTECTION - REQUIRED
// ============================================================
function createVirtualNode(type, data, parentX = 0, parentY = 0) {
  const opts = data.opts || {};
  const node = {
    type, data,
    absX: parentX + (opts.x || 0),
    absY: parentY + (opts.y || 0),
    w: opts.w || 0, h: opts.h || 0,
    children: []
  };
  node.addShape = function(shapeType, opts = {}) {
    const child = createVirtualNode('shape', { shapeType, opts }, node.absX, node.absY);
    node.children.push(child);
    return child;
  };
  node.addText = function(text, opts = {}) {
    const safeOpts = { fit: "shrink", ...opts };
    const bulletRe = /^(?:[\u2022\u2023\u25E6\u2043\u2219\u00B7\u25CF\u25CB\u2013\u2014]\s*|\-\s+)/;
    if (Array.isArray(text)) {
      text = text.map(item => {
        if (item && item.options && item.options.bullet && typeof item.text === 'string') {
          return { ...item, text: item.text.replace(bulletRe, '') };
        }
        return item;
      });
    }
    const child = createVirtualNode('text', { text, opts: safeOpts }, node.absX, node.absY);
    node.children.push(child);
    return child;
  };
  node.addImage = function(opts = {}) {
    const child = createVirtualNode('image', { opts }, node.absX, node.absY);
    node.children.push(child);
    return child;
  };
  node.addTable = function(tableData, opts = {}) {
    const child = createVirtualNode('table', { tableData, opts }, node.absX, node.absY);
    node.children.push(child);
    return child;
  };
  return node;
}

function flattenNode(node, realSlide, pres) {
  const absOpts = { ...node.data.opts, x: node.absX, y: node.absY };
  if (node.type === 'shape') realSlide.addShape(node.data.shapeType, absOpts);
  else if (node.type === 'text') realSlide.addText(node.data.text, absOpts);
  else if (node.type === 'image') realSlide.addImage(absOpts);
  else if (node.type === 'table') realSlide.addTable(node.data.tableData, absOpts);
  node.children.forEach(child => flattenNode(child, realSlide, pres));
}

const originalAddSlide = pres.addSlide.bind(pres);
pres.addSlide = function(options) {
  const realSlide = originalAddSlide(options);
  const virtualSlide = {
    children: [],
    _realSlide: realSlide,
    set background(val) { realSlide.background = val; },
    get background() { return realSlide.background; },
    addShape: function(shapeType, opts = {}) {
      const node = createVirtualNode('shape', { shapeType, opts }, 0, 0);
      this.children.push(node);
      return node;
    },
    addText: function(text, opts = {}) {
      const safeOpts = { fit: "shrink", ...opts };
      const node = createVirtualNode('text', { text, opts: safeOpts }, 0, 0);
      this.children.push(node);
      return node;
    },
    addImage: function(opts = {}) {
      const node = createVirtualNode('image', { opts }, 0, 0);
      this.children.push(node);
      return node;
    },
    addTable: function(tableData, opts = {}) {
      const node = createVirtualNode('table', { tableData, opts }, 0, 0);
      this.children.push(node);
      return node;
    },
    addChart: function(chartType, data, opts = {}) {
      realSlide.addChart(chartType, data, opts);
    },
    render: function() {
      this.children.forEach(child => flattenNode(child, realSlide, pres));
    }
  };
  return virtualSlide;
};

// ============================================================
// SLIDE 1: COVER PAGE
// ============================================================
let slide1 = pres.addSlide();
slide1.background = { color: COLORS.primary };

// Decorative circles - adjusted to stay within bounds
slide1.addShape(pres.shapes.OVAL, {
  x: -0.3, y: -0.3, w: 2, h: 2,
  fill: { color: COLORS.secondary, transparency: 60 }
});
slide1.addShape(pres.shapes.OVAL, {
  x: 8.8, y: 4.2, w: 2, h: 2,
  fill: { color: COLORS.secondary, transparency: 60 }
});

// Main title
slide1.addText("心理健康评估与行动能力分析\n辅助支持系统", {
  x: 0.5, y: 1.5, w: 9, h: 2,
  fontSize: 36, fontFace: "Microsoft YaHei", bold: true,
  color: COLORS.white, align: "center", valign: "middle"
});

// Subtitle
slide1.addText("MindWell - 专业级心理健康服务与行动能力评估平台", {
  x: 0.5, y: 3.6, w: 9, h: 0.6,
  fontSize: 18, fontFace: "Microsoft YaHei",
  color: COLORS.light, align: "center"
});

// Bottom tagline
slide1.addText("普惠 · 专业 · 智能 · 关怀", {
  x: 0.5, y: 4.8, w: 9, h: 0.5,
  fontSize: 14, fontFace: "Microsoft YaHei",
  color: COLORS.light, align: "center", charSpacing: 2
});

slide1.render();

// ============================================================
// SLIDE 2: TABLE OF CONTENTS
// ============================================================
let slide2 = pres.addSlide();
slide2.background = { color: COLORS.background };

// Header bar
slide2.addShape(pres.shapes.RECTANGLE, {
  x: 0, y: 0, w: 10, h: 1.1,
  fill: { color: COLORS.primary }
});

slide2.addText("目录 CONTENTS", {
  x: 0.5, y: 0.3, w: 9, h: 0.6,
  fontSize: 24, fontFace: "Microsoft YaHei", bold: true,
  color: COLORS.white
});

// Content items in 2 columns
const tocItems = [
  { num: "01", title: "系统概述" },
  { num: "02", title: "核心价值" },
  { num: "03", title: "功能架构" },
  { num: "04", title: "心理健康评估" },
  { num: "05", title: "行动能力分析" },
  { num: "06", title: "智能报告" },
  { num: "07", title: "知识库服务" },
  { num: "08", title: "无障碍设计" },
  { num: "09", title: "技术架构" },
  { num: "10", title: "合作支持" }
];

// Left column
for (let i = 0; i < 5; i++) {
  const item = tocItems[i];
  const y = 1.4 + i * 0.75;
  
  slide2.addShape(pres.shapes.OVAL, {
    x: 0.8, y: y + 0.1, w: 0.5, h: 0.5,
    fill: { color: COLORS.primary }
  });
  slide2.addText(item.num, {
    x: 0.8, y: y + 0.1, w: 0.5, h: 0.5,
    fontSize: 12, fontFace: "Arial", bold: true,
    color: COLORS.white, align: "center", valign: "middle"
  });
  slide2.addText(item.title, {
    x: 1.5, y: y, w: 3, h: 0.7,
    fontSize: 16, fontFace: "Microsoft YaHei",
    color: COLORS.text, valign: "middle"
  });
}

// Right column
for (let i = 5; i < 10; i++) {
  const item = tocItems[i];
  const y = 1.4 + (i - 5) * 0.75;
  
  slide2.addShape(pres.shapes.OVAL, {
    x: 5.3, y: y + 0.1, w: 0.5, h: 0.5,
    fill: { color: COLORS.primary }
  });
  slide2.addText(item.num, {
    x: 5.3, y: y + 0.1, w: 0.5, h: 0.5,
    fontSize: 12, fontFace: "Arial", bold: true,
    color: COLORS.white, align: "center", valign: "middle"
  });
  slide2.addText(item.title, {
    x: 6, y: y, w: 3, h: 0.7,
    fontSize: 16, fontFace: "Microsoft YaHei",
    color: COLORS.text, valign: "middle"
  });
}

slide2.render();

// ============================================================
// SLIDE 3: SYSTEM OVERVIEW
// ============================================================
let slide3 = pres.addSlide();
slide3.background = { color: COLORS.background };

// Header
slide3.addShape(pres.shapes.RECTANGLE, {
  x: 0, y: 0, w: 10, h: 1.1,
  fill: { color: COLORS.primary }
});
slide3.addText("01  系统概述", {
  x: 0.5, y: 0.3, w: 9, h: 0.6,
  fontSize: 24, fontFace: "Microsoft YaHei", bold: true,
  color: COLORS.white
});

// Main content area with cards
const cardW = 2.8;
const cardH = 1.8;
const cardY = 1.4;
const cardGap = 0.3;

const overviewCards = [
  { title: "产品定位", content: "面向全人群的专业级心理健康服务与行动能力评估平台", icon: "◆" },
  { title: "服务人群", content: "普通人群\n老年人群\n残障人士\n慢性病患者", icon: "◇" },
  { title: "核心场景", content: "心理健康评估\n行动能力分析\n知识科普\n智能辅助", icon: "○" }
];

overviewCards.forEach((card, i) => {
  const cardX = 0.7 + i * (cardW + cardGap);
  
  // Card background
  slide3.addShape(pres.shapes.RECTANGLE, {
    x: cardX, y: cardY, w: cardW, h: cardH,
    fill: { color: COLORS.white },
    shadow: { type: "outer", blur: 8, offset: 2, color: "000000", opacity: 0.1 }
  });
  
  // Left accent bar
  slide3.addShape(pres.shapes.RECTANGLE, {
    x: cardX, y: cardY, w: 0.08, h: cardH,
    fill: { color: COLORS.primary }
  });
  
  // Title
  slide3.addText(card.title, {
    x: cardX + 0.25, y: cardY + 0.2, w: cardW - 0.4, h: 0.5,
    fontSize: 16, fontFace: "Microsoft YaHei", bold: true,
    color: COLORS.primary
  });
  
  // Content
  slide3.addText(card.content, {
    x: cardX + 0.25, y: cardY + 0.7, w: cardW - 0.4, h: cardH - 0.9,
    fontSize: 12, fontFace: "Microsoft YaHei",
    color: COLORS.text, valign: "top"
  });
});

// Bottom description
slide3.addShape(pres.shapes.RECTANGLE, {
  x: 0.7, y: 3.45, w: 8.6, h: 1.7,
  fill: { color: COLORS.light }
});

slide3.addText("系统旨在打破心理健康服务的时间和空间限制，让每一位用户都能便捷获取专业、可靠的心理健康评估和行动能力分析服务。", {
  x: 1, y: 3.6, w: 8, h: 0.5,
  fontSize: 13, fontFace: "Microsoft YaHei",
  color: COLORS.text
});

slide3.addText([
  { text: "• 集成了国内外权威心理健康量表（PHQ-9、GAD-7、MMSE等）", options: { breakLine: true } },
  { text: "• 采用科学严谨的评分算法和循证医学建议", options: { breakLine: true } },
  { text: "• 运用人工智能技术提供精准分析和个性化建议" }
], {
  x: 1, y: 4.1, w: 8, h: 0.9,
  fontSize: 11, fontFace: "Microsoft YaHei",
  color: COLORS.muted
});

slide3.render();

// ============================================================
// SLIDE 4: CORE VALUE PROPOSITION
// ============================================================
let slide4 = pres.addSlide();
slide4.background = { color: COLORS.background };

// Header
slide4.addShape(pres.shapes.RECTANGLE, {
  x: 0, y: 0, w: 10, h: 1.1,
  fill: { color: COLORS.primary }
});
slide4.addText("02  核心价值", {
  x: 0.5, y: 0.3, w: 9, h: 0.6,
  fontSize: 24, fontFace: "Microsoft YaHei", bold: true,
  color: COLORS.white
});

// Four value pillars
const values = [
  { title: "专业性", desc: "权威量表\n标准算法\n循证建议", color: COLORS.primary },
  { title: "便捷性", desc: "7×24在线\n即时反馈\n操作简单", color: COLORS.secondary },
  { title: "智能性", desc: "AI分析\n个性推荐\n风险预警", color: COLORS.accent },
  { title: "包容性", desc: "无障碍设计\n特殊人群适配\n多端支持", color: COLORS.dark }
];

const pillarW = 2.1;
const pillarH = 3.5;
const pillarStartX = 0.7;
const pillarGap = 0.25;

values.forEach((val, i) => {
  const pillarX = pillarStartX + i * (pillarW + pillarGap);
  
  // Pillar background
  slide4.addShape(pres.shapes.RECTANGLE, {
    x: pillarX, y: 1.3, w: pillarW, h: pillarH,
    fill: { color: val.color }
  });
  
  // Title
  slide4.addText(val.title, {
    x: pillarX, y: 1.5, w: pillarW, h: 0.8,
    fontSize: 22, fontFace: "Microsoft YaHei", bold: true,
    color: COLORS.white, align: "center"
  });
  
  // Decorative line
  slide4.addShape(pres.shapes.RECTANGLE, {
    x: pillarX + 0.5, y: 2.4, w: pillarW - 1, h: 0.03,
    fill: { color: COLORS.white, transparency: 50 }
  });
  
  // Description
  slide4.addText(val.desc, {
    x: pillarX, y: 2.6, w: pillarW, h: 2,
    fontSize: 14, fontFace: "Microsoft YaHei",
    color: COLORS.white, align: "center", valign: "top"
  });
});

slide4.render();

// ============================================================
// SLIDE 5: FUNCTIONAL ARCHITECTURE
// ============================================================
let slide5 = pres.addSlide();
slide5.background = { color: COLORS.background };

// Header
slide5.addShape(pres.shapes.RECTANGLE, {
  x: 0, y: 0, w: 10, h: 1.1,
  fill: { color: COLORS.primary }
});
slide5.addText("03  功能架构", {
  x: 0.5, y: 0.3, w: 9, h: 0.6,
  fontSize: 24, fontFace: "Microsoft YaHei", bold: true,
  color: COLORS.white
});

// Architecture diagram - layered (adjusted heights)
const layerH = 0.9;
const layerW = 8.6;
const layerX = 0.7;
const layers = [
  { name: "用户触达层", items: ["Web端", "移动APP", "微信小程序", "第三方集成"], color: COLORS.light },
  { name: "核心功能层", items: ["心理健康评估", "行动能力分析", "报告生成", "知识库服务"], color: COLORS.secondary },
  { name: "智能服务层", items: ["AI推理引擎", "风险预警", "个性化推荐", "智能问答"], color: COLORS.accent },
  { name: "数据支撑层", items: ["评估数据库", "用户档案", "知识图谱", "分析模型"], color: COLORS.primary }
];

layers.forEach((layer, i) => {
  const layerY = 1.25 + i * (layerH + 0.12);
  
  // Layer background
  slide5.addShape(pres.shapes.RECTANGLE, {
    x: layerX, y: layerY, w: layerW, h: layerH,
    fill: { color: layer.color }
  });
  
  // Layer name
  slide5.addText(layer.name, {
    x: layerX + 0.15, y: layerY, w: 1.6, h: layerH,
    fontSize: 11, fontFace: "Microsoft YaHei", bold: true,
    color: i < 2 ? COLORS.text : COLORS.white, valign: "middle"
  });
  
  // Items
  const itemW = 1.6;
  const itemGap = 0.1;
  layer.items.forEach((item, j) => {
    const itemX = layerX + 1.9 + j * (itemW + itemGap);
    slide5.addShape(pres.shapes.RECTANGLE, {
      x: itemX, y: layerY + 0.1, w: itemW, h: layerH - 0.2,
      fill: { color: COLORS.white, transparency: i % 2 === 0 ? 0 : 30 }
    });
    slide5.addText(item, {
      x: itemX, y: layerY, w: itemW, h: layerH,
      fontSize: 9, fontFace: "Microsoft YaHei",
      color: i < 2 ? COLORS.text : COLORS.white, align: "center", valign: "middle"
    });
  });
});

slide5.render();

// ============================================================
// SLIDE 6: MENTAL HEALTH ASSESSMENT
// ============================================================
let slide6 = pres.addSlide();
slide6.background = { color: COLORS.background };

// Header
slide6.addShape(pres.shapes.RECTANGLE, {
  x: 0, y: 0, w: 10, h: 1.1,
  fill: { color: COLORS.primary }
});
slide6.addText("04  心理健康评估", {
  x: 0.5, y: 0.3, w: 9, h: 0.6,
  fontSize: 24, fontFace: "Microsoft YaHei", bold: true,
  color: COLORS.white
});

// Left side - scales
slide6.addText("权威评估量表", {
  x: 0.7, y: 1.3, w: 4.5, h: 0.5,
  fontSize: 16, fontFace: "Microsoft YaHei", bold: true,
  color: COLORS.primary
});

const scales = [
  { name: "PHQ-9", desc: "抑郁筛查（9项）", cat: "情绪" },
  { name: "GAD-7", desc: "焦虑评估（7项）", cat: "情绪" },
  { name: "PSS-10", desc: "压力感知评估", cat: "压力" },
  { name: "PSQI", desc: "睡眠质量指数", cat: "睡眠" },
  { name: "MMSE", desc: "认知功能筛查", cat: "认知" },
  { name: "GDS", desc: "老年抑郁量表", cat: "老年" }
];

scales.forEach((scale, i) => {
  const row = Math.floor(i / 2);
  const col = i % 2;
  const scaleX = 0.7 + col * 2.3;
  const scaleY = 1.9 + row * 0.9;
  
  slide6.addShape(pres.shapes.RECTANGLE, {
    x: scaleX, y: scaleY, w: 2.1, h: 0.75,
    fill: { color: COLORS.white },
    shadow: { type: "outer", blur: 4, offset: 1, color: "000000", opacity: 0.08 }
  });
  
  // Category tag
  slide6.addShape(pres.shapes.RECTANGLE, {
    x: scaleX, y: scaleY, w: 0.5, h: 0.2,
    fill: { color: COLORS.secondary }
  });
  slide6.addText(scale.cat, {
    x: scaleX, y: scaleY, w: 0.5, h: 0.2,
    fontSize: 8, fontFace: "Microsoft YaHei",
    color: COLORS.white, align: "center"
  });
  
  slide6.addText(scale.name, {
    x: scaleX + 0.1, y: scaleY + 0.25, w: 1.9, h: 0.25,
    fontSize: 12, fontFace: "Arial", bold: true,
    color: COLORS.text
  });
  slide6.addText(scale.desc, {
    x: scaleX + 0.1, y: scaleY + 0.48, w: 1.9, h: 0.25,
    fontSize: 10, fontFace: "Microsoft YaHei",
    color: COLORS.muted
  });
});

// Right side - features
slide6.addText("评估流程特点", {
  x: 5.3, y: 1.3, w: 4.2, h: 0.5,
  fontSize: 16, fontFace: "Microsoft YaHei", bold: true,
  color: COLORS.primary
});

const features = [
  "渐进式答题，减轻心理负担",
  "智能进度保存，随时继续作答",
  "即时评分计算，快速获取结果",
  "个性化建议，针对性健康指导",
  "历史趋势追踪，掌握状态变化"
];

slide6.addShape(pres.shapes.RECTANGLE, {
  x: 5.3, y: 1.9, w: 4.2, h: 3.4,
  fill: { color: COLORS.white },
  shadow: { type: "outer", blur: 6, offset: 2, color: "000000", opacity: 0.08 }
});

features.forEach((feature, i) => {
  const featureY = 2.1 + i * 0.6;
  
  // Bullet square - clean teal indicator
  slide6.addShape(pres.shapes.RECTANGLE, {
    x: 5.5, y: featureY + 0.15, w: 0.2, h: 0.2,
    fill: { color: COLORS.primary }
  });
  
  slide6.addText(feature, {
    x: 5.85, y: featureY, w: 3.45, h: 0.5,
    fontSize: 12, fontFace: "Microsoft YaHei",
    color: COLORS.text, valign: "middle"
  });
});

slide6.render();

// ============================================================
// SLIDE 7: MOBILITY ANALYSIS
// ============================================================
let slide7 = pres.addSlide();
slide7.background = { color: COLORS.background };

// Header
slide7.addShape(pres.shapes.RECTANGLE, {
  x: 0, y: 0, w: 10, h: 1.1,
  fill: { color: COLORS.primary }
});
slide7.addText("05  行动能力分析", {
  x: 0.5, y: 0.3, w: 9, h: 0.6,
  fontSize: 24, fontFace: "Microsoft YaHei", bold: true,
  color: COLORS.white
});

// Four assessment dimensions
const dimensions = [
  { 
    title: "日常生活活动", 
    icon: "H",
    items: ["ADL基本生活能力", "IADL工具性生活", "生活满意度评估"],
    color: COLORS.primary
  },
  { 
    title: "运动功能", 
    icon: "M",
    items: ["平衡能力评估", "步态分析", "肌肉力量测试"],
    color: COLORS.secondary
  },
  { 
    title: "认知功能", 
    icon: "C",
    items: ["注意力评估", "记忆力测试", "执行功能筛查"],
    color: COLORS.accent
  },
  { 
    title: "社会功能", 
    icon: "S",
    items: ["社交参与评估", "社会支持分析", "生活质量评估"],
    color: COLORS.dark
  }
];

const dimW = 2.1;
const dimH = 3.2;
const dimGap = 0.25;

dimensions.forEach((dim, i) => {
  const dimX = 0.7 + i * (dimW + dimGap);
  
  // Card background
  slide7.addShape(pres.shapes.RECTANGLE, {
    x: dimX, y: 1.3, w: dimW, h: dimH,
    fill: { color: COLORS.white },
    shadow: { type: "outer", blur: 6, offset: 2, color: "000000", opacity: 0.1 }
  });
  
  // Top color bar
  slide7.addShape(pres.shapes.RECTANGLE, {
    x: dimX, y: 1.3, w: dimW, h: 0.12,
    fill: { color: dim.color }
  });
  
  // Title
  slide7.addText(dim.title, {
    x: dimX, y: 1.55, w: dimW, h: 0.5,
    fontSize: 13, fontFace: "Microsoft YaHei", bold: true,
    color: COLORS.text, align: "center"
  });
  
  // Items
  dim.items.forEach((item, j) => {
    const itemY = 2.15 + j * 0.65;
    
    slide7.addShape(pres.shapes.OVAL, {
      x: dimX + 0.15, y: itemY + 0.12, w: 0.2, h: 0.2,
      fill: { color: dim.color, transparency: 30 }
    });
    
    slide7.addText(item, {
      x: dimX + 0.45, y: itemY, w: dimW - 0.6, h: 0.45,
      fontSize: 10, fontFace: "Microsoft YaHei",
      color: COLORS.text, valign: "middle"
    });
  });
});

// Bottom highlight
slide7.addShape(pres.shapes.RECTANGLE, {
  x: 0.7, y: 4.65, w: 8.6, h: 0.55,
  fill: { color: COLORS.light }
});
slide7.addText("个性化康复训练方案  |  训练进度追踪  |  效果评估对比", {
  x: 0.7, y: 4.65, w: 8.6, h: 0.55,
  fontSize: 11, fontFace: "Microsoft YaHei",
  color: COLORS.primary, align: "center", valign: "middle"
});

slide7.render();

// ============================================================
// SLIDE 8: INTELLIGENT REPORTS
// ============================================================
let slide8 = pres.addSlide();
slide8.background = { color: COLORS.background };

// Header
slide8.addShape(pres.shapes.RECTANGLE, {
  x: 0, y: 0, w: 10, h: 1.1,
  fill: { color: COLORS.primary }
});
slide8.addText("06  智能报告", {
  x: 0.5, y: 0.3, w: 9, h: 0.6,
  fontSize: 24, fontFace: "Microsoft YaHei", bold: true,
  color: COLORS.white
});

// Report types - left side
slide8.addText("报告类型", {
  x: 0.7, y: 1.3, w: 4.5, h: 0.5,
  fontSize: 16, fontFace: "Microsoft YaHei", bold: true,
  color: COLORS.primary
});

const reports = [
  { type: "综合评估报告", desc: "完整的评估结果、详细分析和个性化建议" },
  { type: "趋势分析报告", desc: "多时间点数据对比，追踪变化趋势" },
  { type: "对比分析报告", desc: "与同龄人群对比，定位自身位置" },
  { type: "康复进展报告", desc: "训练效果评估，展示康复进展" }
];

reports.forEach((report, i) => {
  const reportY = 1.9 + i * 0.85;
  
  slide8.addShape(pres.shapes.RECTANGLE, {
    x: 0.7, y: reportY, w: 4.5, h: 0.7,
    fill: { color: COLORS.white },
    shadow: { type: "outer", blur: 4, offset: 1, color: "000000", opacity: 0.08 }
  });
  
  // Number badge
  slide8.addShape(pres.shapes.OVAL, {
    x: 0.85, y: reportY + 0.15, w: 0.4, h: 0.4,
    fill: { color: COLORS.primary }
  });
  slide8.addText(String(i + 1), {
    x: 0.85, y: reportY + 0.15, w: 0.4, h: 0.4,
    fontSize: 14, fontFace: "Arial", bold: true,
    color: COLORS.white, align: "center", valign: "middle"
  });
  
  slide8.addText(report.type, {
    x: 1.4, y: reportY + 0.1, w: 3.6, h: 0.3,
    fontSize: 13, fontFace: "Microsoft YaHei", bold: true,
    color: COLORS.text
  });
  slide8.addText(report.desc, {
    x: 1.4, y: reportY + 0.38, w: 3.6, h: 0.3,
    fontSize: 10, fontFace: "Microsoft YaHei",
    color: COLORS.muted
  });
});

// Right side - output features
slide8.addText("输出特性", {
  x: 5.5, y: 1.3, w: 4, h: 0.5,
  fontSize: 16, fontFace: "Microsoft YaHei", bold: true,
  color: COLORS.primary
});

slide8.addShape(pres.shapes.RECTANGLE, {
  x: 5.5, y: 1.9, w: 4, h: 3.3,
  fill: { color: COLORS.white },
  shadow: { type: "outer", blur: 6, offset: 2, color: "000000", opacity: 0.08 }
});

const outputFeatures = [
  "多格式导出（PDF/Word/HTML）",
  "电子签名认证",
  "安全分享链接",
  "防篡改机制",
  "一键打印支持",
  "移动端随时查看"
];

outputFeatures.forEach((feature, i) => {
  const featureY = 2.1 + i * 0.5;
  
  slide8.addShape(pres.shapes.RECTANGLE, {
    x: 5.7, y: featureY + 0.1, w: 0.2, h: 0.2,
    fill: { color: COLORS.secondary }
  });
  
  slide8.addText(feature, {
    x: 6.05, y: featureY, w: 3.2, h: 0.4,
    fontSize: 12, fontFace: "Microsoft YaHei",
    color: COLORS.text, valign: "middle"
  });
});

slide8.render();

// ============================================================
// SLIDE 9: KNOWLEDGE BASE
// ============================================================
let slide9 = pres.addSlide();
slide9.background = { color: COLORS.background };

// Header
slide9.addShape(pres.shapes.RECTANGLE, {
  x: 0, y: 0, w: 10, h: 1.1,
  fill: { color: COLORS.primary }
});
slide9.addText("07  知识库服务", {
  x: 0.5, y: 0.3, w: 9, h: 0.6,
  fontSize: 24, fontFace: "Microsoft YaHei", bold: true,
  color: COLORS.white
});

// Three main sections
const kbSections = [
  { 
    title: "心理健康科普", 
    items: ["心理健康基础知识", "常见心理问题识别", "压力管理方法", "情绪调节技巧"],
    color: COLORS.primary
  },
  { 
    title: "康复训练指导", 
    items: ["认知康复训练", "运动功能训练", "日常生活训练", "自我监测方法"],
    color: COLORS.secondary
  },
  { 
    title: "智能问答", 
    items: ["常见问题解答", "AI智能对话", "转接人工服务", "相关资源推荐"],
    color: COLORS.accent
  }
];

const sectionW = 2.9;
const sectionGap = 0.2;

kbSections.forEach((section, i) => {
  const sectionX = 0.7 + i * (sectionW + sectionGap);
  
  // Section header
  slide9.addShape(pres.shapes.RECTANGLE, {
    x: sectionX, y: 1.3, w: sectionW, h: 0.6,
    fill: { color: section.color }
  });
  slide9.addText(section.title, {
    x: sectionX, y: 1.3, w: sectionW, h: 0.6,
    fontSize: 14, fontFace: "Microsoft YaHei", bold: true,
    color: COLORS.white, align: "center", valign: "middle"
  });
  
  // Items
  slide9.addShape(pres.shapes.RECTANGLE, {
    x: sectionX, y: 1.9, w: sectionW, h: 2.6,
    fill: { color: COLORS.white }
  });
  
  section.items.forEach((item, j) => {
    const itemY = 2.1 + j * 0.6;
    
    slide9.addShape(pres.shapes.OVAL, {
      x: sectionX + 0.2, y: itemY + 0.12, w: 0.18, h: 0.18,
      fill: { color: section.color, transparency: 40 }
    });
    
    slide9.addText(item, {
      x: sectionX + 0.5, y: itemY, w: sectionW - 0.7, h: 0.5,
      fontSize: 11, fontFace: "Microsoft YaHei",
      color: COLORS.text, valign: "middle"
    });
  });
});

// Bottom features
slide9.addShape(pres.shapes.RECTANGLE, {
  x: 0.7, y: 4.65, w: 8.6, h: 0.55,
  fill: { color: COLORS.light }
});

slide9.addText("全文检索  |  智能推荐  |  收藏学习  |  分享传播", {
  x: 0.7, y: 4.65, w: 8.6, h: 0.55,
  fontSize: 12, fontFace: "Microsoft YaHei",
  color: COLORS.primary, align: "center", valign: "middle"
});

slide9.render();

// ============================================================
// SLIDE 10: ACCESSIBILITY DESIGN
// ============================================================
let slide10 = pres.addSlide();
slide10.background = { color: COLORS.background };

// Header
slide10.addShape(pres.shapes.RECTANGLE, {
  x: 0, y: 0, w: 10, h: 1.1,
  fill: { color: COLORS.primary }
});
slide10.addText("08  无障碍设计", {
  x: 0.5, y: 0.3, w: 9, h: 0.6,
  fontSize: 24, fontFace: "Microsoft YaHei", bold: true,
  color: COLORS.white
});

// Accessibility features for different user groups
const accessGroups = [
  {
    title: "视力障碍用户",
    icon: "V",
    features: ["屏幕阅读器支持", "ARIA标签语义化", "高对比度主题", "大字体显示"],
    bgColor: COLORS.light
  },
  {
    title: "肢体障碍用户",
    icon: "B",
    features: ["全键盘操作支持", "焦点导航优化", "操作时间放宽", "简化交互模式"],
    bgColor: COLORS.secondary
  },
  {
    title: "认知障碍用户",
    icon: "G",
    features: ["渐进式操作引导", "内容简化展示", "多媒体辅助", "重复确认机制"],
    bgColor: COLORS.accent
  },
  {
    title: "老年用户",
    icon: "E",
    features: ["大字体默认开启", "语音朗读辅助", "操作流程精简", "子女协助绑定"],
    bgColor: COLORS.dark
  }
];

const accessW = 2.1;
const accessH = 2.8;
const accessGap = 0.2;

accessGroups.forEach((group, i) => {
  const accessX = 0.7 + i * (accessW + accessGap);
  
  // Card
  slide10.addShape(pres.shapes.RECTANGLE, {
    x: accessX, y: 1.3, w: accessW, h: accessH,
    fill: { color: COLORS.white },
    shadow: { type: "outer", blur: 6, offset: 2, color: "000000", opacity: 0.1 }
  });
  
  // Top bar
  slide10.addShape(pres.shapes.RECTANGLE, {
    x: accessX, y: 1.3, w: accessW, h: 0.7,
    fill: { color: group.bgColor }
  });
  
  slide10.addText(group.icon, {
    x: accessX, y: 1.35, w: accessW, h: 0.3,
    fontSize: 16, align: "center", bold: true,
    color: i === 0 ? COLORS.primary : COLORS.white
  });
  
  slide10.addText(group.title, {
    x: accessX, y: 1.65, w: accessW, h: 0.35,
    fontSize: 11, fontFace: "Microsoft YaHei", bold: true,
    color: i === 0 ? COLORS.text : COLORS.white, align: "center"
  });
  
  // Features
  group.features.forEach((feature, j) => {
    const featureY = 2.1 + j * 0.45;
    
    slide10.addText("- " + feature, {
      x: accessX + 0.15, y: featureY, w: accessW - 0.3, h: 0.4,
      fontSize: 9, fontFace: "Microsoft YaHei",
      color: COLORS.text
    });
  });
});

// Compliance badge
slide10.addShape(pres.shapes.RECTANGLE, {
  x: 3.5, y: 4.35, w: 3, h: 0.5,
  fill: { color: COLORS.primary }
});
slide10.addText("符合 WCAG 2.1 AA 标准", {
  x: 3.5, y: 4.35, w: 3, h: 0.5,
  fontSize: 12, fontFace: "Microsoft YaHei", bold: true,
  color: COLORS.white, align: "center", valign: "middle"
});

slide10.render();

// ============================================================
// SLIDE 11: TECHNOLOGY ARCHITECTURE
// ============================================================
let slide11 = pres.addSlide();
slide11.background = { color: COLORS.background };

// Header
slide11.addShape(pres.shapes.RECTANGLE, {
  x: 0, y: 0, w: 10, h: 1.1,
  fill: { color: COLORS.primary }
});
slide11.addText("09  技术架构亮点", {
  x: 0.5, y: 0.3, w: 9, h: 0.6,
  fontSize: 24, fontFace: "Microsoft YaHei", bold: true,
  color: COLORS.white
});

// Tech highlights in a modern layout
const techHighlights = [
  { title: "微服务架构", desc: "Spring Cloud Alibaba\n服务独立部署\n弹性伸缩", x: 0.7, y: 1.35 },
  { title: "云原生部署", desc: "Kubernetes编排\n容器化运行\nCI/CD持续交付", x: 3.5, y: 1.35 },
  { title: "智能AI引擎", desc: "NLP自然语言处理\n风险预测模型\n智能推荐算法", x: 6.3, y: 1.35 }
];

techHighlights.forEach((tech) => {
  // Card
  slide11.addShape(pres.shapes.RECTANGLE, {
    x: tech.x, y: tech.y, w: 2.6, h: 2.0,
    fill: { color: COLORS.white },
    shadow: { type: "outer", blur: 6, offset: 2, color: "000000", opacity: 0.1 }
  });
  
  // Title bar
  slide11.addShape(pres.shapes.RECTANGLE, {
    x: tech.x, y: tech.y, w: 2.6, h: 0.55,
    fill: { color: COLORS.secondary }
  });
  
  slide11.addText(tech.title, {
    x: tech.x, y: tech.y, w: 2.6, h: 0.55,
    fontSize: 13, fontFace: "Microsoft YaHei", bold: true,
    color: COLORS.white, align: "center", valign: "middle"
  });
  
  slide11.addText(tech.desc, {
    x: tech.x + 0.15, y: tech.y + 0.7, w: 2.3, h: 1.2,
    fontSize: 11, fontFace: "Microsoft YaHei",
    color: COLORS.text
  });
});

// Bottom data & security section
slide11.addShape(pres.shapes.RECTANGLE, {
  x: 0.7, y: 3.55, w: 8.6, h: 1.7,
  fill: { color: COLORS.white },
  shadow: { type: "outer", blur: 6, offset: 2, color: "000000", opacity: 0.1 }
});

slide11.addText("数据与安全", {
  x: 0.9, y: 3.7, w: 8.2, h: 0.4,
  fontSize: 14, fontFace: "Microsoft YaHei", bold: true,
  color: COLORS.primary
});

const secItems = [
  ["MySQL + Redis + MongoDB", "多模态数据存储"],
  ["TLS 1.3 传输加密", "AES-256 数据加密"],
  ["JWT 身份认证", "RBAC 权限控制"],
  ["实时监控告警", "日志审计追溯"]
];

secItems.forEach((item, i) => {
  const col = i % 2;
  const row = Math.floor(i / 2);
  const itemX = 0.9 + col * 4.2;
  const itemY = 4.15 + row * 0.5;
  
  slide11.addShape(pres.shapes.RECTANGLE, {
    x: itemX, y: itemY + 0.1, w: 0.15, h: 0.15,
    fill: { color: COLORS.primary }
  });
  
  slide11.addText(item[0], {
    x: itemX + 0.25, y: itemY, w: 1.8, h: 0.35,
    fontSize: 10, fontFace: "Microsoft YaHei", bold: true,
    color: COLORS.text
  });
  slide11.addText(item[1], {
    x: itemX + 2.1, y: itemY, w: 1.8, h: 0.35,
    fontSize: 10, fontFace: "Microsoft YaHei",
    color: COLORS.muted
  });
});

slide11.render();

// ============================================================
// SLIDE 12: COOPERATION & SUPPORT
// ============================================================
let slide12 = pres.addSlide();
slide12.background = { color: COLORS.primary };

// Decorative elements - adjusted to stay within bounds
slide12.addShape(pres.shapes.OVAL, {
  x: -0.5, y: -0.5, w: 3, h: 3,
  fill: { color: COLORS.secondary, transparency: 60 }
});
slide12.addShape(pres.shapes.OVAL, {
  x: 8, y: 4, w: 3, h: 3,
  fill: { color: COLORS.secondary, transparency: 60 }
});

// Main content
slide12.addText("合作与支持", {
  x: 0.5, y: 1.2, w: 9, h: 0.8,
  fontSize: 32, fontFace: "Microsoft YaHei", bold: true,
  color: COLORS.white, align: "center"
});

slide12.addShape(pres.shapes.RECTANGLE, {
  x: 4.25, y: 2.1, w: 1.5, h: 0.04,
  fill: { color: COLORS.white }
});

slide12.addText("期待与您携手共建专业级心理健康服务平台", {
  x: 0.5, y: 2.3, w: 9, h: 0.6,
  fontSize: 16, fontFace: "Microsoft YaHei",
  color: COLORS.light, align: "center"
});

// Contact cards - with better visibility
const contacts = [
  { label: "商务合作", value: "business@mindwell.cn" },
  { label: "技术支持", value: "support@mindwell.cn" },
  { label: "客服热线", value: "400-XXX-XXXX" }
];

const contactW = 2.5;
const contactGap = 0.3;
const contactStartX = (10 - (3 * contactW + 2 * contactGap)) / 2;

contacts.forEach((contact, i) => {
  const contactX = contactStartX + i * (contactW + contactGap);
  
  slide12.addShape(pres.shapes.RECTANGLE, {
    x: contactX, y: 3.2, w: contactW, h: 1.3,
    fill: { color: COLORS.secondary }
  });
  
  slide12.addText(contact.label, {
    x: contactX, y: 3.35, w: contactW, h: 0.4,
    fontSize: 12, fontFace: "Microsoft YaHei",
    color: COLORS.white, align: "center", bold: true
  });
  
  slide12.addText(contact.value, {
    x: contactX, y: 3.8, w: contactW, h: 0.5,
    fontSize: 10, fontFace: "Arial",
    color: COLORS.light, align: "center"
  });
});

// Copyright
slide12.addText("2026 MindWell System. All Rights Reserved.", {
  x: 0.5, y: 5.0, w: 9, h: 0.4,
  fontSize: 10, fontFace: "Arial",
  color: COLORS.light, align: "center"
});

slide12.render();

// ============================================================
// SAVE THE PRESENTATION
// ============================================================
pres.writeFile({ fileName: "/workspace/mindwell_system/MindWell_平台介绍.pptx" })
  .then(() => {
    console.log("Presentation created successfully: /workspace/mindwell_system/MindWell_平台介绍.pptx");
  })
  .catch(err => {
    console.error("Error creating presentation:", err);
  });
