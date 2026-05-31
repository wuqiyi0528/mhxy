// 该页面需要对接后端API，目前使用模拟数据演示结构
// 真实使用时取消注释wx.request代码，并填写你的云托管域名

Page({
  data: {
    // 筛选条件
    positionOptions: ['全部', '戒指', '耳饰', '佩饰', '手镯'],
    positionIndex: 0,           // 默认全部
    levelOptions: [0, 60, 80, 100, 120, 140],
    levelIndex: 0,              // 默认全部
    serverFilter: '',
    minPrice: '',
    maxPrice: '',

    // 查询状态
    hasQueried: false,
    results: []      // 每项格式：{ fields: [{label, value}] }
  },

  // 筛选条件事件
  onPositionFilterChange(e) {
    this.setData({ positionIndex: e.detail.value });
  },
  onLevelFilterChange(e) {
    this.setData({ levelIndex: e.detail.value });
  },
  onServerFilterInput(e) {
    this.setData({ serverFilter: e.detail.value });
  },
  onMinPriceInput(e) {
    this.setData({ minPrice: e.detail.value });
  },
  onMaxPriceInput(e) {
    this.setData({ maxPrice: e.detail.value });
  },

  // 执行查询
  doQuery() {
    // 显示加载状态（可选）
    wx.showLoading({ title: '查询中...' });

    const {
      positionOptions, positionIndex,
      levelOptions, levelIndex,
      serverFilter, minPrice, maxPrice
    } = this.data;

    const params = {
      position: positionIndex === 0 ? null : positionOptions[positionIndex],
      level: levelIndex === 0 ? null : levelOptions[levelIndex],
      server: serverFilter.trim() || null,
      min_price: minPrice ? parseInt(minPrice) : null,
      max_price: maxPrice ? parseInt(maxPrice) : null
    };

    // ---------- 真实API请求（取消注释即可用）----------
    /*
    wx.request({
      url: 'https://你的云托管域名/api/spirit/query',
      method: 'POST',
      header: { 'content-type': 'application/json' },
      data: params,
      success: (res) => {
        wx.hideLoading();
        if (res.data.code === 0) {
          const rawData = res.data.data || [];
          const formatted = rawData.map(doc => ({ fields: this.formatDoc(doc) }));
          this.setData({ results: formatted, hasQueried: true });
        } else {
          wx.showToast({ title: '查询失败', icon: 'none' });
        }
      },
      fail: () => {
        wx.hideLoading();
        wx.showToast({ title: '网络错误', icon: 'none' });
      }
    });
    */

    // ---------- 模拟数据（开发阶段使用，对接后端后删除此段）----------
    setTimeout(() => {
      wx.hideLoading();
      const mockData = [
        {
          name: '金麟绕',
          position: '戒指',
          level: 100,
          server: '无与伦比-青花瓷',
          maker: 'JusL画晚',
          basic_attrs: { damage: 45 },
          additional_attrs: [{ attribute: '伤害', value: 15 }, { attribute: '速度', value: 10 }],
          starstone_level: 5,
          set_effect: '锐不可当',
          price: 2500,
          trade_time: '2026-05-25'
        },
        {
          name: '玉蝶翩',
          position: '耳饰',
          level: 100,
          server: '紫禁城',
          maker: '鲁班大师',
          basic_attrs: { magic_damage: 30 },
          additional_attrs: [{ attribute: '固定伤害', value: 12 }, { attribute: '固定伤害', value: 10 }],
          starstone_level: 6,
          set_effect: null,
          price: 1800,
          trade_time: '2026-05-24'
        }
      ];
      const formatted = mockData.map(doc => ({ fields: this.formatDoc(doc) }));
      this.setData({ results: formatted, hasQueried: true });
    }, 500);
  },

  // 将数据库文档转换为前端可读的中文字段列表
  formatDoc(doc) {
    const fields = [];
    if (doc.name) fields.push({ label: '名称', value: doc.name });
    if (doc.position) fields.push({ label: '部位', value: doc.position });
    if (doc.level) fields.push({ label: '等级', value: doc.level + '级' });
    if (doc.server && doc.server !== '未知') fields.push({ label: '服务器', value: doc.server });
    if (doc.maker && doc.maker !== '未知') fields.push({ label: '制造者', value: doc.maker });

    // 主属性
    if (doc.basic_attrs) {
      const parts = [];
      const map = { damage:'伤害', defense:'防御', magic_damage:'法术伤害', magic_defense:'法术防御', speed:'速度', seal_hit:'封印命中等级', seal_resist:'抵抗封印等级' };
      for (let [eng, cn] of Object.entries(map)) {
        if (doc.basic_attrs[eng] != null) parts.push(cn + '+' + doc.basic_attrs[eng]);
      }
      if (parts.length) fields.push({ label: '主属性', value: parts.join('，') });
    }

    // 附加属性
    if (doc.additional_attrs && doc.additional_attrs.length) {
      const subParts = doc.additional_attrs.map(a => a.attribute + '+' + a.value).join('，');
      fields.push({ label: '附加属性', value: subParts });
    }

    if (doc.starstone_level > 0) fields.push({ label: '精炼等级', value: doc.starstone_level + '级' });
    if (doc.set_effect) fields.push({ label: '套装效果', value: doc.set_effect });

    if (doc.price != null) {
      let priceStr = doc.price.toLocaleString() + '元';
      if (doc.trade_time) priceStr += '（' + doc.trade_time + '）';
      fields.push({ label: '成交价', value: priceStr });
    } else if (doc.trade_time) {
      fields.push({ label: '成交日期', value: doc.trade_time });
    }

    return fields;
  }
});