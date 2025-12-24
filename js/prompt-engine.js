/**
 * 提示词生成引擎
 * 根据主题和标题，自动生成儿童识字小报的绘图提示词
 */

// 场景名词库 - 包含常见场景的核心词汇
const SCENE_VOCABULARY = {
    "超市": {
        core: [
            { pinyin: "shōu yín yuán", chinese: "收银员" },
            { pinyin: "huò jià", chinese: "货架" },
            { pinyin: "shōu yín tái", chinese: "收银台" },
            { pinyin: "tuī chē", chinese: "推车" },
            { pinyin: "gù kè", chinese: "顾客" }
        ],
        items: [
            { pinyin: "píng guǒ", chinese: "苹果" },
            { pinyin: "niú nǎi", chinese: "牛奶" },
            { pinyin: "miàn bāo", chinese: "面包" },
            { pinyin: "shuǐ guǒ", chinese: "水果" },
            { pinyin: "shū cài", chinese: "蔬菜" },
            { pinyin: "guǒ zhī", chinese: "果汁" },
            { pinyin: "qiāo kè lì", chinese: "巧克力" },
            { pinyin: "diàn xìn", chinese: "点心" }
        ],
        env: [
            { pinyin: "chū kǒu", chinese: "出口" },
            { pinyin: "rù kǒu", chinese: "入口" },
            { pinyin: "dē�ng", chinese: "灯" },
            { pinyin: "qiáng", chinese: "墙" },
            { pinyin: "bāo zhuāng tái", chinese: "包装台" }
        ]
    },
    "医院": {
        core: [
            { pinyin: "yī shēng", chinese: "医生" },
            { pinyin: "hù shì", chinese: "护士" },
            { pinyin: "zhěn suǒ", chinese: "诊所" },
            { pinyin: "bing chuáng", chinese: "病床" },
            { pinyin: "huàn zhě", chinese: "患者" }
        ],
        items: [
            { pinyin: "tǐ wēn ji", chinese: "体温计" },
            { pinyin: "yào", chinese: "药" },
            { pinyin: "yào píng", chinese: "药瓶" },
            { pinyin: "tīng zhěn qì", chinese: "听诊器" },
            { pinyin: "kǒu zhào", chinese: "口罩" },
            { pinyin: "xiāo dú yè", chinese: "消毒液" },
            { pinyin: "mián qiú", chinese: "棉球" },
            { pinyin: "yào fāng", chinese: "药方" }
        ],
        env: [
            { pinyin: "guà hào chù", chinese: "挂号处" },
            { pinyin: "yào fáng", chinese: "药房" },
            { pinyin: "zhào míng dēng", chinese: "照明灯" },
            { pinyin: "bìng qū", chinese: "病区" },
            { pinyin: "zhǐ shì pái", chinese: "指示牌" }
        ]
    },
    "公园": {
        core: [
            { pinyin: "huā", chinese: "花" },
            { pinyin: "shù", chinese: "树" },
            { pinyin: "cǎo dì", chinese: "草地" },
            { pinyin: "xiǎo lù", chinese: "小路" },
            { pinyin: "cháng yǐ", chinese: "长椅" }
        ],
        items: [
            { pinyin: "diào qiū qiān", chinese: "荡秋千" },
            { pinyin: "huá tǐ", chinese: "滑梯" },
            { pinyin: "mù mǎ", chinese: "木马" },
            { pinyin: "fēng zheng", chinese: "风筝" },
            { pinyin: "qì qiú", chinese: "气球" },
            { pinyin: "nán guā", chinese: "南瓜" },
            { pinyin: "hú dié", chinese: "蝴蝶" },
            { pinyin: "niǎo", chinese: "鸟" }
        ],
        env: [
            { pinyin: "rì yǐ", chinese: "日晷" },
            { pinyin: "shuǐ chí", chinese: "水池" },
            { pinyin: "lù dēng", chinese: "路灯" },
            { pinyin: "wèi shēng jiān", chinese: "卫生间" },
            { pinyin: "gōng gòng qì chē", chinese: "公共汽车" }
        ]
    },
    "学校": {
        core: [
            { pinyin: "lǎo shī", chinese: "老师" },
            { pinyin: "xué sheng", chinese: "学生" },
            { pinyin: "jiǎng tái", chinese: "讲台" },
            { pinyin: "hēi bǎn", chinese: "黑板" },
            { pinyin: "kè zhuō", chinese: "课桌" }
        ],
        items: [
            { pinyin: "shū", chinese: "书" },
            { pinyin: "bǐ", chinese: "笔" },
            { pinyin: "qiān bǐ", chinese: "铅笔" },
            { pinyin: "wén jù hé", chinese: "文具盒" },
            { pinyin: "zuò yè běn", chinese: "作业本" },
            { pinyin: "tú huà", chinese: "图画" },
            { pinyin: "xiàng pí", chinese: "橡皮" },
            { pinyin: "chǐ zi", chinese: "尺子" }
        ],
        env: [
            { pinyin: "jiào shì", chinese: "教室" },
            { pinyin: "chuāng", chinese: "窗" },
            { pinyin: "mén", chinese: "门" },
            { pinyin: "zǒu láng", chinese: "走廊" },
            { pinyin: "jiào xué lóu", chinese: "教学楼" }
        ]
    },
    "图书馆": {
        core: [
            { pinyin: "tú shū", chinese: "图书" },
            { pinyin: "shū jià", chinese: "书架" },
            { pinyin: "guǎn lǐ yuán", chinese: "管理员" },
            { pinyin: "yuè lǎn shì", chinese: "阅览室" },
            { pinyin: "dú zhě", chinese: "读者" }
        ],
        items: [
            { pinyin: "gù shi shū", chinese: "故事书" },
            { pinyin: "kē pǔ shū", chinese: "科普书" },
            { pinyin: "huà bà", chinese: "画报" },
            { pinyin: "bào zhǐ", chinese: "报纸" },
            { pinyin: "qiān bǐ", chinese: "铅笔" },
            { pinyin: "bǐ jì běn", chinese: "笔记本" },
            { pinyin: "shū qiān", chinese: "书签" },
            { pinyin: "dú kǎ", chinese: "读卡" }
        ],
        env: [
            { pinyin: "jiè shī chù", chinese: "借书处" },
            { pinyin: "huán shū chù", chinese: "还书处" },
            { pinyin: "dēng", chinese: "灯" },
            { pinyin: "bō lí chuāng", chinese: "玻璃窗" },
            { pinyin: "ā jìng qū", chinese: "安静区" }
        ]
    },
    "动物园": {
        core: [
            { pinyin: "hóu zi", chinese: "猴子" },
            { pinyin: "xióng māo", chinese: "熊猫" },
            { pinyin: "lǎo hǔ", chinese: "老虎" },
            { pinyin: "cháng jǐng lù", chinese: "长颈鹿" },
            { pinyin: "dà xiàng", chinese: "大象" }
        ],
        items: [
            { pinyin: "tù zi", chinese: "兔子" },
            { pinyin: "sōng shǔ", chinese: "松鼠" },
            { pinyin: "kǒng què", chinese: "孔雀" },
            { pinyin: "qī é", chinese: "企鹅" },
            { pinyin: "hǎi bào", chinese: "海豹" },
            { pinyin: "niǎo", chinese: "鸟" },
            { pinyin: "yú", chinese: "鱼" },
            { pinyin: "shé", chinese: "蛇" }
        ],
        env: [
            { pinyin: "lóng zi", chinese: "笼子" },
            { pinyin: "shuǐ chí", chinese: "水池" },
            { pinyin: "zhǐ shì pái", chinese: "指示牌" },
            { pinyin: "lù dēng", chinese: "路灯" },
            { pinyin: "shāng diàn", chinese: "商店" }
        ]
    },
    "游乐场": {
        core: [
            { pinyin: "huá tǐ", chinese: "滑梯" },
            { pinyin: "qiū qiān", chinese: "秋千" },
            { pinyin: "qiáo", chinese: "桥" },
            { pinyin: "pá tī", chinese: "爬梯" },
            { pinyin: "zhuàn mǎ", chinese: "转马" }
        ],
        items: [
            { pinyin: "qì qiú", chinese: "气球" },
            { pinyin: "fēng zheng", chinese: "风筝" },
            { pinyin: "wán jù", chinese: "玩具" },
            { pinyin: "bào bao", chinese: "宝宝" },
            { pinyin: "xiào liǎn", chinese: "笑脸" },
            { pinyin: "shǒu tú", chinese: "手偶" },
            { pinyin: "mù mǎ", chinese: "木马" },
            { pinyin: "páo pao", chinese: "泡泡" }
        ],
        env: [
            { pinyin: "cǎo dì", chinese: "草地" },
            { pinyin: "shù", chinese: "树" },
            { pinyin: "lù dēng", chinese: "路灯" },
            { pinyin: "bǎo lán", chinese: "护栏" },
            { pinyin: "chǎng peng", chinese: "帐篷" }
        ]
    },
    "交通工具": {
        core: [
            { pinyin: "gōng gòng qì chē", chinese: "公共汽车" },
            { pinyin: "chū zū chē", chinese: "出租车" },
            { pinyin: "dì tiě", chinese: "地铁" },
            { pinyin: "huǒ chē", chinese: "火车" },
            { pinyin: "fēi jī", chinese: "飞机" }
        ],
        items: [
            { pinyin: "lún chuán", chinese: "轮船" },
            { pinyin: "mó tuō chē", chinese: "摩托车" },
            { pinyin: "zì xíng chē", chinese: "自行车" },
            { pinyin: "jiù hù chē", chinese: "救护车" },
            { pinyin: "xiǎo fáng chē", chinese: "消防车" },
            { pinyin: "jǐng chē", chinese: "警车" },
            { pinyin: "lún yī", chinese: "轮椅" },
            { pinyin: "sān lún chē", chinese: "三轮车" }
        ],
        env: [
            { pinyin: "mǎ lù", chinese: "马路" },
            { pinyin: "rén xíng dào", chinese: "人行道" },
            { pinyin: "hóng lǜ dē�ng", chinese: "红绿灯" },
            { pinyin: "zhàn pái", chinese: "站牌" },
            { pinyin: "jiāo tōng biāo zhì", chinese: "交通标志" }
        ]
    }
};

/**
 * 根据主题查找匹配的名词库
 * @param {string} theme - 用户输入的主题
 * @returns {object|null} 匹配的名词库，如果没有匹配则返回 null
 */
function findVocabularyByTheme(theme) {
    // 精确匹配
    if (SCENE_VOCABULARY[theme]) {
        return SCENE_VOCABULARY[theme];
    }

    // 模糊匹配
    const themes = Object.keys(SCENE_VOCABULARY);
    for (const t of themes) {
        if (theme.includes(t) || t.includes(theme)) {
            return SCENE_VOCABULARY[t];
        }
    }

    // 未找到匹配，返回默认通用词汇
    return null;
}

/**
 * 格式化词汇列表为字符串
 * @param {Array} words - 词汇数组
 * @returns {string} 格式化后的字符串
 */
function formatWords(words) {
    return words.map(w => `${w.pinyin} ${w.chinese}`).join(', ');
}

/**
 * 生成儿童识字小报提示词
 * @param {string} theme - 主题/场景
 * @param {string} title - 小报标题
 * @returns {string} 完整的绘图提示词
 */
function generatePrompt(theme, title) {
    // 查找匹配的词汇库
    const vocab = findVocabularyByTheme(theme);

    // 如果没有找到匹配的词汇库，使用通用词汇
    let coreWords, itemsWords, envWords;

    if (vocab) {
        coreWords = vocab.core;
        itemsWords = vocab.items;
        envWords = vocab.env;
    } else {
        // 默认通用词汇
        coreWords = [
            { pinyin: "rén", chinese: "人" },
            { pinyin: "wù tǐ", chinese: "物体" },
            { pinyin: "dì miàn", chinese: "地面" }
        ];
        itemsWords = [
            { pinyin: "wù pǐn", chinese: "物品" },
            { pinyin: "gōng jù", chinese: "工具" },
            { pinyin: "wán jù", chinese: "玩具" },
            { pinyin: "qì qiú", chinese: "气球" }
        ];
        envWords = [
            { pinyin: "dēng", chinese: "灯" },
            { pinyin: "qiáng", chinese: "墙" },
            { pinyin: "mén", chinese: "门" }
        ];
    }

    // 构建提示词
    const prompt = `请生成一张儿童识字小报《${theme}》，竖版 A4，学习小报版式，适合 5–9 岁孩子认字与看图识物。

# 一、小报标题区（顶部）

**顶部居中大标题**：《${title}》
* **风格**：十字小报 / 儿童学习报感
* **文本要求**：大字、醒目、卡通手写体、彩色描边
* **装饰**：周围添加与 ${theme} 相关的贴纸风装饰，颜色鲜艳

# 二、小报主体（中间主画面）

画面中心是一幅 **卡通插画风的「${theme}」场景**：
* **整体气氛**：明亮、温暖、积极
* **构图**：物体边界清晰，方便对应文字，不要过于拥挤。

**场景分区与核心内容**
1. **核心区域 A（主要对象）**：表现 ${theme} 的核心活动。
2. **核心区域 B（配套设施）**：展示相关的工具或物品。
3. **核心区域 C（环境背景）**：体现环境特征（如墙面、指示牌等）。

**主题人物**
* **角色**：1 位可爱卡通人物（职业/身份：与 ${theme} 匹配）。
* **动作**：正在进行与场景相关的自然互动。

# 三、必画物体与识字清单（Generated Content）

**请务必在画面中清晰绘制以下物体，并为其预留贴标签的位置：**

**1. 核心角色与设施：**
${formatWords(coreWords)}

**2. 常见物品/工具：**
${formatWords(itemsWords)}

**3. 环境与装饰：**
${formatWords(envWords)}

*(注意：画面中的物体数量不限于此，但以上列表必须作为重点描绘对象)*

# 四、识字标注规则

对上述清单中的物体，贴上中文识字标签：
* **格式**：两行制（第一行拼音带声调，第二行简体汉字）。
* **样式**：彩色小贴纸风格，白底黑字或深色字，清晰可读。
* **排版**：标签靠近对应的物体，不遮挡主体。

# 五、画风参数
* **风格**：儿童绘本风 + 识字小报风
* **色彩**：高饱和、明快、温暖 (High Saturation, Warm Tone)
* **质量**：8k resolution, high detail, vector illustration style, clean lines.`;

    return prompt;
}

/**
 * 获取所有支持的主题列表
 * @returns {Array<string>} 主题列表
 */
function getSupportedThemes() {
    return Object.keys(SCENE_VOCABULARY);
}
