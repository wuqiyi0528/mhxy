// 灵饰名称映射表
const SPIRIT_NAMES = {
  '戒指-60': '枫华戒', '戒指-80': '芙蓉戒', '戒指-100': '金麟绕', '戒指-120': '悦碧水', '戒指-140': '九曜光华',
  '耳饰-60': '翠叶环', '耳饰-80': '明月珰', '耳饰-100': '玉蝶翩', '耳饰-120': '点星芒', '耳饰-140': '凤羽流苏',
  '佩饰-60': '芝兰佩', '佩饰-80': '逸云佩', '佩饰-100': '莲音玦', '佩饰-120': '血之魄', '佩饰-140': '苍冥之息',
  '手镯-60': '香木镯', '手镯-80': '翡玉镯', '手镯-100': '墨影扣', '手镯-120': '花映月', '手镯-140': '金水菩提'
};

// 部位对应主属性类型列表（佩饰特殊处理，只有一个固定值）
const MAIN_ATTR_MAP = {
  '戒指': ['伤害', '防御'],
  '耳饰': ['法术伤害', '法术防御'],
  '佩饰': ['速度'],
  '手镯': ['封印命中等级', '抵抗封印等级']
};

// 部位对应附加属性候选列表
const SUB_ATTR_MAP = {
  '戒指': ['伤害','法术伤害','物理暴击等级','法术暴击等级','速度','固定伤害','封印命中等级','治疗能力','法术伤害结果','狂暴等级','穿刺等级'],
  '耳饰': ['伤害','法术伤害','物理暴击等级','法术暴击等级','速度','固定伤害','封印命中等级','治疗能力','法术伤害结果','狂暴等级','穿刺等级'],
  '佩饰': ['防御','气血','法术防御','格挡值','抗封印命中等级','气血回复效果','抗物理暴击等级','抗法术暴击等级'],
  '手镯': ['防御','气血','法术防御','格挡值','抗封印命中等级','气血回复效果','抗物理暴击等级','抗法术暴击等级']
};

Page({
  data: {
    positionList: ['戒指','耳饰','佩饰','手镯'],
    positionIndex: 0,               // 默认戒指
    levelList: [0,60,80,100,120,140],
    levelIndex: 2,                  // 默认100（索引2）
    equipName: '',

    server: '',
    maker: '',

    // 主属性相关
    mainTypeList: [],               // 动态生成
    mainTypeIndex: 0,
    mainValue: '',

    // 附加属性
    attrCountList: [1,2,3],
    attrCountIndex: 2,              // 默认3
    attrOptions: [],                // 动态生成
    attrRows: [],                   // [{typeIndex:0, customName:'', value:''}]

    // 精炼等级（picker枚举）
    starLevelList: [0,1,2,3,4,5,6,7,8,9,10,11],
    starLevelIndex: 0,

    // 套装
    setEffect: '',

    // 价格
    price: '',
    tradeDate: ''
  },

  onLoad() {
    // 初始化时根据默认部位和等级设置名称、主属性列表、附加属性选项
    this.updateDependencies();
  },

  // ----- 部位选择 -----
  onPositionChange(e) {
    this.setData({ positionIndex: e.detail.value });
    this.updateDependencies();
  },

  // ----- 等级选择 -----
  onLevelChange(e) {
    this.setData({ levelIndex: e.detail.value });
    this.updateDependencies();
  },

  // 核心联动：当部位或等级变化时，更新名称、主属性类型、副属性候选
  updateDependencies() {
    const { positionList, positionIndex, levelList, levelIndex } = this.data;
    const position = positionList[positionIndex];
    const level = levelList[levelIndex];

    // 1. 自动填充名称
    const key = position + '-' + level;
    const equipName = SPIRIT_NAMES[key] || '';

    // 2. 更新主属性类型列表
    let mainTypeList = MAIN_ATTR_MAP[position] || [];
    let mainTypeIndex = 0; // 默认第一个

    // 3. 更新附加属性候选列表（加上“其他”）
    const attrOptions = (SUB_ATTR_MAP[position] || []).concat(['其他（手动输入）']);

    // 4. 重置附加属性行数据（条数不变，但每行属性名可能不在新候选里，需要重置类型索引）
    const attrRows = this.data.attrRows.map(() => ({
      typeIndex: 0,
      customName: '',
      value: ''
    }));

    this.setData({
      equipName,
      mainTypeList,
      mainTypeIndex,
      attrOptions,
      attrRows
    });
  },

  // ----- 名称手动修改 -----
  onNameInput(e) {
    this.setData({ equipName: e.detail.value });
  },

  // ----- 来源信息 -----
  onServerInput(e) { this.setData({ server: e.detail.value }); },
  onMakerInput(e) { this.setData({ maker: e.detail.value }); },

  // ----- 主属性类型切换 -----
  onMainTypeChange(e) {
    this.setData({ mainTypeIndex: e.detail.value });
  },

  // 主属性数值
  onMainValueInput(e) {
    this.setData({ mainValue: e.detail.value });
  },

  // ----- 附加属性条数变化 -----
  onAttrCountChange(e) {
    const idx = e.detail.value;
    const count = this.data.attrCountList[idx];
    const newRows = [];
    for (let i = 0; i < count; i++) {
      // 尽量保留旧数据，若旧行存在则使用，否则创建新对象
      newRows.push(this.data.attrRows[i] || { typeIndex: 0, customName: '', value: '' });
    }
    this.setData({
      attrCountIndex: idx,
      attrRows: newRows
    });
  },

  // 附加属性 - 类型选择
  onAttrTypeChange(e) {
    const index = e.currentTarget.dataset.index;
    const value = e.detail.value;
    const rows = this.data.attrRows;
    rows[index].typeIndex = value;
    // 如果不是“其他”，清空自定义输入
    if (this.data.attrOptions[value] !== '其他（手动输入）') {
      rows[index].customName = '';
    }
    this.setData({ attrRows: rows });
  },

  // 附加属性 - 自定义属性名
  onAttrCustomInput(e) {
    const index = e.currentTarget.dataset.index;
    const rows = this.data.attrRows;
    rows[index].customName = e.detail.value;
    this.setData({ attrRows: rows });
  },

  // 附加属性 - 数值
  onAttrValueInput(e) {
    const index = e.currentTarget.dataset.index;
    const rows = this.data.attrRows;
    rows[index].value = e.detail.value;
    this.setData({ attrRows: rows });
  },

  // 精炼等级选择
  onStarLevelChange(e) {
    this.setData({ starLevelIndex: e.detail.value });
  },

  // 套装
  onSetEffectInput(e) { this.setData({ setEffect: e.detail.value }); },

  // 价格
  onPriceInput(e) { this.setData({ price: e.detail.value }); },

  // 日期
  onDateChange(e) { this.setData({ tradeDate: e.detail.value }); },

  // ----- 提交 -----
  submitForm() {
    const {
      positionList, positionIndex, levelList, levelIndex,
      equipName, server, maker,
      mainTypeList, mainTypeIndex, mainValue,
      attrOptions, attrRows,
      starLevelList, starLevelIndex,
      setEffect, price, tradeDate
    } = this.data;

    // 简单校验
    if (!equipName) {
      wx.showToast({ title: '装备名称不能为空', icon: 'none' });
      return;
    }

    // 构建主属性对象
    const basicAttrs = {
      damage: null, defense: null, magic_damage: null, magic_defense: null,
      speed: null, seal_hit: null, seal_resist: null
    };
    const mainAttrName = mainTypeList[mainTypeIndex];
    const fieldMap = {
      '伤害': 'damage', '防御': 'defense',
      '法术伤害': 'magic_damage', '法术防御': 'magic_defense',
      '速度': 'speed', '封印命中等级': 'seal_hit', '抵抗封印等级': 'seal_resist'
    };
    if (fieldMap[mainAttrName] && mainValue !== '') {
      basicAttrs[fieldMap[mainAttrName]] = parseInt(mainValue);
    }

    // 构建附加属性数组
    const additionalAttrs = [];
    for (let row of attrRows) {
      let attrName = attrOptions[row.typeIndex];
      if (attrName === '其他（手动输入）') {
        if (!row.customName) continue;
        attrName = row.customName;
      }
      if (row.value !== '' && attrName) {
        additionalAttrs.push({
          attribute: attrName,
          value: parseInt(row.value)
        });
      }
    }

    // 精炼等级
    const starstone_level = starLevelList[starLevelIndex];

    // 组装最终数据
    const payload = {
      name: equipName,
      position: positionList[positionIndex],
      level: levelList[levelIndex],
      server: server || '未知',
      basic_attrs: basicAttrs,
      additional_attrs: additionalAttrs,
      starstone_level: starstone_level,
      set_effect: setEffect || null,
      maker: maker || '未知',
      price: price ? parseInt(price) : null,
      trade_time: tradeDate
    };

    // 打印到控制台调试，之后替换为实际 API 请求
    console.log('提交的数据：', JSON.stringify(payload, null, 2));
    wx.showToast({ title: '数据已打印到控制台，请配置API', icon: 'none' });

    // 真实提交示例（取消注释并填写你的后端地址）：
    // wx.request({
    //   url: 'https://你的域名/api/spirit/insert',
    //   method: 'POST',
    //   header: { 'content-type': 'application/json' },
    //   data: payload,
    //   success: (res) => {
    //     if (res.data.code === 0) {
    //       wx.showToast({ title: '✅ 数据已成功存入！' });
    //     } else {
    //       wx.showToast({ title: res.data.message || '提交失败', icon: 'none' });
    //     }
    //   },
    //   fail: () => {
    //     wx.showToast({ title: '网络错误', icon: 'none' });
    //   }
    // });
  }
});