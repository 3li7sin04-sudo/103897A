// --- Persistent Storage Helpers ---
const STORAGE_KEYS = {
  postpaid: 'batelco_postpaid_pkgs_v4',
  standalone: 'batelco_standalone_pkgs_v3',
  bundles: 'batelco_bundles_master_v5',
  lang: 'batelco_lang_v1'
};

const DEFAULT_PKG_CAPS = [
  { key: '0', new: 400, mid: 500, existing: 600, label: 'Staff Package (Free Rental)' },
  { key: '10.5', new: 200, mid: 300, existing: 300, label: 'Basic Int BD10.5' },
  { key: '11', new: 200, mid: 300, existing: 300, label: 'Basic Int BD11' },
  { key: '12.5', new: 400, mid: 500, existing: 550, label: 'Extra Int BD12.5' },
  { key: '15', new: 400, mid: 500, existing: 550, label: 'Extra Plus BD15' },
  { key: '22', new: 400, mid: 600, existing: 700, label: 'Extra Max BD22' },
  { key: 'child', new: 400, mid: 400, existing: 500, label: 'One Plan Child Package' }
];

const DEFAULT_SA_PKG_CAPS = [
  { key: '16', new: 800, mid: 800, existing: 800, label: '16 BD' },
  { key: '18.5', new: 800, mid: 800, existing: 800, label: '18.5 BD' },
  { key: '30', new: 1000, mid: 1000, existing: 1000, label: '30 BD' },
  { key: '44', new: 1000, mid: 1000, existing: 1000, label: '44 BD' },
  { key: '110', new: Infinity, mid: Infinity, existing: Infinity, label: '110 BD' }
];

// --- Master Bundles Array ---
const DEFAULT_BUNDLES_ARRAY = [
  { name: "BTA 1M STF iPhone 18 Pro 256GB", price: 467.000 },
  { name: "EGB 24M iPhone 18 Pro 256GB-B", price: 566.000 },
  { name: "EGB 24M iPhone 18 Pro 256GB-A", price: 467.000 },
  { name: "DDS Inst 24M iPhone 18 Pro 256GB + Apple Watch Ultra 4", price: 941.000 },
  { name: "EGB 12M iPhone 18 Pro 256GB-B", price: 566.000 },
  { name: "EGB 18M iPhone 18 Pro 256GB-B", price: 566.000 },
  { name: "EGB BTA iPhone 18 Pro 256GB", price: 566.000 },
  { name: "Cash iPhone 18 Pro 256GB TechWoven Case", price: 588.000 },
  { name: "Inst 12M iPhone 18 Pro 256GB TechWoven Case", price: 588.000 },
  { name: "Inst 18M iPhone 18 Pro 256GB TechWoven Case", price: 588.000 },
  { name: "Inst 24M iPhone 18 Pro 256GB TechWoven Case", price: 588.000 },
  { name: "One Plan Max 2 - Inst 24M iPhone 18 Pro 256GB TechWoven Case", price: 288.000 },
  { name: "One Plan Max - Inst 24M iPhone 18 Pro 256GB TechWoven Case", price: 188.000 },
  { name: "One Plan Plus 2 - Inst 24M iPhone 18 Pro 256GB TechWoven Case", price: 388.000 },
  { name: "One Plan Plus - Inst 24M iPhone 18 Pro 256GB TechWoven Case", price: 288.000 },
  { name: "Inst 12M STF iPhone 18 Pro 256GB TechWoven Case", price: 489.000 },
  { name: "Inst 18M STF iPhone 18 Pro 256GB TechWoven Case", price: 489.000 },
  { name: "Inst 24M STF iPhone 18 Pro 256GB TechWoven Case", price: 489.000 },
  { name: "Inst 12M CEM iPhone 18 Pro 256GB TechWoven Case", price: 489.000 },
  { name: "Inst 18M CEM iPhone 18 Pro 256GB TechWoven Case", price: 489.000 },
  { name: "Inst 24M CEM iPhone 18 Pro 256GB TechWoven Case", price: 489.000 },
  { name: "Inst 12M CEM-22 iPhone 18 Pro 256GB TechWoven Case", price: 489.000 },
  { name: "Inst 18M CEM-22 iPhone 18 Pro 256GB TechWoven Case", price: 489.000 },
  { name: "Inst 24M CEM-22 iPhone 18 Pro 256GB TechWoven Case", price: 489.000 },
  { name: "Inst 12M ULT iPhone 18 Pro 256GB TechWoven Case", price: 489.000 },
  { name: "Inst 18M ULT iPhone 18 Pro 256GB TechWoven Case", price: 489.000 },
  { name: "Inst 24M ULT iPhone 18 Pro 256GB TechWoven Case", price: 489.000 },
  { name: "Inst 12M ULTM iPhone 18 Pro 256GB TechWoven Case", price: 489.000 },
  { name: "Inst 18M ULTM iPhone 18 Pro 256GB TechWoven Case", price: 489.000 },
  { name: "Inst 24M ULTM iPhone 18 Pro 256GB TechWoven Case", price: 489.000 },
  { name: "Cash iPhone 18 Pro 256GB Silicone Case", price: 588.000 },
  { name: "Inst 12M iPhone 18 Pro 256GB Silicone Case", price: 588.000 },
  { name: "Inst 18M iPhone 18 Pro 256GB Silicone Case", price: 588.000 },
  { name: "Inst 24M iPhone 18 Pro 256GB Silicone Case", price: 588.000 },
  { name: "One Plan Max 2 - Inst 24M iPhone 18 Pro 256GB Silicone Case", price: 288.000 },
  { name: "One Plan Max - Inst 24M iPhone 18 Pro 256GB Silicone Case", price: 188.000 },
  { name: "One Plan Plus 2 - Inst 24M iPhone 18 Pro 256GB Silicone Case", price: 388.000 },
  { name: "One Plan Plus - Inst 24M iPhone 18 Pro 256GB Silicone Case", price: 288.000 },
  { name: "Inst 12M STF iPhone 18 Pro 256GB Silicone Case", price: 489.000 },
  { name: "Inst 18M STF iPhone 18 Pro 256GB Silicone Case", price: 489.000 },
  { name: "Inst 24M STF iPhone 18 Pro 256GB Silicone Case", price: 489.000 },
  { name: "Inst 12M CEM iPhone 18 Pro 256GB Silicone Case", price: 489.000 },
  { name: "Inst 18M CEM iPhone 18 Pro 256GB Silicone Case", price: 489.000 },
  { name: "Inst 24M CEM iPhone 18 Pro 256GB Silicone Case", price: 489.000 },
  { name: "Inst 12M CEM-22 iPhone 18 Pro 256GB Silicone Case", price: 489.000 },
  { name: "Inst 18M CEM-22 iPhone 18 Pro 256GB Silicone Case", price: 489.000 },
  { name: "Inst 24M CEM-22 iPhone 18 Pro 256GB Silicone Case", price: 489.000 },
  { name: "Inst 12M ULT iPhone 18 Pro 256GB Silicone Case", price: 489.000 },
  { name: "Inst 18M ULT iPhone 18 Pro 256GB Silicone Case", price: 489.000 },
  { name: "Inst 24M ULT iPhone 18 Pro 256GB Silicone Case", price: 489.000 },
  { name: "Inst 12M ULTM iPhone 18 Pro 256GB Silicone Case", price: 489.000 },
  { name: "Inst 18M ULTM iPhone 18 Pro 256GB Silicone Case", price: 489.000 },
  { name: "Inst 24M ULTM iPhone 18 Pro 256GB Silicone Case", price: 489.000 },
  { name: "Inst 12M ULT iPhone 18 Pro 256GB", price: 467.000 },
  { name: "Inst 18M ULT iPhone 18 Pro 256GB", price: 467.000 },
  { name: "Inst 24M ULT iPhone 18 Pro 256GB", price: 467.000 },
  { name: "Inst 12M ULT iPhone 18 Pro 256GB Infinity", price: 489.000 },
  { name: "Inst 18M ULT iPhone 18 Pro 256GB Infinity", price: 489.000 },
  { name: "Inst 24M ULT iPhone 18 Pro 256GB Infinity", price: 489.000 },
  { name: "BTA 1M 3 iPhone 18 Pro Max 256GB - 4 iPhone 18 Pro 256GB", price: 4103.000 },
  { name: "Inst 12M ULT iPhone 18 Pro 256GB Clear Case", price: 489.000 },
  { name: "Inst 18M ULT iPhone 18 Pro 256GB Clear Case", price: 489.000 },
  { name: "Inst 24M ULT iPhone 18 Pro 256GB Clear Case", price: 489.000 },
  { name: "Cash iPhone 18 Pro 256GB", price: 566.000 },
  { name: "Inst 12M iPhone 18 Pro 256GB", price: 566.000 },
  { name: "Inst 18M iPhone 18 Pro 256GB", price: 566.000 },
  { name: "Inst 24M iPhone 18 Pro 256GB", price: 566.000 },
  { name: "One Plan Max 2 - Inst 24M iPhone 18 Pro 256GB", price: 266.000 },
  { name: "One Plan Max - Inst 24M iPhone 18 Pro 256GB", price: 166.000 },
  { name: "One Plan Plus 2 - Inst 24M iPhone 18 Pro 256GB", price: 366.000 },
  { name: "One Plan Plus - Inst 24M iPhone 18 Pro 256GB", price: 266.000 },
  { name: "Inst 12M STF iPhone 18 Pro 256GB", price: 467.000 },
  { name: "Inst 18M STF iPhone 18 Pro 256GB", price: 467.000 },
  { name: "Inst 24M STF iPhone 18 Pro 256GB", price: 467.000 },
  { name: "Inst 12M CEM iPhone 18 Pro 256GB", price: 467.000 },
  { name: "Inst 18M CEM iPhone 18 Pro 256GB", price: 467.000 },
  { name: "Inst 24M CEM iPhone 18 Pro 256GB", price: 467.000 },
  { name: "Inst 12M CEM-22 iPhone 18 Pro 256GB", price: 467.000 },
  { name: "Inst 18M CEM-22 iPhone 18 Pro 256GB", price: 467.000 },
  { name: "Inst 24M CEM-22 iPhone 18 Pro 256GB", price: 467.000 },
  { name: "Inst 12M ULTM iPhone 18 Pro 256GB", price: 467.000 },
  { name: "Inst 18M ULTM iPhone 18 Pro 256GB", price: 467.000 },
  { name: "Inst 24M ULTM iPhone 18 Pro 256GB", price: 467.000 },
  { name: "DDS Inst 24M STF iPhone 18 Pro 256GB TechWoven Case", price: 1236.000 },
  { name: "Cash iPhone 18 Pro 256GB Infinity", price: 588.000 },
  { name: "Inst 12M iPhone 18 Pro 256GB Infinity", price: 588.000 },
  { name: "Inst 18M iPhone 18 Pro 256GB Infinity", price: 588.000 },
  { name: "Inst 24M iPhone 18 Pro 256GB Infinity", price: 588.000 },
  { name: "One Plan Max 2 - Inst 24M iPhone 18 Pro 256GB Infinity", price: 288.000 },
  { name: "One Plan Max - Inst 24M iPhone 18 Pro 256GB Infinity", price: 188.000 },
  { name: "One Plan Plus 2 - Inst 24M iPhone 18 Pro 256GB Infinity", price: 388.000 },
  { name: "One Plan Plus - Inst 24M iPhone 18 Pro 256GB Infinity", price: 288.000 },
  { name: "Inst 12M STF iPhone 18 Pro 256GB Infinity", price: 489.000 },
  { name: "Inst 18M STF iPhone 18 Pro 256GB Infinity", price: 489.000 },
  { name: "Inst 24M STF iPhone 18 Pro 256GB Infinity", price: 489.000 },
  { name: "Inst 12M CEM iPhone 18 Pro 256GB Infinity", price: 489.000 },
  { name: "Inst 18M CEM iPhone 18 Pro 256GB Infinity", price: 489.000 },
  { name: "Inst 24M CEM iPhone 18 Pro 256GB Infinity", price: 489.000 },
  { name: "Inst 12M CEM-22 iPhone 18 Pro 256GB Infinity", price: 489.000 },
  { name: "Inst 18M CEM-22 iPhone 18 Pro 256GB Infinity", price: 489.000 },
  { name: "Inst 24M CEM-22 iPhone 18 Pro 256GB Infinity", price: 489.000 },
  { name: "Inst 12M ULTM iPhone 18 Pro 256GB Infinity", price: 489.000 },
  { name: "Inst 18M ULTM iPhone 18 Pro 256GB Infinity", price: 489.000 },
  { name: "Inst 24M ULTM iPhone 18 Pro 256GB Infinity", price: 489.000 },
  { name: "DDS Inst 24M iPhone 18 Pro 256GB Infinity", price: 489.000 },
  { name: "DDS DP Inst 24M iPhone 18 Pro 256GB Infinity", price: 203.000 },
  { name: "DDS BTA TWO iPhone 18 Pro 256GB Infinity", price: 978.000 },
  { name: "Cash iPhone 18 Pro 256GB Clear Case", price: 588.000 },
  { name: "Inst 12M iPhone 18 Pro 256GB Clear Case", price: 588.000 },
  { name: "Inst 18M iPhone 18 Pro 256GB Clear Case", price: 588.000 },
  { name: "Inst 24M iPhone 18 Pro 256GB Clear Case", price: 588.000 },
  { name: "One Plan Max 2 - Inst 24M iPhone 18 Pro 256GB Clear Case", price: 288.000 },
  { name: "One Plan Max - Inst 24M iPhone 18 Pro 256GB Clear Case", price: 188.000 },
  { name: "One Plan Plus 2 - Inst 24M iPhone 18 Pro 256GB Clear Case", price: 388.000 },
  { name: "One Plan Plus - Inst 24M iPhone 18 Pro 256GB Clear Case", price: 288.000 },
  { name: "Inst 12M STF iPhone 18 Pro 256GB Clear Case", price: 489.000 },
  { name: "Inst 18M STF iPhone 18 Pro 256GB Clear Case", price: 489.000 },
  { name: "Inst 24M STF iPhone 18 Pro 256GB Clear Case", price: 489.000 },
  { name: "Inst 12M CEM iPhone 18 Pro 256GB Clear Case", price: 489.000 },
  { name: "Inst 18M CEM iPhone 18 Pro 256GB Clear Case", price: 489.000 },
  { name: "Inst 24M CEM iPhone 18 Pro 256GB Clear Case", price: 489.000 },
  { name: "Inst 12M CEM-22 iPhone 18 Pro 256GB Clear Case", price: 489.000 },
  { name: "Inst 18M CEM-22 iPhone 18 Pro 256GB Clear Case", price: 489.000 },
  { name: "Inst 24M CEM-22 iPhone 18 Pro 256GB Clear Case", price: 489.000 },
  { name: "Inst 12M ULTM iPhone 18 Pro 256GB Clear Case", price: 489.000 },
  { name: "Inst 18M ULTM iPhone 18 Pro 256GB Clear Case", price: 489.000 },
  { name: "Inst 24M ULTM iPhone 18 Pro 256GB Clear Case", price: 489.000 },
  { name: "EGB 18M iPhone 18 Pro Max 256GB-B", price: 613.000 },
  { name: "BTA 1M 3 iPhone 18 Pro Max 256GB - 4 iPhone 18 Pro 256GB", price: 4103.000 },
  { name: "Cash iPhone 18 Pro Max 256GB", price: 613.000 },
  { name: "DDS Inst 24M STF iPhone 18 Pro Max 256GB Infinity", price: 527.000 },
  { name: "BTA 1M STF iPhone 18 Pro Max 256GB", price: 505.000 },
  { name: "EGB 24M iPhone 18 Pro Max 256GB-A", price: 505.000 },
  { name: "EGB 12M iPhone 18 Pro Max 256GB-A", price: 505.000 },
  { name: "EGB 18M iPhone 18 Pro Max 256GB-A", price: 505.000 },
  { name: "EGB 24M iPhone 18 Pro Max 256GB-B", price: 613.000 },
  { name: "EGB 12M iPhone 18 Pro Max 256GB-B", price: 613.000 },
  { name: "DDS One Plan Plus - Inst 24M iPhone 18 Pro Max 256GB Infinity", price: 33.500 },
  { name: "Cash iPhone 18 Pro Max 256GB TechWoven Case", price: 635.000 },
  { name: "Inst 12M iPhone 18 Pro Max 256GB TechWoven Case", price: 635.000 },
  { name: "Inst 18M iPhone 18 Pro Max 256GB TechWoven Case", price: 635.000 },
  { name: "Inst 24M iPhone 18 Pro Max 256GB TechWoven Case", price: 635.000 },
  { name: "One Plan Max 2 - Inst 24M iPhone 18 Pro Max 256GB TechWoven Case", price: 335.000 },
  { name: "One Plan Max - Inst 24M iPhone 18 Pro Max 256GB TechWoven Case", price: 235.000 },
  { name: "One Plan Plus 2 - Inst 24M iPhone 18 Pro Max 256GB TechWoven Case", price: 435.000 },
  { name: "One Plan Plus - Inst 24M iPhone 18 Pro Max 256GB TechWoven Case", price: 335.000 },
  { name: "Inst 12M STF iPhone 18 Pro Max 256GB TechWoven Case", price: 527.000 },
  { name: "Inst 18M STF iPhone 18 Pro Max 256GB TechWoven Case", price: 527.000 },
  { name: "Inst 24M STF iPhone 18 Pro Max 256GB TechWoven Case", price: 527.000 },
  { name: "Inst 12M CEM iPhone 18 Pro Max 256GB TechWoven Case", price: 527.000 },
  { name: "Inst 18M CEM iPhone 18 Pro Max 256GB TechWoven Case", price: 527.000 },
  { name: "Inst 24M CEM iPhone 18 Pro Max 256GB TechWoven Case", price: 527.000 },
  { name: "Inst 12M CEM-22 iPhone 18 Pro Max 256GB TechWoven Case", price: 527.000 },
  { name: "Inst 18M CEM-22 iPhone 18 Pro Max 256GB TechWoven Case", price: 527.000 },
  { name: "Inst 24M CEM-22 iPhone 18 Pro Max 256GB TechWoven Case", price: 527.000 },
  { name: "Inst 12M ULT iPhone 18 Pro Max 256GB TechWoven Case", price: 527.000 },
  { name: "Inst 18M ULT iPhone 18 Pro Max 256GB TechWoven Case", price: 527.000 },
  { name: "Inst 24M ULT iPhone 18 Pro Max 256GB TechWoven Case", price: 527.000 },
  { name: "Inst 12M ULTM iPhone 18 Pro Max 256GB TechWoven Case", price: 527.000 },
  { name: "Inst 18M ULTM iPhone 18 Pro Max 256GB TechWoven Case", price: 527.000 },
  { name: "Inst 24M ULTM iPhone 18 Pro Max 256GB TechWoven Case", price: 527.000 },
  { name: "Cash iPhone 18 Pro Max 256GB Clear Case", price: 635.000 },
  { name: "Inst 12M iPhone 18 Pro Max 256GB Clear Case", price: 635.000 },
  { name: "Inst 18M iPhone 18 Pro Max 256GB Clear Case", price: 635.000 },
  { name: "Inst 24M iPhone 18 Pro Max 256GB Clear Case", price: 635.000 },
  { name: "One Plan Max 2 - Inst 24M iPhone 18 Pro Max 256GB Clear Case", price: 335.000 },
  { name: "One Plan Max - Inst 24M iPhone 18 Pro Max 256GB Clear Case", price: 235.000 },
  { name: "One Plan Plus 2 - Inst 24M iPhone 18 Pro Max 256GB Clear Case", price: 435.000 },
  { name: "One Plan Plus - Inst 24M iPhone 18 Pro Max 256GB Clear Case", price: 335.000 },
  { name: "Inst 12M STF iPhone 18 Pro Max 256GB Clear Case", price: 527.000 },
  { name: "Inst 18M STF iPhone 18 Pro Max 256GB Clear Case", price: 527.000 },
  { name: "Inst 24M STF iPhone 18 Pro Max 256GB Clear Case", price: 527.000 },
  { name: "Inst 12M CEM iPhone 18 Pro Max 256GB Clear Case", price: 527.000 },
  { name: "Inst 18M CEM iPhone 18 Pro Max 256GB Clear Case", price: 527.000 },
  { name: "Inst 24M CEM iPhone 18 Pro Max 256GB Clear Case", price: 527.000 },
  { name: "Inst 12M CEM-22 iPhone 18 Pro Max 256GB Clear Case", price: 527.000 },
  { name: "Inst 18M CEM-22 iPhone 18 Pro Max 256GB Clear Case", price: 527.000 },
  { name: "Inst 24M CEM-22 iPhone 18 Pro Max 256GB Clear Case", price: 527.000 },
  { name: "Inst 12M ULTM iPhone 18 Pro Max 256GB Clear Case", price: 527.000 },
  { name: "Inst 18M ULTM iPhone 18 Pro Max 256GB Clear Case", price: 527.000 },
  { name: "Inst 24M ULTM iPhone 18 Pro Max 256GB Clear Case", price: 527.000 },
  { name: "Cash iPhone 18 Pro Max 256GB Silicone Case", price: 635.000 },
  { name: "Inst 12M iPhone 18 Pro Max 256GB Silicone Case", price: 635.000 },
  { name: "Inst 18M iPhone 18 Pro Max 256GB Silicone Case", price: 635.000 },
  { name: "Inst 24M iPhone 18 Pro Max 256GB Silicone Case", price: 635.000 },
  { name: "One Plan Max 2 - Inst 24M iPhone 18 Pro Max 256GB Silicone Case", price: 335.000 },
  { name: "One Plan Max - Inst 24M iPhone 18 Pro Max 256GB Silicone Case", price: 235.000 },
  { name: "One Plan Plus 2 - Inst 24M iPhone 18 Pro Max 256GB Silicone Case", price: 435.000 },
  { name: "One Plan Plus - Inst 24M iPhone 18 Pro Max 256GB Silicone Case", price: 335.000 },
  { name: "Inst 12M STF iPhone 18 Pro Max 256GB Silicone Case", price: 527.000 },
  { name: "Inst 18M STF iPhone 18 Pro Max 256GB Silicone Case", price: 527.000 },
  { name: "Inst 24M STF iPhone 18 Pro Max 256GB Silicone Case", price: 527.000 },
  { name: "Inst 12M CEM iPhone 18 Pro Max 256GB Silicone Case", price: 527.000 },
  { name: "Inst 18M CEM iPhone 18 Pro Max 256GB Silicone Case", price: 527.000 },
  { name: "Inst 24M CEM iPhone 18 Pro Max 256GB Silicone Case", price: 527.000 },
  { name: "Inst 12M CEM-22 iPhone 18 Pro Max 256GB Silicone Case", price: 527.000 },
  { name: "Inst 18M CEM-22 iPhone 18 Pro Max 256GB Silicone Case", price: 527.000 },
  { name: "Inst 24M CEM-22 iPhone 18 Pro Max 256GB Silicone Case", price: 527.000 },
  { name: "Inst 12M ULT iPhone 18 Pro Max 256GB Silicone Case", price: 527.000 },
  { name: "Inst 18M ULT iPhone 18 Pro Max 256GB Silicone Case", price: 527.000 },
  { name: "Inst 24M ULT iPhone 18 Pro Max 256GB Silicone Case", price: 527.000 },
  { name: "Inst 12M ULTM iPhone 18 Pro Max 256GB Silicone Case", price: 527.000 },
  { name: "Inst 12M ULT iPhone 18 Pro Max 256GB Infinity", price: 527.000 },
  { name: "Inst 18M ULT iPhone 18 Pro Max 256GB Infinity", price: 527.000 },
  { name: "Inst 24M ULT iPhone 18 Pro Max 256GB Infinity", price: 527.000 },
  { name: "Inst 18M ULTM iPhone 18 Pro Max 256GB Silicone Case", price: 527.000 },
  { name: "Inst 24M ULTM iPhone 18 Pro Max 256GB Silicone Case", price: 527.000 },
  { name: "Inst 12M ULT iPhone 18 Pro Max 256GB Clear Case", price: 527.000 },
  { name: "Inst 18M ULT iPhone 18 Pro Max 256GB Clear Case", price: 527.000 },
  { name: "Inst 24M ULT iPhone 18 Pro Max 256GB Clear Case", price: 527.000 },
  { name: "DDS Inst 12M iPhone 18 Pro Max 256GB TechWoven Case", price: 4023.500 },
  { name: "Inst 12M STF iPhone 18 Pro Max 256GB", price: 505.000 },
  { name: "Inst 18M STF iPhone 18 Pro Max 256GB", price: 505.000 },
  { name: "Inst 24M STF iPhone 18 Pro Max 256GB", price: 505.000 },
  { name: "Inst 24M STF iPhone 18 Pro Max 256GB + AirPods 5", price: 569.000 },
  { name: "Cash iPhone 18 Pro Max 256GB Infinity", price: 635.000 },
  { name: "Inst 12M iPhone 18 Pro Max 256GB Infinity", price: 635.000 },
  { name: "Inst 18M iPhone 18 Pro Max 256GB Infinity", price: 635.000 },
  { name: "Inst 24M iPhone 18 Pro Max 256GB Infinity", price: 635.000 },
  { name: "One Plan Max 2 - Inst 24M iPhone 18 Pro Max 256GB Infinity", price: 335.000 },
  { name: "One Plan Max - Inst 24M iPhone 18 Pro Max 256GB Infinity", price: 235.000 },
  { name: "One Plan Plus 2 - Inst 24M iPhone 18 Pro Max 256GB Infinity", price: 435.000 },
  { name: "One Plan Plus - Inst 24M iPhone 18 Pro Max 256GB Infinity", price: 335.000 },
  { name: "Inst 12M STF iPhone 18 Pro Max 256GB Infinity", price: 527.000 },
  { name: "Inst 18M STF iPhone 18 Pro Max 256GB Infinity", price: 527.000 },
  { name: "Inst 24M STF iPhone 18 Pro Max 256GB Infinity", price: 527.000 },
  { name: "Inst 12M CEM iPhone 18 Pro Max 256GB Infinity", price: 527.000 },
  { name: "Inst 18M CEM iPhone 18 Pro Max 256GB Infinity", price: 527.000 },
  { name: "Inst 24M CEM iPhone 18 Pro Max 256GB Infinity", price: 527.000 },
  { name: "Inst 12M CEM-22 iPhone 18 Pro Max 256GB Infinity", price: 527.000 },
  { name: "Inst 18M CEM-22 iPhone 18 Pro Max 256GB Infinity", price: 527.000 },
  { name: "Inst 24M CEM-22 iPhone 18 Pro Max 256GB Infinity", price: 527.000 },
  { name: "Inst 12M ULTM iPhone 18 Pro Max 256GB Infinity", price: 527.000 },
  { name: "Inst 18M ULTM iPhone 18 Pro Max 256GB Infinity", price: 527.000 },
  { name: "Inst 24M ULTM iPhone 18 Pro Max 256GB Infinity", price: 527.000 },

  // --- iPhone Duo 512GB Bundles ---
  { name: "Inst 18M STF iPhone Duo 512GB Duo Folio with Kickstand", price: 905.000 },
  { name: "Inst 24M STF iPhone Duo 512GB Duo Folio with Kickstand", price: 905.000 },
  { name: "Inst 12M STF iPhone Duo 512GB Duo Case", price: 885.000 },
  { name: "Inst 18M STF iPhone Duo 512GB Duo Case", price: 885.000 },
  { name: "Inst 24M STF iPhone Duo 512GB Duo Case", price: 885.000 },
  { name: "Inst 12M ULT iPhone Duo 512GB", price: 855.000 },
  { name: "Inst 18M ULT iPhone Duo 512GB", price: 855.000 },
  { name: "Inst 24M ULT iPhone Duo 512GB", price: 855.000 },
  { name: "Inst 12M ULT iPhone Duo 512GB Infinity", price: 885.000 },
  { name: "Inst 18M ULT iPhone Duo 512GB Infinity", price: 885.000 },
  { name: "Inst 24M ULT iPhone Duo 512GB Infinity", price: 885.000 },
  { name: "Inst 12M ULT iPhone Duo 512GB Duo Folio with Kickstand", price: 905.000 },
  { name: "Inst 18M ULT iPhone Duo 512GB Duo Folio with Kickstand", price: 905.000 },
  { name: "Inst 24M ULT iPhone Duo 512GB Duo Folio with Kickstand", price: 905.000 },
  { name: "Inst 12M ULT iPhone Duo 512GB Duo Case", price: 885.000 },
  { name: "Inst 18M ULT iPhone Duo 512GB Duo Case", price: 885.000 },
  { name: "Inst 24M ULT iPhone Duo 512GB Duo Case", price: 885.000 },
  { name: "Inst 12M ULTM iPhone Duo 512GB", price: 855.000 },
  { name: "Inst 18M ULTM iPhone Duo 512GB", price: 855.000 },
  { name: "Inst 24M ULTM iPhone Duo 512GB", price: 855.000 },
  { name: "Inst 12M ULTM iPhone Duo 512GB Infinity", price: 885.000 },
  { name: "Inst 18M ULTM iPhone Duo 512GB Infinity", price: 885.000 },
  { name: "Inst 24M ULTM iPhone Duo 512GB Infinity", price: 885.000 },
  { name: "Inst 12M ULTM iPhone Duo 512GB Duo Folio with Kickstand", price: 905.000 },
  { name: "Inst 18M ULTM iPhone Duo 512GB Duo Folio with Kickstand", price: 905.000 },
  { name: "Inst 24M ULTM iPhone Duo 512GB Duo Folio with Kickstand", price: 905.000 },
  { name: "Inst 12M ULTM iPhone Duo 512GB Duo Case", price: 885.000 },
  { name: "Inst 18M ULTM iPhone Duo 512GB Duo Case", price: 885.000 },
  { name: "Inst 24M ULTM iPhone Duo 512GB Duo Case", price: 885.000 },
  { name: "Cash iPhone Duo 512GB", price: 1036.000 },
  { name: "Inst 12M iPhone Duo 512GB", price: 1036.000 },
  { name: "Inst 18M iPhone Duo 512GB", price: 1036.000 },
  { name: "Inst 24M iPhone Duo 512GB", price: 1036.000 },
  { name: "Cash iPhone Duo 512GB Infinity", price: 1066.000 },
  { name: "Inst 12M iPhone Duo 512GB Infinity", price: 1066.000 },
  { name: "Inst 18M iPhone Duo 512GB Infinity", price: 1066.000 },
  { name: "Inst 24M iPhone Duo 512GB Infinity", price: 1066.000 },
  { name: "Cash iPhone Duo 512GB Duo Folio with Kickstand", price: 1086.000 },
  { name: "Inst 12M iPhone Duo 512GB Duo Folio with Kickstand", price: 1086.000 },
  { name: "Inst 18M iPhone Duo 512GB Duo Folio with Kickstand", price: 1086.000 },
  { name: "Inst 24M iPhone Duo 512GB Duo Folio with Kickstand", price: 1086.000 },
  { name: "Cash iPhone Duo 512GB Duo Case", price: 1066.000 },
  { name: "Inst 12M iPhone Duo 512GB Duo Case", price: 1066.000 },
  { name: "Inst 18M iPhone Duo 512GB Duo Case", price: 1066.000 },
  { name: "Inst 24M iPhone Duo 512GB Duo Case", price: 1066.000 },
  { name: "Inst 12M CEM iPhone Duo 512GB", price: 855.000 },
  { name: "Inst 18M CEM iPhone Duo 512GB", price: 855.000 },
  { name: "Inst 24M CEM iPhone Duo 512GB", price: 855.000 },
  { name: "Inst 12M CEM iPhone Duo 512GB Infinity", price: 885.000 },
  { name: "Inst 18M CEM iPhone Duo 512GB Infinity", price: 885.000 },
  { name: "Inst 24M CEM iPhone Duo 512GB Infinity", price: 885.000 },
  { name: "Inst 12M CEM iPhone Duo 512GB Duo Folio with Kickstand", price: 905.000 },
  { name: "Inst 18M CEM iPhone Duo 512GB Duo Folio with Kickstand", price: 905.000 },
  { name: "Inst 24M CEM iPhone Duo 512GB Duo Folio with Kickstand", price: 905.000 },
  { name: "Inst 12M CEM iPhone Duo 512GB Duo Case", price: 885.000 },
  { name: "Inst 18M CEM iPhone Duo 512GB Duo Case", price: 885.000 },
  { name: "Inst 24M CEM iPhone Duo 512GB Duo Case", price: 885.000 },
  { name: "Inst 12M CEM-22 iPhone Duo 512GB", price: 855.000 },
  { name: "Inst 18M CEM-22 iPhone Duo 512GB", price: 855.000 },
  { name: "Inst 24M CEM-22 iPhone Duo 512GB", price: 855.000 },
  { name: "Inst 12M CEM-22 iPhone Duo 512GB Infinity", price: 885.000 },
  { name: "Inst 18M CEM-22 iPhone Duo 512GB Infinity", price: 885.000 },
  { name: "Inst 24M CEM-22 iPhone Duo 512GB Infinity", price: 885.000 },
  { name: "Inst 12M CEM-22 iPhone Duo 512GB Duo Folio with Kickstand", price: 905.000 },
  { name: "Inst 18M CEM-22 iPhone Duo 512GB Duo Folio with Kickstand", price: 905.000 },
  { name: "Inst 24M CEM-22 iPhone Duo 512GB Duo Folio with Kickstand", price: 905.000 },
  { name: "Inst 12M CEM-22 iPhone Duo 512GB Duo Case", price: 885.000 },
  { name: "Inst 18M CEM-22 iPhone Duo 512GB Duo Case", price: 885.000 },
  { name: "Inst 24M CEM-22 iPhone Duo 512GB Duo Case", price: 885.000 },
  { name: "One Plan Max 2 - Inst 24M iPhone Duo 512GB", price: 736.000 },
  { name: "One Plan Max 2 - Inst 24M iPhone Duo 512GB Infinity", price: 766.000 },
  { name: "One Plan Max 2 - Inst 24M iPhone Duo 512GB Duo Folio with Kickstand", price: 786.000 },
  { name: "One Plan Max 2 - Inst 24M iPhone Duo 512GB Duo Case", price: 766.000 },
  { name: "One Plan Max - Inst 24M iPhone Duo 512GB", price: 636.000 },
  { name: "One Plan Max - Inst 24M iPhone Duo 512GB Infinity", price: 666.000 },
  { name: "One Plan Max - Inst 24M iPhone Duo 512GB Duo Folio with Kickstand", price: 686.000 },
  { name: "One Plan Max - Inst 24M iPhone Duo 512GB Duo Case", price: 666.000 },
  { name: "One Plan Plus 2 - Inst 24M iPhone Duo 512GB", price: 836.000 },
  { name: "One Plan Plus 2 - Inst 24M iPhone Duo 512GB Infinity", price: 866.000 },
  { name: "One Plan Plus 2 - Inst 24M iPhone Duo 512GB Duo Folio with Kickstand", price: 886.000 },
  { name: "One Plan Plus 2 - Inst 24M iPhone Duo 512GB Duo Case", price: 866.000 },
  { name: "One Plan Plus - Inst 24M iPhone Duo 512GB", price: 736.000 },
  { name: "One Plan Plus - Inst 24M iPhone Duo 512GB Infinity", price: 766.000 },
  { name: "One Plan Plus - Inst 24M iPhone Duo 512GB Duo Folio with Kickstand", price: 786.000 },
  { name: "One Plan Plus - Inst 24M iPhone Duo 512GB Duo Case", price: 766.000 },
  { name: "Inst 12M STF iPhone Duo 512GB", price: 855.000 },
  { name: "Inst 18M STF iPhone Duo 512GB", price: 855.000 },
  { name: "Inst 24M STF iPhone Duo 512GB", price: 855.000 },
  { name: "Inst 12M STF iPhone Duo 512GB Infinity", price: 885.000 },
  { name: "Inst 18M STF iPhone Duo 512GB Infinity", price: 885.000 },
  { name: "Inst 24M STF iPhone Duo 512GB Infinity", price: 885.000 },
  { name: "Inst 12M STF iPhone Duo 512GB Duo Folio with Kickstand", price: 905.000 },
  { name: "EGB 24M iPhone Duo 512GB-A", price: 855.000 },
  { name: "EGB 24M iPhone Duo 512GB Infinity-A", price: 885.000 },
  { name: "EGB 24M iPhone Duo 512GB Duo Folio with Kickstand-A", price: 905.000 },
  { name: "EGB 24M iPhone Duo 512GB Duo Case-A", price: 885.000 },
  { name: "EGB BTA iPhone Duo 512GB", price: 1036.000 },
  { name: "EGB BTA iPhone Duo 512GB Duo Case", price: 1066.000 },
  { name: "EGB BTA iPhone Duo 512GB Duo Folio with Kickstand", price: 1086.000 },
  { name: "EGB 12M iPhone Duo 512GB-A", price: 855.000 },
  { name: "EGB 12M iPhone Duo 512GB Duo Case-A", price: 885.000 },
  { name: "EGB 12M iPhone Duo 512GB Duo Folio with Kickstand-A", price: 905.000 },
  { name: "EGB 12M iPhone Duo 512GB Infinity-A", price: 885.000 },
  { name: "EGB BTA iPhone Duo 512GB Infinity", price: 1066.000 },

  // --- iPhone Duo 2TB Bundles ---
  { name: "Inst 24M ULTM iPhone Duo 2TB Infinity", price: 1273.000 },
  { name: "Inst 12M ULTM iPhone Duo 2TB Duo Case", price: 1273.000 },
  { name: "Inst 18M ULTM iPhone Duo 2TB Duo Case", price: 1273.000 },
  { name: "Inst 24M ULTM iPhone Duo 2TB Duo Case", price: 1273.000 },
  { name: "Inst 12M ULTM iPhone Duo 2TB Duo Folio with Kickstand", price: 1293.000 },
  { name: "Inst 18M ULTM iPhone Duo 2TB Duo Folio with Kickstand", price: 1293.000 },
  { name: "Inst 24M ULTM iPhone Duo 2TB Duo Folio with Kickstand", price: 1293.000 },
  { name: "Cash iPhone Duo 2TB", price: 1508.000 },
  { name: "Inst 12M iPhone Duo 2TB", price: 1508.000 },
  { name: "Inst 18M iPhone Duo 2TB", price: 1508.000 },
  { name: "Inst 24M iPhone Duo 2TB", price: 1508.000 },
  { name: "Cash iPhone Duo 2TB Infinity", price: 1538.000 },
  { name: "Inst 12M iPhone Duo 2TB Infinity", price: 1538.000 },
  { name: "Inst 18M iPhone Duo 2TB Infinity", price: 1538.000 },
  { name: "Inst 24M iPhone Duo 2TB Infinity", price: 1538.000 },
  { name: "Cash iPhone Duo 2TB Duo Case", price: 1538.000 },
  { name: "Inst 12M iPhone Duo 2TB Duo Case", price: 1538.000 },
  { name: "Inst 18M iPhone Duo 2TB Duo Case", price: 1538.000 },
  { name: "Inst 24M iPhone Duo 2TB Duo Case", price: 1538.000 },
  { name: "Cash iPhone Duo 2TB Duo Folio with Kickstand", price: 1558.000 },
  { name: "Inst 12M iPhone Duo 2TB Duo Folio with Kickstand", price: 1558.000 },
  { name: "Inst 18M iPhone Duo 2TB Duo Folio with Kickstand", price: 1558.000 },
  { name: "Inst 24M iPhone Duo 2TB Duo Folio with Kickstand", price: 1558.000 },
  { name: "Inst 12M CEM-22 iPhone Duo 2TB Duo Folio with Kickstand", price: 1293.000 },
  { name: "Inst 18M CEM-22 iPhone Duo 2TB Duo Folio with Kickstand", price: 1293.000 },
  { name: "Inst 24M CEM-22 iPhone Duo 2TB Duo Folio with Kickstand", price: 1293.000 },
  { name: "One Plan Max 2 - Inst 24M iPhone Duo 2TB", price: 1208.000 },
  { name: "One Plan Max 2 - Inst 24M iPhone Duo 2TB Infinity", price: 1238.000 },
  { name: "One Plan Max 2 - Inst 24M iPhone Duo 2TB Duo Case", price: 1238.000 },
  { name: "One Plan Max 2 - Inst 24M iPhone Duo 2TB Duo Folio with Kickstand", price: 1258.000 },
  { name: "One Plan Max - Inst 24M iPhone Duo 2TB", price: 1108.000 },
  { name: "One Plan Max - Inst 24M iPhone Duo 2TB Infinity", price: 1138.000 },
  { name: "One Plan Max - Inst 24M iPhone Duo 2TB Duo Case", price: 1138.000 },
  { name: "One Plan Max - Inst 24M iPhone Duo 2TB Duo Folio with Kickstand", price: 1158.000 },
  { name: "One Plan Plus 2 - Inst 24M iPhone Duo 2TB", price: 1308.000 },
  { name: "One Plan Plus 2 - Inst 24M iPhone Duo 2TB Infinity", price: 1338.000 },
  { name: "One Plan Plus 2 - Inst 24M iPhone Duo 2TB Duo Case", price: 1338.000 },
  { name: "One Plan Plus 2 - Inst 24M iPhone Duo 2TB Duo Folio with Kickstand", price: 1358.000 },
  { name: "One Plan Plus - Inst 24M iPhone Duo 2TB", price: 1208.000 },
  { name: "One Plan Plus - Inst 24M iPhone Duo 2TB Infinity", price: 1238.000 },
  { name: "One Plan Plus - Inst 24M iPhone Duo 2TB Duo Case", price: 1238.000 },
  { name: "One Plan Plus - Inst 24M iPhone Duo 2TB Duo Folio with Kickstand", price: 1258.000 },
  { name: "Inst 12M STF iPhone Duo 2TB", price: 1243.000 },
  { name: "Inst 18M STF iPhone Duo 2TB", price: 1243.000 },
  { name: "Inst 24M STF iPhone Duo 2TB", price: 1243.000 },
  { name: "Inst 12M STF iPhone Duo 2TB Infinity", price: 1273.000 },
  { name: "Inst 18M STF iPhone Duo 2TB Infinity", price: 1273.000 },
  { name: "Inst 24M STF iPhone Duo 2TB Infinity", price: 1273.000 },
  { name: "Inst 12M STF iPhone Duo 2TB Duo Case", price: 1273.000 },
  { name: "Inst 18M STF iPhone Duo 2TB Duo Case", price: 1273.000 },
  { name: "Inst 24M STF iPhone Duo 2TB Duo Case", price: 1273.000 },
  { name: "Inst 12M STF iPhone Duo 2TB Duo Folio with Kickstand", price: 1293.000 },
  { name: "Inst 18M STF iPhone Duo 2TB Duo Folio with Kickstand", price: 1293.000 },
  { name: "Inst 24M STF iPhone Duo 2TB Duo Folio with Kickstand", price: 1293.000 },
  { name: "Inst 12M ULT iPhone Duo 2TB", price: 1243.000 },
  { name: "Inst 18M ULT iPhone Duo 2TB", price: 1243.000 },
  { name: "Inst 24M ULT iPhone Duo 2TB", price: 1243.000 },
  { name: "Inst 12M ULT iPhone Duo 2TB Infinity", price: 1273.000 },
  { name: "Inst 18M ULT iPhone Duo 2TB Infinity", price: 1273.000 },
  { name: "Inst 24M ULT iPhone Duo 2TB Infinity", price: 1273.000 },
  { name: "Inst 12M ULT iPhone Duo 2TB Duo Case", price: 1273.000 },
  { name: "Inst 18M ULT iPhone Duo 2TB Duo Case", price: 1273.000 },
  { name: "Inst 24M ULT iPhone Duo 2TB Duo Case", price: 1273.000 },
  { name: "Inst 12M ULT iPhone Duo 2TB Duo Folio with Kickstand", price: 1293.000 },
  { name: "Inst 18M ULT iPhone Duo 2TB Duo Folio with Kickstand", price: 1293.000 },
  { name: "Inst 24M ULT iPhone Duo 2TB Duo Folio with Kickstand", price: 1293.000 },
  { name: "Inst 12M ULTM iPhone Duo 2TB", price: 1243.000 },
  { name: "Inst 18M ULTM iPhone Duo 2TB", price: 1243.000 },
  { name: "Inst 24M ULTM iPhone Duo 2TB", price: 1243.000 },
  { name: "Inst 12M ULTM iPhone Duo 2TB Infinity", price: 1273.000 },
  { name: "Inst 18M ULTM iPhone Duo 2TB Infinity", price: 1273.000 },
  { name: "Inst 12M CEM iPhone Duo 2TB", price: 1243.000 },
  { name: "Inst 18M CEM iPhone Duo 2TB", price: 1243.000 },
  { name: "Inst 24M CEM iPhone Duo 2TB", price: 1243.000 },
  { name: "Inst 12M CEM iPhone Duo 2TB Infinity", price: 1273.000 },
  { name: "Inst 18M CEM iPhone Duo 2TB Infinity", price: 1273.000 },
  { name: "Inst 24M CEM iPhone Duo 2TB Infinity", price: 1273.000 },
  { name: "Inst 12M CEM iPhone Duo 2TB Duo Case", price: 1273.000 },
  { name: "Inst 18M CEM iPhone Duo 2TB Duo Case", price: 1273.000 },
  { name: "Inst 24M CEM iPhone Duo 2TB Duo Case", price: 1273.000 },
  { name: "Inst 12M CEM iPhone Duo 2TB Duo Folio with Kickstand", price: 1293.000 },
  { name: "Inst 18M CEM iPhone Duo 2TB Duo Folio with Kickstand", price: 1293.000 },
  { name: "Inst 24M CEM iPhone Duo 2TB Duo Folio with Kickstand", price: 1293.000 },
  { name: "Inst 12M CEM-22 iPhone Duo 2TB", price: 1243.000 },
  { name: "Inst 18M CEM-22 iPhone Duo 2TB", price: 1243.000 },
  { name: "Inst 24M CEM-22 iPhone Duo 2TB", price: 1243.000 },
  { name: "Inst 12M CEM-22 iPhone Duo 2TB Infinity", price: 1273.000 },
  { name: "Inst 18M CEM-22 iPhone Duo 2TB Infinity", price: 1273.000 },
  { name: "Inst 24M CEM-22 iPhone Duo 2TB Infinity", price: 1273.000 },
  { name: "Inst 12M CEM-22 iPhone Duo 2TB Duo Case", price: 1273.000 },
  { name: "Inst 18M CEM-22 iPhone Duo 2TB Duo Case", price: 1273.000 },
  { name: "Inst 24M CEM-22 iPhone Duo 2TB Duo Case", price: 1273.000 },
  { name: "EGB 12M iPhone Duo 2TB-A", price: 1243.000 },
  { name: "EGB 12M iPhone Duo 2TB Duo Case-A", price: 1273.000 },
  { name: "EGB 12M iPhone Duo 2TB Duo Folio with Kickstand-A", price: 1293.000 },
  { name: "EGB 12M iPhone Duo 2TB Infinity-A", price: 1273.000 },
  { name: "EGB 24M iPhone Duo 2TB Duo Case-A", price: 1273.000 },
  { name: "EGB 24M iPhone Duo 2TB Duo Folio with Kickstand-A", price: 1293.000 },
  { name: "EGB 24M iPhone Duo 2TB Infinity-A", price: 1273.000 },
  { name: "EGB 24M iPhone Duo 2TB-A", price: 1243.000 },
  { name: "EGB BTA iPhone Duo 2TB Duo Folio with Kickstand", price: 1558.000 },
  { name: "EGB BTA iPhone Duo 2TB Infinity", price: 1538.000 },
  { name: "EGB BTA iPhone Duo 2TB Duo Case", price: 1538.000 },
  { name: "EGB BTA iPhone Duo 2TB", price: 1508.000 },

  // --- iPhone Duo 256GB Bundles ---
  { name: "Inst 24M ULTM iPhone Duo 256GB Infinity", price: 807.000 },
  { name: "Inst 12M ULTM iPhone Duo 256GB Duo Folio with Kickstand", price: 827.000 },
  { name: "Inst 18M ULTM iPhone Duo 256GB Duo Folio with Kickstand", price: 827.000 },
  { name: "Inst 24M ULTM iPhone Duo 256GB Duo Folio with Kickstand", price: 827.000 },
  { name: "Inst 12M ULTM iPhone Duo 256GB Duo Case", price: 807.000 },
  { name: "Inst 18M ULTM iPhone Duo 256GB Duo Case", price: 807.000 },
  { name: "Inst 24M ULTM iPhone Duo 256GB Duo Case", price: 807.000 },
  { name: "Cash iPhone Duo 256GB", price: 942.000 },
  { name: "Inst 12M iPhone Duo 256GB", price: 942.000 },
  { name: "Inst 18M iPhone Duo 256GB", price: 942.000 },
  { name: "Inst 24M iPhone Duo 256GB", price: 942.000 },
  { name: "Cash iPhone Duo 256GB Infinity", price: 972.000 },
  { name: "Inst 12M iPhone Duo 256GB Infinity", price: 972.000 },
  { name: "Inst 18M iPhone Duo 256GB Infinity", price: 972.000 },
  { name: "Inst 24M iPhone Duo 256GB Infinity", price: 972.000 },
  { name: "Cash iPhone Duo 256GB Duo Folio with Kickstand", price: 992.000 },
  { name: "Inst 12M iPhone Duo 256GB Duo Folio with Kickstand", price: 992.000 },
  { name: "Inst 18M iPhone Duo 256GB Duo Folio with Kickstand", price: 992.000 },
  { name: "Inst 24M iPhone Duo 256GB Duo Folio with Kickstand", price: 992.000 },
  { name: "Cash iPhone Duo 256GB Duo Case", price: 972.000 },
  { name: "Inst 12M iPhone Duo 256GB Duo Case", price: 972.000 },
  { name: "Inst 18M iPhone Duo 256GB Duo Case", price: 972.000 },
  { name: "Inst 24M iPhone Duo 256GB Duo Case", price: 972.000 },
  { name: "DDS BTA TWO iPhone DUO 256GB + 2 DUO case +  iPhone 18 Pro", price: 2532.000 },
  { name: "Inst 24M CEM-22 iPhone Duo 256GB Duo Case", price: 807.000 },
  { name: "One Plan Max 2 - Inst 24M iPhone Duo 256GB", price: 642.000 },
  { name: "One Plan Max 2 - Inst 24M iPhone Duo 256GB Infinity", price: 672.000 },
  { name: "One Plan Max 2 - Inst 24M iPhone Duo 256GB Duo Folio with Kickstand", price: 692.000 },
  { name: "One Plan Max 2 - Inst 24M iPhone Duo 256GB Duo Case", price: 672.000 },
  { name: "One Plan Max - Inst 24M iPhone Duo 256GB", price: 542.000 },
  { name: "One Plan Max - Inst 24M iPhone Duo 256GB Infinity", price: 572.000 },
  { name: "One Plan Max - Inst 24M iPhone Duo 256GB Duo Folio with Kickstand", price: 592.000 },
  { name: "One Plan Max - Inst 24M iPhone Duo 256GB Duo Case", price: 572.000 },
  { name: "One Plan Plus 2 - Inst 24M iPhone Duo 256GB", price: 742.000 },
  { name: "One Plan Plus 2 - Inst 24M iPhone Duo 256GB Infinity", price: 772.000 },
  { name: "One Plan Plus 2 - Inst 24M iPhone Duo 256GB Duo Folio with Kickstand", price: 792.000 },
  { name: "One Plan Plus 2 - Inst 24M iPhone Duo 256GB Duo Case", price: 772.000 },
  { name: "One Plan Plus - Inst 24M iPhone Duo 256GB", price: 642.000 },
  { name: "One Plan Plus - Inst 24M iPhone Duo 256GB Infinity", price: 672.000 },
  { name: "One Plan Plus - Inst 24M iPhone Duo 256GB Duo Folio with Kickstand", price: 692.000 },
  { name: "One Plan Plus - Inst 24M iPhone Duo 256GB Duo Case", price: 672.000 },
  { name: "Inst 12M STF iPhone Duo 256GB", price: 777.000 },
  { name: "Inst 18M STF iPhone Duo 256GB", price: 777.000 },
  { name: "Inst 24M STF iPhone Duo 256GB", price: 777.000 },
  { name: "Inst 12M STF iPhone Duo 256GB Infinity", price: 807.000 },
  { name: "Inst 18M STF iPhone Duo 256GB Infinity", price: 807.000 },
  { name: "Inst 24M STF iPhone Duo 256GB Infinity", price: 807.000 },
  { name: "Inst 12M STF iPhone Duo 256GB Duo Folio with Kickstand", price: 827.000 },
  { name: "Inst 18M STF iPhone Duo 256GB Duo Folio with Kickstand", price: 827.000 },
  { name: "Inst 24M STF iPhone Duo 256GB Duo Folio with Kickstand", price: 827.000 },
  { name: "Inst 12M STF iPhone Duo 256GB Duo Case", price: 807.000 },
  { name: "Inst 18M STF iPhone Duo 256GB Duo Case", price: 807.000 },
  { name: "Inst 24M STF iPhone Duo 256GB Duo Case", price: 807.000 },
  { name: "Inst 12M ULT iPhone Duo 256GB", price: 777.000 },
  { name: "Inst 18M ULT iPhone Duo 256GB", price: 777.000 },
  { name: "Inst 24M ULT iPhone Duo 256GB", price: 777.000 },
  { name: "Inst 12M ULT iPhone Duo 256GB Infinity", price: 807.000 },
  { name: "Inst 18M ULT iPhone Duo 256GB Infinity", price: 807.000 },
  { name: "Inst 24M ULT iPhone Duo 256GB Infinity", price: 807.000 },
  { name: "Inst 12M ULT iPhone Duo 256GB Duo Folio with Kickstand", price: 827.000 },
  { name: "Inst 18M ULT iPhone Duo 256GB Duo Folio with Kickstand", price: 827.000 },
  { name: "Inst 24M ULT iPhone Duo 256GB Duo Folio with Kickstand", price: 827.000 },
  { name: "Inst 12M ULT iPhone Duo 256GB Duo Case", price: 807.000 },
  { name: "Inst 18M ULT iPhone Duo 256GB Duo Case", price: 807.000 },
  { name: "Inst 24M ULT iPhone Duo 256GB Duo Case", price: 807.000 },
  { name: "Inst 12M ULTM iPhone Duo 256GB", price: 777.000 },
  { name: "Inst 18M ULTM iPhone Duo 256GB", price: 777.000 },
  { name: "Inst 24M ULTM iPhone Duo 256GB", price: 777.000 },
  { name: "Inst 12M ULTM iPhone Duo 256GB Infinity", price: 807.000 },
  { name: "Inst 18M ULTM iPhone Duo 256GB Infinity", price: 807.000 },
  { name: "Inst 12M CEM iPhone Duo 256GB", price: 777.000 },
  { name: "Inst 18M CEM iPhone Duo 256GB", price: 777.000 },
  { name: "Inst 24M CEM iPhone Duo 256GB", price: 777.000 },
  { name: "Inst 12M CEM iPhone Duo 256GB Infinity", price: 807.000 },
  { name: "Inst 18M CEM iPhone Duo 256GB Infinity", price: 807.000 },
  { name: "Inst 24M CEM iPhone Duo 256GB Infinity", price: 807.000 },
  { name: "Inst 12M CEM iPhone Duo 256GB Duo Folio with Kickstand", price: 827.000 },
  { name: "Inst 18M CEM iPhone Duo 256GB Duo Folio with Kickstand", price: 827.000 },
  { name: "Inst 24M CEM iPhone Duo 256GB Duo Folio with Kickstand", price: 827.000 },
  { name: "Inst 12M CEM iPhone Duo 256GB Duo Case", price: 807.000 },
  { name: "Inst 18M CEM iPhone Duo 256GB Duo Case", price: 807.000 },
  { name: "Inst 24M CEM iPhone Duo 256GB Duo Case", price: 807.000 },
  { name: "Inst 12M CEM-22 iPhone Duo 256GB", price: 777.000 },
  { name: "Inst 18M CEM-22 iPhone Duo 256GB", price: 777.000 },
  { name: "Inst 24M CEM-22 iPhone Duo 256GB", price: 777.000 },
  { name: "Inst 12M CEM-22 iPhone Duo 256GB Infinity", price: 807.000 },
  { name: "Inst 18M CEM-22 iPhone Duo 256GB Infinity", price: 807.000 },
  { name: "Inst 24M CEM-22 iPhone Duo 256GB Infinity", price: 807.000 },
  { name: "Inst 12M CEM-22 iPhone Duo 256GB Duo Folio with Kickstand", price: 827.000 },
  { name: "Inst 18M CEM-22 iPhone Duo 256GB Duo Folio with Kickstand", price: 827.000 },
  { name: "Inst 24M CEM-22 iPhone Duo 256GB Duo Folio with Kickstand", price: 827.000 },
  { name: "Inst 12M CEM-22 iPhone Duo 256GB Duo Case", price: 807.000 },
  { name: "Inst 18M CEM-22 iPhone Duo 256GB Duo Case", price: 807.000 },
  { name: "EGB 12M iPhone Duo 256GB Infinity-A", price: 807.000 },
  { name: "EGB 12M iPhone Duo 256GB Duo Case-A", price: 807.000 },
  { name: "EGB BTA iPhone Duo 256GB", price: 942.000 },
  { name: "EGB BTA iPhone Duo 256GB Infinity", price: 972.000 },
  { name: "EGB BTA iPhone Duo 256GB Duo Case", price: 972.000 },
  { name: "EGB BTA iPhone Duo 256GB Duo Folio with Kickstand", price: 992.000 },
  { name: "EGB 24M iPhone Duo 256GB-A", price: 777.000 },
  { name: "EGB 24M iPhone Duo 256GB Duo Case-A", price: 807.000 },
  { name: "EGB 24M iPhone Duo 256GB Duo Folio with Kickstand-A", price: 827.000 },
  { name: "EGB 24M iPhone Duo 256GB Infinity-A", price: 807.000 },
  { name: "EGB 12M iPhone Duo 256GB Duo Folio with Kickstand-A", price: 827.000 },
  { name: "EGB 12M iPhone Duo 256GB-A", price: 777.000 },

  // --- iPhone Duo 1TB Bundles ---
  { name: "Inst 24M ULTM iPhone Duo 1TB Infinity", price: 1040.000 },
  { name: "Inst 12M ULTM iPhone Duo 1TB Duo Folio with Kickstand", price: 1060.000 },
  { name: "Inst 18M ULTM iPhone Duo 1TB Duo Folio with Kickstand", price: 1060.000 },
  { name: "Inst 24M ULTM iPhone Duo 1TB Duo Folio with Kickstand", price: 1060.000 },
  { name: "Inst 12M ULTM iPhone Duo 1TB Duo Case", price: 1040.000 },
  { name: "Inst 18M ULTM iPhone Duo 1TB Duo Case", price: 1040.000 },
  { name: "Inst 24M ULTM iPhone Duo 1TB Duo Case", price: 1040.000 },
  { name: "Cash iPhone Duo 1TB", price: 1225.000 },
  { name: "Inst 12M iPhone Duo 1TB", price: 1225.000 },
  { name: "Inst 18M iPhone Duo 1TB", price: 1225.000 },
  { name: "Inst 24M iPhone Duo 1TB", price: 1225.000 },
  { name: "Cash iPhone Duo 1TB Infinity", price: 1255.000 },
  { name: "Inst 12M iPhone Duo 1TB Infinity", price: 1255.000 },
  { name: "Inst 18M iPhone Duo 1TB Infinity", price: 1255.000 },
  { name: "Inst 24M iPhone Duo 1TB Infinity", price: 1255.000 },
  { name: "Cash iPhone Duo 1TB Duo Folio with Kickstand", price: 1275.000 },
  { name: "Inst 12M iPhone Duo 1TB Duo Folio with Kickstand", price: 1275.000 },
  { name: "Inst 18M iPhone Duo 1TB Duo Folio with Kickstand", price: 1275.000 },
  { name: "Inst 24M iPhone Duo 1TB Duo Folio with Kickstand", price: 1275.000 },
  { name: "Cash iPhone Duo 1TB Duo Case", price: 1255.000 },
  { name: "Inst 12M iPhone Duo 1TB Duo Case", price: 1255.000 },
  { name: "Inst 18M iPhone Duo 1TB Duo Case", price: 1255.000 },
  { name: "Inst 24M iPhone Duo 1TB Duo Case", price: 1255.000 },
  { name: "Inst 24M CEM-22 iPhone Duo 1TB Duo Case", price: 1040.000 },
  { name: "One Plan Max 2 - Inst 24M iPhone Duo 1TB", price: 925.000 },
  { name: "One Plan Max 2 - Inst 24M iPhone Duo 1TB Infinity", price: 955.000 },
  { name: "One Plan Max 2 - Inst 24M iPhone Duo 1TB Duo Folio with Kickstand", price: 975.000 },
  { name: "One Plan Max 2 - Inst 24M iPhone Duo 1TB Duo Case", price: 955.000 },
  { name: "One Plan Max - Inst 24M iPhone Duo 1TB", price: 825.000 },
  { name: "One Plan Max - Inst 24M iPhone Duo 1TB Infinity", price: 855.000 },
  { name: "One Plan Max - Inst 24M iPhone Duo 1TB Duo Folio with Kickstand", price: 875.000 },
  { name: "One Plan Max - Inst 24M iPhone Duo 1TB Duo Case", price: 855.000 },
  { name: "One Plan Plus 2 - Inst 24M iPhone Duo 1TB", price: 1025.000 },
  { name: "One Plan Plus 2 - Inst 24M iPhone Duo 1TB Infinity", price: 1055.000 },
  { name: "One Plan Plus 2 - Inst 24M iPhone Duo 1TB Duo Folio with Kickstand", price: 1075.000 },
  { name: "One Plan Plus 2 - Inst 24M iPhone Duo 1TB Duo Case", price: 1055.000 },
  { name: "One Plan Plus - Inst 24M iPhone Duo 1TB", price: 925.000 },
  { name: "One Plan Plus - Inst 24M iPhone Duo 1TB Infinity", price: 955.000 },
  { name: "One Plan Plus - Inst 24M iPhone Duo 1TB Duo Folio with Kickstand", price: 975.000 },
  { name: "One Plan Plus - Inst 24M iPhone Duo 1TB Duo Case", price: 955.000 },
  { name: "Inst 12M STF iPhone Duo 1TB", price: 1010.000 },
  { name: "Inst 18M STF iPhone Duo 1TB", price: 1010.000 },
  { name: "Inst 24M STF iPhone Duo 1TB", price: 1010.000 },
  { name: "Inst 12M STF iPhone Duo 1TB Infinity", price: 1040.000 },
  { name: "Inst 18M STF iPhone Duo 1TB Infinity", price: 1040.000 },
  { name: "Inst 24M STF iPhone Duo 1TB Infinity", price: 1040.000 },
  { name: "Inst 12M STF iPhone Duo 1TB Duo Folio with Kickstand", price: 1060.000 },
  { name: "Inst 18M STF iPhone Duo 1TB Duo Folio with Kickstand", price: 1060.000 },
  { name: "Inst 24M STF iPhone Duo 1TB Duo Folio with Kickstand", price: 1060.000 },
  { name: "Inst 12M STF iPhone Duo 1TB Duo Case", price: 1040.000 },
  { name: "Inst 18M STF iPhone Duo 1TB Duo Case", price: 1040.000 },
  { name: "Inst 24M STF iPhone Duo 1TB Duo Case", price: 1040.000 },
  { name: "Inst 12M ULT iPhone Duo 1TB", price: 1010.000 },
  { name: "Inst 18M ULT iPhone Duo 1TB", price: 1010.000 },
  { name: "Inst 24M ULT iPhone Duo 1TB", price: 1010.000 },
  { name: "Inst 12M ULT iPhone Duo 1TB Infinity", price: 1040.000 },
  { name: "Inst 18M ULT iPhone Duo 1TB Infinity", price: 1040.000 },
  { name: "Inst 24M ULT iPhone Duo 1TB Infinity", price: 1040.000 },
  { name: "Inst 12M ULT iPhone Duo 1TB Duo Folio with Kickstand", price: 1060.000 },
  { name: "Inst 18M ULT iPhone Duo 1TB Duo Folio with Kickstand", price: 1060.000 },
  { name: "Inst 24M ULT iPhone Duo 1TB Duo Folio with Kickstand", price: 1060.000 },
  { name: "Inst 12M ULT iPhone Duo 1TB Duo Case", price: 1040.000 },
  { name: "Inst 18M ULT iPhone Duo 1TB Duo Case", price: 1040.000 },
  { name: "Inst 24M ULT iPhone Duo 1TB Duo Case", price: 1040.000 },
  { name: "Inst 12M ULTM iPhone Duo 1TB", price: 1010.000 },
  { name: "Inst 18M ULTM iPhone Duo 1TB", price: 1010.000 },
  { name: "Inst 24M ULTM iPhone Duo 1TB", price: 1010.000 },
  { name: "Inst 12M ULTM iPhone Duo 1TB Infinity", price: 1040.000 },
  { name: "Inst 18M ULTM iPhone Duo 1TB Infinity", price: 1040.000 },
  { name: "Inst 24M CEM iPhone Duo 1TB", price: 1010.000 },
  { name: "Inst 12M CEM iPhone Duo 1TB", price: 1010.000 },
  { name: "Inst 18M CEM iPhone Duo 1TB", price: 1010.000 },
  { name: "Inst 12M CEM iPhone Duo 1TB Infinity", price: 1040.000 },
  { name: "Inst 18M CEM iPhone Duo 1TB Infinity", price: 1040.000 },
  { name: "Inst 24M CEM iPhone Duo 1TB Infinity", price: 1040.000 },
  { name: "Inst 12M CEM iPhone Duo 1TB Duo Folio with Kickstand", price: 1060.000 },
  { name: "Inst 18M CEM iPhone Duo 1TB Duo Folio with Kickstand", price: 1060.000 },
  { name: "Inst 24M CEM iPhone Duo 1TB Duo Folio with Kickstand", price: 1060.000 },
  { name: "Inst 12M CEM iPhone Duo 1TB Duo Case", price: 1040.000 },
  { name: "Inst 18M CEM iPhone Duo 1TB Duo Case", price: 1040.000 },
  { name: "Inst 24M CEM iPhone Duo 1TB Duo Case", price: 1040.000 },
  { name: "Inst 12M CEM-22 iPhone Duo 1TB", price: 1010.000 },
  { name: "Inst 18M CEM-22 iPhone Duo 1TB", price: 1010.000 },
  { name: "Inst 24M CEM-22 iPhone Duo 1TB", price: 1010.000 },
  { name: "Inst 12M CEM-22 iPhone Duo 1TB Infinity", price: 1040.000 },
  { name: "Inst 18M CEM-22 iPhone Duo 1TB Infinity", price: 1040.000 },
  { name: "Inst 24M CEM-22 iPhone Duo 1TB Infinity", price: 1040.000 },
  { name: "Inst 12M CEM-22 iPhone Duo 1TB Duo Folio with Kickstand", price: 1060.000 },
  { name: "Inst 18M CEM-22 iPhone Duo 1TB Duo Folio with Kickstand", price: 1060.000 },
  { name: "Inst 24M CEM-22 iPhone Duo 1TB Duo Folio with Kickstand", price: 1060.000 },
  { name: "Inst 12M CEM-22 iPhone Duo 1TB Duo Case", price: 1040.000 },
  { name: "Inst 18M CEM-22 iPhone Duo 1TB Duo Case", price: 1040.000 },
  { name: "EGB 12M iPhone Duo 1TB Duo Case-A", price: 1040.000 },
  { name: "EGB 12M iPhone Duo 1TB Duo Folio with Kickstand-A", price: 1060.000 },
  { name: "EGB 12M iPhone Duo 1TB Infinity-A", price: 1040.000 },
  { name: "EGB 24M iPhone Duo 1TB Duo Case-A", price: 1040.000 },
  { name: "EGB 24M iPhone Duo 1TB Duo Folio with Kickstand-A", price: 1060.000 },
  { name: "EGB 24M iPhone Duo 1TB Infinity-A", price: 1040.000 },
  { name: "EGB 24M iPhone Duo 1TB-A", price: 1010.000 },
  { name: "EGB BTA iPhone Duo 1TB", price: 1225.000 },
  { name: "EGB BTA iPhone Duo 1TB Duo Case", price: 1255.000 },
  { name: "EGB BTA iPhone Duo 1TB Infinity", price: 1255.000 },
  { name: "EGB BTA iPhone Duo 1TB Duo Folio with Kickstand", price: 1275.000 },
  { name: "EGB 12M iPhone Duo 1TB-A", price: 1010.000 }
];
const DEFAULT_BUNDLES = {};
DEFAULT_BUNDLES_ARRAY.forEach(item => {
  DEFAULT_BUNDLES[item.name] = item.price;
});

// --- Translations ---
const I18N = {
  en: {
    appTitle: "Batelco Device Calculator",
    adminControl: "Admin Control",
    adminTitle: "Admin Controls: Packages & Device Bundles",
    addUpdatePackage: "Add / Update Package",
    targetTab: "Target Tab",
    tabPostpaid: "Postpaid",
    tabStandalone: "Standalone",
    pkgName: "Package Name / Value",
    cap0to6: "0–6 Months Cap (BD)",
    cap6to12: "6–12 Months Cap (BD)",
    cap12plus: "12+ Months Cap (BD)",
    savePackage: "Save Package",
    removePackage: "Remove Package",
    selectPkgToRemove: "Select Package to Remove",
    deletePackage: "Delete Package",
    addUpdateBundle: "Add / Update Device Bundle",
    bundleName: "Bundle Name",
    devicePrice: "Device Price (BD)",
    saveBundle: "Save Bundle",
    removeBundle: "Remove Device Bundle",
    selectBundleToRemove: "Select Bundle to Remove",
    tenureLabel: "Network Tenure / Age",
    tenure0to6: "0 to 6 Months",
    tenure6to12: "6 to 12 Months",
    tenure12plus: "12+ Months",
    segmentLabel: "Customer Segment",
    segmentMass: "Mass & High Consumer",
    segmentYouth: "Youth",
    packageLabel: "Package",
    saPackageLabel: "Standalone Package",
    riskLabel: "Risk",
    noRisk: "No Risk",
    lowRisk: "Low Risk",
    medRisk: "Medium Risk",
    highRisk: "High Risk",
    lowRisk1: "Low Risk (1 Mo)",
    medRisk2: "Medium Risk (2 Mo)",
    highRisk3: "High Risk (3 Mo)",
    termLabel: "Term (Months)",
    insuranceLabel: "Insurance Plan",
    insNone: "None",
    insDevice: "Device Insure",
    insInt: "Device Insure International",
    insVip: "Device Insure VIP",
    insAppleCare: "Apple Care Protect+",
    bundleLabel: "Device Bundle",
    searchBundle: "Search bundle...",
    deviceAmountLabel: "Device Amount (BD)",
    appleCharge: "Apple Monthly (+BD 1.100)",
    regFee: "Registration Fee (+BD 5.500)",
    resetBtn: "Reset",
    printBtn: "Print Quotation",
    lblCap: "Device Cap",
    lblGap: "More Than Cap",
    lblDeviceMonthly: "Device Monthly",
    lblInsMonthly: "Insurance Monthly",
    lblRiskDP: "Risk Down Payment",
    lblVat: "Device VAT",
    lblInsVat: "Insurance VAT",
    lblTotalUpfront: "Total Upfront",
    lblTotalMonthly: "Total Monthly",
    lblTotalMonthlyRental: "Total Monthly Included Rental Charges",
    signature: "Created by Ali Husain Ahmed 103879",
    selectPackage: "Select Package...",
    clientNamePlaceholder: "Customer Full Name (Optional)",
    clientMobilePlaceholder: "Mobile Number (Optional)",
    clientCprPlaceholder: "CPR / ID Number (Optional)",
    saveCalcBtn: "Save Calculation",
    viewHistoryBtn: "View History",
    historyTitle: "Calculation History",
    historyClose: "Close",
    historyLoading: "Loading your saved calculations...",
    historyEmpty: "No saved calculations yet.",
    historyDelete: "Delete",
    historyDeleteConfirm: "Delete this saved calculation?",
    historySaved: "Calculation saved successfully.",
    historySignIn: "Please sign in using Admin Control before saving or viewing your history.",
    historySaveError: "Could not save this calculation: "
  },
  ar: {
    appTitle: "حاسبة أجهزة بتلكو",
    adminControl: "لوحة التحكم",
    adminTitle: "لوحة التحكم: الباقات وحزم الأجهزة",
    addUpdatePackage: "إضافة / تحديث باقة",
    targetTab: "القسم المستهدف",
    tabPostpaid: "آجل الدفع (Postpaid)",
    tabStandalone: "باقات مستقلة (Standalone)",
    pkgName: "اسم / قيمة الباقة",
    cap0to6: "سقف 0-6 أشهر (د.ب)",
    cap6to12: "سقف 6-12 شهر (د.ب)",
    cap12plus: "سقف +12 شهر (د.ب)",
    savePackage: "حفظ الباقة",
    removePackage: "حذف باقة",
    selectPkgToRemove: "اختر الباقة للحذف",
    deletePackage: "حذف الباقة",
    addUpdateBundle: "إضافة / تحديث حزمة جهاز",
    bundleName: "اسم الحزمة",
    devicePrice: "سعر الجهاز (د.ب)",
    saveBundle: "حفظ الحزمة",
    removeBundle: "حذف حزمة جهاز",
    selectBundleToRemove: "اختر الحزمة للحذف",
    tenureLabel: "مدة الاشتراك في الشبكة",
    tenure0to6: "من 0 إلى 6 أشهر",
    tenure6to12: "من 6 إلى 12 شهرًا",
    tenure12plus: "+12 شهرًا (سنة فأكثر)",
    segmentLabel: "فئة المشترك",
    segmentMass: "المستهلكين العاليين والجدد (Mass & High)",
    segmentYouth: "الشباب (Youth)",
    packageLabel: "الباقة",
    saPackageLabel: "الباقة المستقلة",
    riskLabel: "نسبة المخاطرة (Risk)",
    noRisk: "بدون مخاطرة",
    lowRisk: "مخاطرة منخفضة",
    medRisk: "مخاطرة متوسطة",
    highRisk: "مخاطرة عالية",
    lowRisk1: "مخاطرة منخفضة (شهر)",
    medRisk2: "مخاطرة متوسطة (شهريين)",
    highRisk3: "مخاطرة عالية (3 أشهر)",
    termLabel: "مدة العقد (أشهر)",
    insuranceLabel: "خطة التأمين",
    insNone: "بدون تأمين",
    insDevice: "تأمين الجهاز",
    insInt: "تأمين الجهاز الدولي",
    insVip: "تأمين الجهاز VIP",
    insAppleCare: "Apple Care Protect+",
    bundleLabel: "حزمة الجهاز",
    searchBundle: "ابحث عن حزمة...",
    deviceAmountLabel: "مبلغ الجهاز (د.ب)",
    appleCharge: "رسوم أبل الشهرية (+1.100 د.ب)",
    regFee: "رسوم التسجيل (+5.500 د.ب)",
    resetBtn: "إعادة ضبط",
    printBtn: "طباعة عرض السعر",
    lblCap: "سقف الجهاز (Cap)",
    lblGap: "المبلغ الفائض عن السقف",
    lblDeviceMonthly: "قسط الجهاز الشهري",
    lblInsMonthly: "قسط التأمين الشهري",
    lblRiskDP: "الدفعة الأولى للمخاطرة",
    lblVat: "القيمة المضافة للجهاز",
    lblInsVat: "القيمة المضافة للتأمين",
    lblTotalUpfront: "إجمالي الدفع المقدم",
    lblTotalMonthly: "إجمالي القسط الشهري",
    lblTotalMonthlyRental: "إجمالي الشهر شامل إيجار الباقة",
    signature: "تم التطوير بواسطة علي حسين أحمد 103879",
    selectPackage: "اختر الباقة...",
    clientNamePlaceholder: "اسم العميل الكامل (اختياري)",
    clientMobilePlaceholder: "رقم الجوال (اختياري)",
    clientCprPlaceholder: "رقم الشخصي / CPR (اختياري)",
    saveCalcBtn: "حفظ العملية",
    viewHistoryBtn: "سجل العمليات",
    historyTitle: "سجل العمليات",
    historyClose: "إغلاق",
    historyLoading: "جارٍ تحميل العمليات المحفوظة...",
    historyEmpty: "لا توجد عمليات محفوظة حتى الآن.",
    historyDelete: "حذف",
    historyDeleteConfirm: "هل تريد حذف هذه العملية المحفوظة؟",
    historySaved: "تم حفظ العملية بنجاح.",
    historySignIn: "يرجى تسجيل الدخول عبر لوحة التحكم للوصول إلى سجل العمليات.",
    historySaveError: "تعذر حفظ العملية: "
  }
};

let currentLang = localStorage.getItem(STORAGE_KEYS.lang) || 'en';
// Package caps and bundles are loaded from Supabase by secure-admin-data.js.
// Local Storage is deliberately not used as the source of truth for business settings.
let PKG_CAPS = DEFAULT_PKG_CAPS;
let SA_PKG_CAPS = DEFAULT_SA_PKG_CAPS;
let BUNDLES_DATA = DEFAULT_BUNDLES;

function isChildPackage(pkg) {
  return [pkg?.key, pkg?.label].some(value => {
    const name = String(value ?? '').trim().toLowerCase().replace(/[_-]/g, ' ');
    return name === 'child' || /\bone\s+plan\s+child\b/.test(name);
  });
}

function normalizeCap(value, fallback = 0) {
  if (value === undefined) return fallback;
  if (value === null || value === 'Infinity' || value === Infinity) return Infinity;
  const cap = Number(value);
  return Number.isFinite(cap) && cap >= 0 ? cap : fallback;
}

function fixInfinity(list) {
  return list.map(p => {
    // The confirmed Child cap is tenure-based, not an installment-term rule.
    if (isChildPackage(p)) return { ...p, new: 400, mid: 400, existing: 500 };
    const newCap = normalizeCap(p.new);
    return {
      ...p,
      new: newCap,
      mid: normalizeCap(p.mid, newCap),
      existing: normalizeCap(p.existing, newCap)
    };
  });
}
PKG_CAPS = fixInfinity(PKG_CAPS);
SA_PKG_CAPS = fixInfinity(SA_PKG_CAPS);

function saveToLocalStorage() {
  // Only the language preference is local. Package and bundle data are stored in Supabase.
  localStorage.setItem(STORAGE_KEYS.lang, currentLang);
}

const INSURANCE_VAT_PLANS = {
  device: { 12: 3.90, 18: 5.85, 24: 7.80 },
  international: { 12: 5.10, 18: 7.65, 24: 10.20 },
  vip: { 12: 6.30, 18: 9.45, 24: 12.60 },
  applecare: { 12: 0, 18: 0, 24: 0 }
};

const INSURANCE_MONTHLY_RATES = {
  device: 3.25,
  international: 4.25,
  vip: 5.25,
  applecare: { 12: 10.12, 18: 6.7466666667, 24: 5.06 }
};

function getInsuranceMonthlyRate(insuranceType, termVal) {
  const rate = INSURANCE_MONTHLY_RATES[insuranceType];
  return rate && typeof rate === "object" ? (rate[termVal] || 0) : (rate || 0);
}

let tomSelectInstance = null;

const elements = {
  customer: document.getElementById('customer'),
  segment: document.getElementById('segment'),
  package: document.getElementById('package'),
  risk: document.getElementById('risk'),
  term: document.getElementById('term'),
  insurance: document.getElementById('insurance'),
  appleCharges: document.getElementById('appleCharges'),
  regFeeCheck: document.getElementById('regFeeCheck'),
  deviceInput: document.getElementById('device'),
  deviceBundleSelect: document.getElementById('deviceBundle'),

  // Optional client info elements
  clientName: document.getElementById('clientName'),
  clientMobile: document.getElementById('clientMobile'),
  clientCpr: document.getElementById('clientCpr'),
  printClientName: document.getElementById('printClientName'),
  printClientMobile: document.getElementById('printClientMobile'),
  printClientCpr: document.getElementById('printClientCpr'),

  cap: document.getElementById('cap'),
  gap: document.getElementById('gap'),
  deviceMonthly: document.getElementById('deviceMonthly'),
  insuranceAmount: document.getElementById('insuranceAmount'),
  monthly: document.getElementById('monthly'),
  monthlyWithRental: document.getElementById('monthlyWithRental'),
  riskDP: document.getElementById('riskDP'),
  vat: document.getElementById('vat'),
  insuranceVat: document.getElementById('insuranceVat'),
  total: document.getElementById('total'),
  resetBtn: document.getElementById('resetBtn'),
  printQuoteBtn: document.getElementById('printQuoteBtn'),

  sa_customer: document.getElementById('sa_customer'),
  sa_package: document.getElementById('sa_package'),
  sa_risk: document.getElementById('sa_risk'),
  sa_term: document.getElementById('sa_term'),
  sa_insurance: document.getElementById('sa_insurance'),
  sa_deviceInput: document.getElementById('sa_device'),
  sa_regFeeCheck: document.getElementById('sa_regFeeCheck'),
  sa_cap: document.getElementById('sa_cap'),
  sa_gap: document.getElementById('sa_gap'),
  sa_deviceMonthly: document.getElementById('sa_deviceMonthly'),
  sa_insuranceAmount: document.getElementById('sa_insuranceAmount'),
  sa_monthly: document.getElementById('sa_monthly'),
  sa_monthlyWithRental: document.getElementById('sa_monthlyWithRental'),
  sa_riskDP: document.getElementById('sa_riskDP'),
  sa_vat: document.getElementById('sa_vat'),
  sa_insuranceVat: document.getElementById('sa_insuranceVat'),
  sa_total: document.getElementById('sa_total'),
  sa_resetBtn: document.getElementById('sa_resetBtn'),
  sa_printQuoteBtn: document.getElementById('sa_printQuoteBtn'),

  saveHistoryBtn: document.getElementById('saveHistoryBtn'),
  viewHistoryBtn: document.getElementById('viewHistoryBtn'),
  sa_saveHistoryBtn: document.getElementById('sa_saveHistoryBtn'),
  sa_viewHistoryBtn: document.getElementById('sa_viewHistoryBtn'),
  historyDialog: document.getElementById('historyDialog'),
  historyCloseBtn: document.getElementById('historyCloseBtn'),
  historyMessage: document.getElementById('historyMessage'),
  historyList: document.getElementById('historyList'),

  adminToggleBtn: document.getElementById('adminToggleBtn'),
  langToggleBtn: document.getElementById('langToggleBtn'),
  adminPanel: document.getElementById('adminPanel'),
  adminPkgType: document.getElementById('adminPkgType'),
  adminPkgName: document.getElementById('adminPkgName'),
  adminNewCap: document.getElementById('adminNewCap'),
  adminMidCap: document.getElementById('adminMidCap'),
  adminExistingCap: document.getElementById('adminExistingCap'),
  addPackageBtn: document.getElementById('addPackageBtn'),
  
  adminRemovePkgType: document.getElementById('adminRemovePkgType'),
  adminRemovePkgSelect: document.getElementById('adminRemovePkgSelect'),
  removePackageBtn: document.getElementById('removePackageBtn'),

  adminBundleName: document.getElementById('adminBundleName'),
  adminBundlePrice: document.getElementById('adminBundlePrice'),
  addBundleBtn: document.getElementById('addBundleBtn'),

  adminRemoveBundleSelect: document.getElementById('adminRemoveBundleSelect'),
  removeBundleBtn: document.getElementById('removeBundleBtn')
};

function applyLanguage(lang) {
  currentLang = lang;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  elements.langToggleBtn.textContent = lang === 'ar' ? 'English' : 'العربية';

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (I18N[lang] && I18N[lang][key]) {
      el.textContent = I18N[lang][key];
    }
  });


  if (elements.clientName) elements.clientName.placeholder = I18N[lang].clientNamePlaceholder;
  if (elements.clientMobile) elements.clientMobile.placeholder = I18N[lang].clientMobilePlaceholder;
  if (elements.clientCpr) elements.clientCpr.placeholder = I18N[lang].clientCprPlaceholder;

  saveToLocalStorage();
  updatePackageDropdowns();
}

function syncClientInfoForPrint() {
  const nameVal = elements.clientName ? elements.clientName.value.trim() : '';
  const mobileVal = elements.clientMobile ? elements.clientMobile.value.trim() : '';
  const cprVal = elements.clientCpr ? elements.clientCpr.value.trim() : '';
  const detailsBox = document.getElementById('printClientDetailsBox');
  
  if (!nameVal && !mobileVal && !cprVal) {
    if (detailsBox) detailsBox.style.display = 'none';
  } else {
    if (detailsBox) detailsBox.style.display = 'block';
    if (elements.printClientName) elements.printClientName.textContent = nameVal || '-';
    if (elements.printClientMobile) elements.printClientMobile.textContent = mobileVal || '-';
    if (elements.printClientCpr) elements.printClientCpr.textContent = cprVal || '-';
  }
}

function getConfiguredCap(pkg, tenure) {
  if (!pkg) return 0;
  const newCap = normalizeCap(pkg.new);
  if (tenure === 'new') return newCap;
  if (tenure === 'mid') return normalizeCap(pkg.mid, newCap);
  return normalizeCap(pkg.existing, newCap);
}

function getDynamicCap(selectedPkgKey, tenure, segment) {
  if (!selectedPkgKey) return 0;
  const pkg = findPkg(selectedPkgKey, 'postpaid');
  if (!pkg) return 0;
  if (isChildPackage(pkg)) return tenure === 'existing' ? 500 : 400;

  // Extra Max has an explicitly different Youth cap; all other package caps
  // come from the selected package's shared settings, including custom keys.
  if (String(pkg.key) === '22' && segment === 'youth') {
    return tenure === 'new' ? 400 : tenure === 'mid' ? 500 : 600;
  }
  return getConfiguredCap(pkg, tenure);
}

function formatBD(amount) {
  if (!isFinite(amount)) return currentLang === 'ar' ? "بدون سقف" : "No Cap";
  return `BD ${Number(amount).toFixed(2)}`;
}

function formatBD3(amount) {
  if (!isFinite(amount)) return currentLang === 'ar' ? "بدون سقف" : "No Cap";
  return `BD ${Number(amount).toFixed(3)}`;
}

function getPackageRentalFee(pkgKey) {
  // Staff and One Plan Child packages have no monthly package rental.
  if (!pkgKey || pkgKey === '0' || isChildPackage(findPkg(pkgKey, 'postpaid') || { key: pkgKey })) return 0;
  const match = String(pkgKey).match(/(\d+(?:\.\d+)?)/);
  return match ? Number(match[1]) : 0;
}

function findPkg(pkgKey, type = 'postpaid') {
  const list = type === 'postpaid' ? PKG_CAPS : SA_PKG_CAPS;
  return list.find(p => String(p.key) === String(pkgKey));
}

function validateDeviceAmount(input, prefix = '') {
  const raw = input.value.trim();
  const price = raw === '' ? 0 : Number(raw);
  const invalid = input.validity?.badInput || !Number.isFinite(price) || price < 0;
  const message = currentLang === 'ar' ? 'يرجى إدخال مبلغ جهاز صحيح.' : 'Enter a valid non-negative device amount.';
  input.setCustomValidity(invalid ? message : '');
  // Never allow an incomplete or invalid value to be saved or printed.
  [prefix + 'printQuoteBtn', prefix + 'saveHistoryBtn'].forEach(key => {
    if (elements[key]) elements[key].disabled = Boolean(invalid || price <= 0);
  });
  if (invalid) {
    for (const key of ['cap', 'gap', 'deviceMonthly', 'insuranceAmount', 'riskDP', 'vat', 'insuranceVat', 'total', 'monthly', 'monthlyWithRental']) {
      if (elements[prefix + key]) elements[prefix + key].textContent = '—';
    }
    elements[prefix + 'total'].textContent = currentLang === 'ar' ? 'مبلغ غير صحيح' : 'Invalid device amount';
    return null;
  }
  return price;
}

function calculateTotal() {
  syncClientInfoForPrint();
  const deviceVal = validateDeviceAmount(elements.deviceInput);
  if (deviceVal === null) return;
  const termVal = Number(elements.term.value);
  const riskMonths = Number(elements.risk.value); 
  const tenure = elements.customer.value; 
  const segment = elements.segment ? elements.segment.value : 'mass';
  const selectedPkgKey = elements.package.value;
  
  const packageRentalFee = getPackageRentalFee(selectedPkgKey);
  const insuranceType = elements.insurance.value;
  const addAppleCharges = elements.appleCharges ? elements.appleCharges.checked : false;
  const addRegFee = elements.regFeeCheck ? elements.regFeeCheck.checked : false;

  const cap = selectedPkgKey ? getDynamicCap(selectedPkgKey, tenure, segment) : 0;
  const gap = Math.max(0, deviceVal - cap);

  let insuranceVat = 0;
  let insuranceMonthly = 0;
  if (insuranceType !== '0') {
    if (INSURANCE_VAT_PLANS[insuranceType]) insuranceVat = INSURANCE_VAT_PLANS[insuranceType][termVal] || 0;
    insuranceMonthly = getInsuranceMonthlyRate(insuranceType, termVal);
  }

  const amountToFinance = selectedPkgKey ? Math.min(deviceVal, cap) : deviceVal;
  const baseDeviceMonthly = termVal > 0 ? amountToFinance / termVal : 0;
  let deviceMonthly = baseDeviceMonthly + (addAppleCharges ? 1.100 : 0);

  const vat = deviceVal * 0.10;
  const riskDP = baseDeviceMonthly * riskMonths;
  const regFee = addRegFee ? 5.500 : 0;

  elements.cap.textContent = selectedPkgKey ? formatBD(cap) : "BD 0.00";
  elements.gap.textContent = selectedPkgKey ? formatBD(gap) : "BD 0.00";
  elements.deviceMonthly.textContent = formatBD(deviceMonthly);
  elements.insuranceAmount.textContent = formatBD3(insuranceMonthly);
  elements.riskDP.textContent = formatBD(riskDP);
  elements.vat.textContent = formatBD(vat);
  elements.insuranceVat.textContent = formatBD(insuranceVat);
  elements.total.textContent = formatBD(insuranceVat + vat + riskDP + (selectedPkgKey ? gap : 0));
  elements.monthly.textContent = formatBD(deviceMonthly + insuranceMonthly + regFee);
  elements.monthlyWithRental.textContent = formatBD(deviceMonthly + insuranceMonthly + regFee + packageRentalFee);
}

function calculateStandaloneTotal() {
  syncClientInfoForPrint();
  const deviceVal = validateDeviceAmount(elements.sa_deviceInput, 'sa_');
  if (deviceVal === null) return;
  const termVal = Number(elements.sa_term.value);
  const riskMonths = Number(elements.sa_risk.value);
  const tenure = elements.sa_customer.value;
  const selectedPkgKey = elements.sa_package.value;
  const packageRentalFee = getPackageRentalFee(selectedPkgKey);
  const insuranceType = elements.sa_insurance.value;
  const addRegFee = elements.sa_regFeeCheck ? elements.sa_regFeeCheck.checked : false;

  const pkgObj = findPkg(selectedPkgKey, 'standalone');
  const cap = pkgObj ? getConfiguredCap(pkgObj, tenure) : Infinity;

  const gap = selectedPkgKey && isFinite(cap) ? Math.max(0, deviceVal - cap) : 0;
  let insuranceVat = 0, insuranceMonthly = 0;
  if (insuranceType !== '0') {
    if (INSURANCE_VAT_PLANS[insuranceType]) insuranceVat = INSURANCE_VAT_PLANS[insuranceType][termVal] || 0;
    insuranceMonthly = getInsuranceMonthlyRate(insuranceType, termVal);
  }

  const amountToFinance = selectedPkgKey ? (isFinite(cap) ? Math.min(deviceVal, cap) : deviceVal) : deviceVal;
  const deviceMonthly = termVal > 0 ? amountToFinance / termVal : 0;
  const vat = deviceVal * 0.10;
  const riskDP = deviceMonthly * riskMonths;
  const regFee = addRegFee ? 5.500 : 0;
  
  elements.sa_cap.textContent = selectedPkgKey ? formatBD(cap) : "BD 0.00";
  elements.sa_gap.textContent = selectedPkgKey ? formatBD(gap) : "BD 0.00";
  elements.sa_deviceMonthly.textContent = formatBD(deviceMonthly);
  elements.sa_insuranceAmount.textContent = formatBD3(insuranceMonthly);
  elements.sa_riskDP.textContent = formatBD(riskDP);
  elements.sa_vat.textContent = formatBD(vat);
  elements.sa_insuranceVat.textContent = formatBD(insuranceVat);
  elements.sa_total.textContent = formatBD(insuranceVat + vat + riskDP + (selectedPkgKey ? gap : 0));
  elements.sa_monthly.textContent = formatBD(deviceMonthly + insuranceMonthly + regFee);
  elements.sa_monthlyWithRental.textContent = formatBD(deviceMonthly + insuranceMonthly + regFee + packageRentalFee);
}


function historyNumber(element, nullable = false) {
  if (!element) return nullable ? null : 0;
  const raw = String(element.textContent || '').replace(/[^0-9.-]/g, '');
  const value = Number.parseFloat(raw);
  return Number.isFinite(value) ? value : (nullable ? null : 0);
}

function selectedText(select) {
  return select?.selectedOptions?.[0]?.textContent?.trim() || null;
}

function buildCalculationHistoryPayload(type, user) {
  const isPostpaid = type === 'postpaid';
  const customer = isPostpaid ? elements.customer : elements.sa_customer;
  const pkg = isPostpaid ? elements.package : elements.sa_package;
  const risk = isPostpaid ? elements.risk : elements.sa_risk;
  const term = isPostpaid ? elements.term : elements.sa_term;
  const insurance = isPostpaid ? elements.insurance : elements.sa_insurance;
  const deviceInput = isPostpaid ? elements.deviceInput : elements.sa_deviceInput;
  const devicePrice = Number(deviceInput?.value || '');
  const totalElement = isPostpaid ? elements.total : elements.sa_total;

  if (!Number.isFinite(devicePrice) || devicePrice <= 0) {
    throw new Error(currentLang === 'ar' ? 'يرجى إدخال مبلغ جهاز صحيح قبل الحفظ.' : 'Enter a valid device amount before saving.');
  }

  const termMonths = Number(term?.value);
  if (![12, 18, 24].includes(termMonths)) {
    throw new Error(currentLang === 'ar' ? 'مدة التقسيط غير صحيحة.' : 'The installment term is invalid.');
  }

  const packageName = pkg?.value ? selectedText(pkg) : null;
  const bundleName = isPostpaid && tomSelectInstance ? (tomSelectInstance.getValue() || null) : null;

  return {
    user_id: user.id,
    staff_email: user.email || null,
    calculator_type: type,
    customer_tenure: customer.value,
    customer_segment: isPostpaid && elements.segment ? elements.segment.value : null,
    package_name: packageName,
    device_bundle: bundleName,
    device_price: devicePrice,
    installment_months: termMonths,
    risk_category: selectedText(risk) || String(risk.value),
    insurance_name: selectedText(insurance),
    device_cap: historyNumber(isPostpaid ? elements.cap : elements.sa_cap, true),
    amount_over_cap: historyNumber(isPostpaid ? elements.gap : elements.sa_gap),
    device_monthly: historyNumber(isPostpaid ? elements.deviceMonthly : elements.sa_deviceMonthly),
    insurance_monthly: historyNumber(isPostpaid ? elements.insuranceAmount : elements.sa_insuranceAmount),
    risk_down_payment: historyNumber(isPostpaid ? elements.riskDP : elements.sa_riskDP),
    device_vat: historyNumber(isPostpaid ? elements.vat : elements.sa_vat),
    insurance_vat: historyNumber(isPostpaid ? elements.insuranceVat : elements.sa_insuranceVat),
    total_upfront: historyNumber(totalElement),
    total_monthly: historyNumber(isPostpaid ? elements.monthly : elements.sa_monthly),
    total_monthly_with_rental: historyNumber(isPostpaid ? elements.monthlyWithRental : elements.sa_monthlyWithRental)
  };
}

async function getCurrentHistoryUser() {
  const client = window.BatelcoSupabase;
  if (!client) throw new Error('Supabase is not configured.');
  const { data: { user }, error } = await client.auth.getUser();
  if (error || !user) throw new Error('Please sign in using Admin Control before saving or viewing your history.');
  const { data: profile, error: profileError } = await client
    .from('profiles').select('role').eq('id', user.id).maybeSingle();
  if (profileError || !profile || !['staff', 'admin'].includes(profile.role)) {
    throw new Error('Your account does not have an authorized staff or administrator role.');
  }
  const { data: factors, error: factorsError } = await client.auth.mfa.listFactors();
  if (factorsError) throw factorsError;
  const hasVerifiedTotp = (factors?.totp || []).some(factor => factor.status === 'verified');
  if (hasVerifiedTotp) {
    const { data: assurance, error: assuranceError } = await client.auth.mfa.getAuthenticatorAssuranceLevel();
    if (assuranceError) throw assuranceError;
    if (assurance.currentLevel !== 'aal2') {
      throw new Error('Two-step verification is required before accessing calculation history. Sign in again and enter your authenticator code.');
    }
  }
  return { client, user };
}

function setHistoryMessage(message, state = 'info') {
  if (!elements.historyMessage) return;
  elements.historyMessage.textContent = message;
  elements.historyMessage.dataset.state = state;
}

async function saveCalculationHistory(type) {
  try {
    const { client, user } = await getCurrentHistoryUser();
    const payload = buildCalculationHistoryPayload(type, user);
    const { error } = await client.from('calculation_history').insert(payload);
    if (error) throw error;
    alert(I18N[currentLang].historySaved);
  } catch (error) {
    console.error('Calculation history save failed:', error);
    const message = error.message || 'Unknown error';
    alert((currentLang === 'ar' ? 'تعذر حفظ العملية: ' : 'Could not save calculation: ') + message);
  }
}

function renderCalculationHistory(records) {
  const list = elements.historyList;
  list.replaceChildren();

  if (!records.length) {
    const empty = document.createElement('p');
    empty.className = 'history-empty';
    empty.textContent = I18N[currentLang].historyEmpty;
    list.appendChild(empty);
    return;
  }

  records.forEach(record => {
    const card = document.createElement('article');
    card.className = 'history-entry';

    const heading = document.createElement('div');
    heading.className = 'history-entry-heading';
    const title = document.createElement('strong');
    title.textContent = record.device_bundle || record.package_name || (record.calculator_type === 'postpaid' ? 'Postpaid calculation' : 'Standalone calculation');
    const type = document.createElement('span');
    type.className = 'history-type';
    type.textContent = record.calculator_type === 'postpaid' ? 'Postpaid' : 'Standalone';
    heading.append(title, type);

    const meta = document.createElement('p');
    meta.className = 'history-meta';
    meta.textContent = new Date(record.created_at).toLocaleString() +
      ' · ' + (record.staff_email || 'Staff') +
      ' · ' + record.installment_months + ' months';

    const details = document.createElement('p');
    details.className = 'history-meta';
    details.textContent = [
      record.package_name,
      'Device: BD ' + Number(record.device_price).toFixed(3),
      record.customer_tenure,
      record.risk_category,
      record.insurance_name
    ].filter(Boolean).join(' · ');

    const totals = document.createElement('div');
    totals.className = 'history-totals';
    const upfront = document.createElement('strong');
    upfront.textContent = 'Upfront: BD ' + Number(record.total_upfront).toFixed(2);
    const monthly = document.createElement('strong');
    monthly.textContent = 'Monthly: BD ' + Number(record.total_monthly).toFixed(2);
    totals.append(upfront, monthly);

    const footer = document.createElement('div');
    footer.className = 'history-entry-footer';
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'history-delete';
    remove.textContent = I18N[currentLang].historyDelete;
    remove.addEventListener('click', async () => {
      if (!confirm(I18N[currentLang].historyDeleteConfirm)) return;
      try {
        const { client } = await getCurrentHistoryUser();
        const { error } = await client.from('calculation_history').delete().eq('id', record.id);
        if (error) throw error;
        await loadCalculationHistory();
      } catch (error) {
        alert(error.message || 'Could not delete this calculation.');
      }
    });
    footer.appendChild(remove);
    card.append(heading, meta, details, totals, footer);
    list.appendChild(card);
  });
}

async function loadCalculationHistory() {
  try {
    setHistoryMessage(I18N[currentLang].historyLoading);
    elements.historyList.replaceChildren();
    const { client } = await getCurrentHistoryUser();
    const { data, error } = await client.from('calculation_history')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);
    if (error) throw error;
    setHistoryMessage('');
    renderCalculationHistory(data || []);
  } catch (error) {
    console.error('Calculation history load failed:', error);
    setHistoryMessage(error.message || 'Could not load calculation history.', 'error');
    elements.historyList.replaceChildren();
  }
}

async function openCalculationHistory() {
  elements.historyDialog.hidden = false;
  await loadCalculationHistory();
}

function populateRemoveBundleDropdown() {
  const removeBundleSelect = elements.adminRemoveBundleSelect;
  if (!removeBundleSelect) return;
  
  removeBundleSelect.innerHTML = '<option value="" disabled selected>Select Bundle to Remove</option>';
  Object.keys(BUNDLES_DATA).sort().forEach(bundleName => {
    const opt = document.createElement('option');
    opt.value = bundleName;
    opt.textContent = `${bundleName} (BD ${Number(BUNDLES_DATA[bundleName]).toFixed(3)})`;
    removeBundleSelect.appendChild(opt);
  });
}

function getBundlesForSelectedPackage() {
  const selectedPackage = findPkg(elements.package.value, 'postpaid');
  const packageName = String(selectedPackage?.label || '').toLowerCase();
  const packageKey = String(selectedPackage?.key || '').toLowerCase();

  let category = 'general';
  if (packageName.includes('staff') || packageKey === '0') {
    category = 'staff';
  } else if (packageName.includes('one plan plus')) {
    category = 'one-plan-plus';
  } else if (packageName.includes('one max plus') || packageName.includes('one plan max')) {
    category = 'one-plan-max';
  } else if (packageName.includes('extra max') || packageKey === '22') {
    category = 'extra-max';
  }

  const entries = Object.entries(BUNDLES_DATA);
  if (category === 'extra-max') {
    // Keep all bundles available, but put Extra Max-specific bundles first.
    entries.sort(([nameA], [nameB]) => {
      const aIsExtraMax = /extra\s*max/i.test(nameA);
      const bIsExtraMax = /extra\s*max/i.test(nameB);
      return Number(bIsExtraMax) - Number(aIsExtraMax);
    });
  }

  return entries.filter(([bundleName]) => {
    const name = bundleName.toLowerCase();
    const isOnePlanPlus = name.includes('one plan plus');
    const isOnePlanMax = name.includes('one plan max') || name.includes('one max');
    const isStaffBundle = /\bstf\b/.test(name) || name.includes('staff');

    if (category === 'staff') return isStaffBundle;
    if (category === 'one-plan-plus') return isOnePlanPlus;
    if (category === 'one-plan-max') return isOnePlanMax;
    if (category === 'extra-max') return true;
    // Standard One Plan and Child packages show regular bundles only.
    return !isOnePlanPlus && !isOnePlanMax;
  }).map(([name, price]) => ({
    value: name,
    text: name,
    price: price
  }));
}
const DEVICE_IMAGE_CATALOG = [
  {
    match: /iPhone\s*Duo/i,
    name: 'iPhone Duo',
    image: 'https://www.apple.com/v/iphone/home/ck/images/overview/consider_modals/design/modal_like__gayxh8m161ay_large.jpg'
  },
  {
    match: /iPhone\s*18\s*Pro\s*Max/i,
    name: 'iPhone 18 Pro Max',
    image: 'https://www.telia.fi/yrityksille/kauppa/_assets/Products/Devices/Product/Apple/iPhone%2018%20Pro%20Max/apple-iphone-18-pro-max-burgundy-01.png'
  },
  {
    match: /iPhone\s*18\s*Pro/i,
    name: 'iPhone 18 Pro',
    image: 'https://dtdl-static-natco.eshop.yo-digital.com/resize-image?f=assets%2Fde%2F305140314816651_apple-iphone-18-pro.webp'
  }
];

function updateDevicePreview(bundleName = '') {
  const preview = document.getElementById('deviceImagePreview');
  const image = document.getElementById('devicePreviewImage');
  const name = document.getElementById('devicePreviewName');
  if (!preview || !image || !name) return;

  // TomSelect may pass an empty value during its refresh cycle.
  const selectedName = String(bundleName || tomSelectInstance?.getValue?.() || '');
  const product = DEVICE_IMAGE_CATALOG.find(item => item.match.test(selectedName));
  if (!product) {
    preview.hidden = true;
    image.removeAttribute('src');
    image.alt = '';
    name.textContent = '';
    return;
  }

  // Keep the preview area visible while the image loads; do not hide it
  // if a third-party image host temporarily fails.
  preview.hidden = false;
  image.loading = 'eager';
  image.onerror = () => {
    image.removeAttribute('src');
    name.textContent = product.name + ' (image could not load)';
  };
  image.onload = () => {
    preview.hidden = false;
    name.textContent = product.name;
  };
  image.alt = product.name;
  name.textContent = product.name;
  if (image.src !== product.image) image.src = product.image;
}

function updateBundleFilter() {
  if (!tomSelectInstance) return;

  const selectedValue = tomSelectInstance.getValue();
  const allowedOptions = getBundlesForSelectedPackage();
  const allowedValues = new Set(allowedOptions.map(option => option.value));

  if (selectedValue && !allowedValues.has(selectedValue)) {
    tomSelectInstance.clear(true);
    elements.deviceInput.value = '';
    updateDevicePreview('');
  }

  tomSelectInstance.clearOptions();
  tomSelectInstance.addOptions(allowedOptions);
  tomSelectInstance.refreshOptions(false);
}

function initTomSelect() {
  if (!elements.deviceBundleSelect) return;

  const options = getBundlesForSelectedPackage();

  if (tomSelectInstance) tomSelectInstance.destroy();

  tomSelectInstance = new TomSelect('#deviceBundle', {
    options: options,
    valueField: 'value',
    labelField: 'text',
    searchField: 'text',
    placeholder: I18N[currentLang].searchBundle,
    maxOptions: 50,
    shouldLoad: function(query) {
      return query.length > 0; // Hides dropdown items until typing search query
    },
    render: {
      option: function(data, escape) {
        return `<div class="bundle-option">
                  <span>${escape(data.text)}</span>
                  <span class="bundle-price">BD ${Number(data.price).toFixed(3)}</span>
                </div>`;
      },
      item: function(data, escape) {
        return `<div>${escape(data.text)}</div>`;
      }
    },
    onChange: function(val) {
      updateDevicePreview(val || this.getValue() || '');
      if (val && BUNDLES_DATA[val] !== undefined) {
        elements.deviceInput.value = BUNDLES_DATA[val];
        calculateTotal();
      }
    },
    onItemAdd: function(value) {
      updateDevicePreview(value || this.getValue() || '');
    }
  });

  // Also listen to the underlying select in case a browser/plugin change
  // bypasses the TomSelect callback.
  elements.deviceBundleSelect.addEventListener('change', function() {
    updateDevicePreview(this.value || tomSelectInstance?.getValue?.() || '');
  });

  populateRemoveBundleDropdown();
}

function updatePackageDropdowns() {
  const pkgSelect = elements.package;
  const currentPkg = pkgSelect.value;
  pkgSelect.innerHTML = '';
  
  const defaultOpt = document.createElement('option');
  defaultOpt.value = '';
  defaultOpt.textContent = I18N[currentLang].selectPackage;
  defaultOpt.disabled = true;
  defaultOpt.selected = true;
  pkgSelect.appendChild(defaultOpt);

  PKG_CAPS.forEach(pkg => {
    const opt = document.createElement('option');
    opt.value = pkg.key;
    opt.textContent = pkg.label;
    pkgSelect.appendChild(opt);
  });
  if (currentPkg) pkgSelect.value = currentPkg;

  const saPkgSelect = elements.sa_package;
  const currentSaPkg = saPkgSelect.value;
  saPkgSelect.innerHTML = '';
  
  const defaultSaOpt = document.createElement('option');
  defaultSaOpt.value = '';
  defaultSaOpt.textContent = I18N[currentLang].selectPackage;
  defaultSaOpt.disabled = true;
  defaultSaOpt.selected = true;
  saPkgSelect.appendChild(defaultSaOpt);

  SA_PKG_CAPS.forEach(pkg => {
    const opt = document.createElement('option');
    opt.value = pkg.key;
    opt.textContent = pkg.label;
    saPkgSelect.appendChild(opt);
  });
  if (currentSaPkg) saPkgSelect.value = currentSaPkg;

  updateAdminRemovePackageDropdown();
}

function updateAdminRemovePackageDropdown() {
  const type = elements.adminRemovePkgType.value;
  const selectEl = elements.adminRemovePkgSelect;
  selectEl.innerHTML = '';
  const targetList = type === 'postpaid' ? PKG_CAPS : SA_PKG_CAPS;
  targetList.forEach(pkg => {
    const opt = document.createElement('option');
    opt.value = pkg.key;
    opt.textContent = pkg.label;
    selectEl.appendChild(opt);
  });
}

function printQuotation(event) {
  const standalone = event?.currentTarget?.id === 'sa_printQuoteBtn';
  const input = standalone ? elements.sa_deviceInput : elements.deviceInput;
  const price = validateDeviceAmount(input, standalone ? 'sa_' : '');
  if (price === null || price <= 0) {
    input.reportValidity();
    return;
  }
  if (standalone) calculateStandaloneTotal();
  else calculateTotal();
  syncClientInfoForPrint();
  window.print();
}

function setupEventListeners() {

  elements.langToggleBtn.addEventListener('click', () => {
    applyLanguage(currentLang === 'en' ? 'ar' : 'en');
  });

  document.querySelectorAll('.details-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const details = btn.nextElementSibling;
      const shouldShow = details.hidden;
      details.hidden = !shouldShow;
      btn.textContent = shouldShow ? 'Hide Details' : 'Show Details';
      btn.setAttribute('aria-expanded', String(shouldShow));
    });
  });

  elements.printQuoteBtn.addEventListener('click', printQuotation);
  if (elements.sa_printQuoteBtn) elements.sa_printQuoteBtn.addEventListener('click', printQuotation);

  elements.adminToggleBtn.addEventListener('click', () => {
    const isVisible = elements.adminPanel.style.display === 'block';
    elements.adminPanel.style.display = isVisible ? 'none' : 'block';
  });

  elements.adminRemovePkgType.addEventListener('change', updateAdminRemovePackageDropdown);

  elements.addBundleBtn.addEventListener('click', () => {
    const name = elements.adminBundleName.value.trim();
    const price = parseFloat(elements.adminBundlePrice.value);
    if (!name || isNaN(price)) return;

    BUNDLES_DATA[name] = price;
    saveToLocalStorage();
    initTomSelect();
    populateRemoveBundleDropdown();
    elements.adminBundleName.value = '';
    elements.adminBundlePrice.value = '';
  });

  elements.removeBundleBtn.addEventListener('click', () => {
    const bundleName = elements.adminRemoveBundleSelect.value;
    if (!bundleName) return;

    delete BUNDLES_DATA[bundleName];
    saveToLocalStorage();
    initTomSelect();
    populateRemoveBundleDropdown();
  });

  // Preset quick filter buttons click listener
  document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const term = btn.getAttribute('data-preset');
      if (tomSelectInstance) {
        tomSelectInstance.clear();
        tomSelectInstance.focus();
        tomSelectInstance.setTextboxValue(term);
        tomSelectInstance.refreshOptions(true);
        tomSelectInstance.open();
      }
    });
  });

  const clearClientInfo = () => {
    if (elements.clientName) elements.clientName.value = '';
    if (elements.clientMobile) elements.clientMobile.value = '';
    if (elements.clientCpr) elements.clientCpr.value = '';
    syncClientInfoForPrint();
  };

  const handleReset = () => {
    elements.customer.value = 'existing';
    elements.segment.value = 'mass';
    elements.package.value = '';
    elements.risk.value = '0';
    elements.term.value = '24';
    elements.insurance.value = '0';
    elements.deviceInput.value = '';
    clearClientInfo();
    if (elements.appleCharges) elements.appleCharges.checked = false;
    if (elements.regFeeCheck) elements.regFeeCheck.checked = false;
    if (tomSelectInstance) tomSelectInstance.clear(true);
    updateDevicePreview('');
    calculateTotal();
  };

  const handleStandaloneReset = () => {
    elements.sa_customer.value = 'existing';
    elements.sa_package.value = '';
    elements.sa_risk.value = '0';
    elements.sa_term.value = '24';
    elements.sa_insurance.value = '0';
    elements.sa_deviceInput.value = '';
    if (elements.sa_regFeeCheck) elements.sa_regFeeCheck.checked = false;
    clearClientInfo();
    calculateStandaloneTotal();
  };

  if (elements.resetBtn) elements.resetBtn.addEventListener('click', handleReset);
  if (elements.sa_resetBtn) elements.sa_resetBtn.addEventListener('click', handleStandaloneReset);

  elements.package.addEventListener('change', () => {
    updateBundleFilter();
    calculateTotal();
  });

  [elements.customer, elements.segment, elements.package, elements.risk, elements.term,
   elements.insurance, elements.appleCharges, elements.regFeeCheck, elements.deviceInput,
   elements.clientName, elements.clientMobile, elements.clientCpr].forEach(input => {
    if (input) {
      input.addEventListener('change', calculateTotal);
      input.addEventListener('input', calculateTotal);
    }
  });

  elements.deviceInput.addEventListener('input', () => {
    if (tomSelectInstance && tomSelectInstance.getValue()) tomSelectInstance.clear(true);
    updateDevicePreview('');
  });

  [elements.sa_customer, elements.sa_package, elements.sa_risk,
   elements.sa_term, elements.sa_insurance, elements.sa_regFeeCheck, elements.sa_deviceInput].forEach(input => {
    if (input) {
      input.addEventListener('change', calculateStandaloneTotal);
      input.addEventListener('input', calculateStandaloneTotal);
    }
  });

  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.getAttribute('data-tab');
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`tab-${targetTab}`).classList.add('active');
    });
  });
}

// Use delegated handlers so history controls still work if another optional
// calculator initializer fails before setupEventListeners() completes.
document.addEventListener('click', event => {
  const button = event.target.closest('#saveHistoryBtn, #sa_saveHistoryBtn, #viewHistoryBtn, #sa_viewHistoryBtn, #historyCloseBtn');
  if (button) {
    if (button.id === 'saveHistoryBtn') saveCalculationHistory('postpaid');
    else if (button.id === 'sa_saveHistoryBtn') saveCalculationHistory('standalone');
    else if (button.id === 'viewHistoryBtn' || button.id === 'sa_viewHistoryBtn') openCalculationHistory();
    else if (button.id === 'historyCloseBtn' && elements.historyDialog) elements.historyDialog.hidden = true;
    return;
  }
  if (event.target === elements.historyDialog) elements.historyDialog.hidden = true;
});

document.addEventListener('DOMContentLoaded', () => {
  saveToLocalStorage();
  applyLanguage(currentLang);
  setupEventListeners();
  initTomSelect();
  populateRemoveBundleDropdown();
  calculateTotal();
  calculateStandaloneTotal();
});


document.addEventListener('DOMContentLoaded', () => {
  const tips = {
    customer: 'Customer tenure determines which package cap applies.',
    segment: 'Customer segment may affect the applicable device cap.',
    package: 'Select the package to apply its cap and rental.',
    risk: 'Risk category determines the number of months paid upfront.',
    term: 'Choose the device installment period.',
    insurance: 'The selected insurance cost is included in the monthly amount.',
    deviceBundle: 'Search for a bundle to fill in its device price automatically.',
    device: 'Enter the device price manually if no bundle is selected.',
    sa_customer: 'Customer tenure determines which package cap applies.',
    sa_package: 'Select the standalone package to apply its cap and rental.',
    sa_risk: 'Risk category determines the upfront risk payment.',
    sa_term: 'Choose the device installment period.',
    sa_insurance: 'The selected insurance cost is included in the monthly amount.',
    sa_device: 'Enter the device price in Bahraini dinars.'
  };
  Object.entries(tips).forEach(([id, tip]) => {
    const field = document.getElementById(id);
    if (!field) return;
    field.title = tip;
    const label = document.querySelector('label[for="' + id + '"]');
    if (label) label.title = tip;
  });
});
