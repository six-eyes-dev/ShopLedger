module.exports = {
  port: process.env.PORT || 3000,
  adminKey: process.env.ADMIN_KEY || '',

  shop: {
    name: process.env.SHOP_NAME || 'Your Shop',
    tagline: process.env.SHOP_TAGLINE || 'Retail & Wholesale',
    address: process.env.SHOP_ADDRESS || '',
    phone: process.env.SHOP_PHONE || '',
    gstin: process.env.SHOP_GSTIN || '',
    stateCode: process.env.SHOP_STATE_CODE || ''
  },

  tax: {
    defaultRate: 0.18,
    hsnSlabs: {
      '1006': 5,
      '0713': 5,
      '1104': 5,
      '1512': 5,
      '1508': 5,
      '1701': 5,
      '0405': 12,
      '0904': 12,
      '0902': 18,
      '0901': 18,
      '2106': 18
    }
  },

  inventory: {
    defaultReorderLevel: 10,
    allowBackorder: false
  },

  coupons: {
    SAVE10: { type: 'percent', value: 10, minOrder: 500, maxDiscount: 150, active: true, description: '10% off on orders above ₹500 (max ₹150)' },
    FLAT50: { type: 'flat', value: 50, minOrder: 300, maxDiscount: 50, active: true, description: 'Flat ₹50 off on orders above ₹300' },
    WELCOME: { type: 'percent', value: 5, minOrder: 0, maxDiscount: 100, active: true, description: '5% welcome discount (up to ₹100)' },
    WHOLESALE15: { type: 'percent', value: 15, minOrder: 2000, maxDiscount: 400, active: true, description: '15% off bulk orders above ₹2,000 (max ₹400)' },
    DIWALI20: { type: 'percent', value: 20, minOrder: 1000, maxDiscount: 250, active: false, description: 'Expired festive promo' }
  }
};
