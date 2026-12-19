(() => {
  'use strict';

  const strings = {
    en: {
      compareQuotes: 'Compare quotations', compareInsurance: 'Compare insurance',
      close: 'Close', alternativePackage: 'Alternative package',
      bundleSearch: 'Search alternative bundles (optional)', chooseBundle: 'Choose alternative bundle',
      alternativeAmount: 'Alternative device amount (BD)', insurancePlan: 'Insurance plan to compare',
      footnote: 'Comparison only. Your original quotation is not changed or saved.',
      current: 'Current quotation', alternative: 'Alternative quotation', without: 'Without insurance',
      with: 'With insurance', metric: 'Payment details', noPackage: 'No package selected',
      manual: 'Manual device amount', noResults: 'No matching bundles',
      amount: 'Device amount', bundle: 'Device bundle', package: 'Package', difference: 'Difference',
      invalid: 'Enter a valid device amount greater than zero.',
      unavailable: 'The selected bundle is not available for this package. Choose another bundle or enter a device amount.',
      sameConditions: 'Same customer, risk, term and additional charges for both quotations.',
      insuranceConditions: 'Only the insurance plan changes. All other quotation details stay the same.',
      monthlyRental: 'Monthly including package rental', months: 'months',
      noInsurance: 'No insurance'
    },
    ar: {
      compareQuotes: 'مقارنة عروض الأسعار', compareInsurance: 'مقارنة التأمين',
      close: 'إغلاق', alternativePackage: 'الباقة البديلة',
      bundleSearch: 'البحث عن حزمة بديلة (اختياري)', chooseBundle: 'اختر حزمة بديلة',
      alternativeAmount: 'مبلغ الجهاز البديل (د.ب)', insurancePlan: 'خطة التأمين للمقارنة',
      footnote: 'للمقارنة فقط. لن يتم تغيير عرض السعر الأصلي أو حفظه.',
      current: 'عرض السعر الحالي', alternative: 'عرض السعر البديل', without: 'بدون تأمين',
      with: 'مع التأمين', metric: 'تفاصيل الدفع', noPackage: 'لم يتم اختيار باقة',
      manual: 'إدخال مبلغ الجهاز يدوياً', noResults: 'لا توجد حزم مطابقة',
      amount: 'مبلغ الجهاز', bundle: 'حزمة الجهاز', package: 'الباقة', difference: 'الفرق',
      invalid: 'أدخل مبلغ جهاز صحيحاً أكبر من صفر.',
      unavailable: 'الحزمة المحددة غير متاحة لهذه الباقة. اختر حزمة أخرى أو أدخل مبلغ الجهاز.',
      sameConditions: 'نفس العميل والمخاطرة والمدة والرسوم الإضافية في العرضين.',
      insuranceConditions: 'تتغير خطة التأمين فقط، وتبقى تفاصيل العرض الأخرى كما هي.',
      monthlyRental: 'الإجمالي الشهري شامل إيجار الباقة', months: 'أشهر',
      noInsurance: 'بدون تأمين'
    }
  };
  const insuranceKeys = { '0': 'insNone', device: 'insDevice', international: 'insInt', vip: 'insVip', applecare: 'insAppleCare' };
  const $ = id => document.getElementById(id);
  const tr = key => (strings[currentLang] || strings.en)[key] || key;
  const mainTr = key => (I18N[currentLang] || I18N.en)[key] || key;
  let state = null;

  function make(tag, content, className) {
    const node = document.createElement(tag);
    if (content !== undefined) node.textContent = content;
    if (className) node.className = className;
    return node;
  }

  function option(value, label) {
    const node = make('option', label);
    node.value = value;
    return node;
  }

  function packageLabel(key, type) {
    const pkg = findPkg(key, type);
    return pkg ? pkg.label || String(pkg.key) : tr('noPackage');
  }

  function selectedLabel(select) {
    return select.options[select.selectedIndex]?.textContent || '';
  }

  function translate() {
    document.querySelectorAll('[data-comparison-i18n]').forEach(node => {
      node.textContent = tr(node.dataset.comparisonI18n);
    });
  }

  function notice(message = '') {
    $('comparisonNotice').textContent = message;
    $('comparisonNotice').hidden = !message;
  }

  function populatePackages() {
    const select = $('comparisonPackage');
    const packages = state.type === 'standalone' ? SA_PKG_CAPS : PKG_CAPS;
    select.replaceChildren(option('', tr('noPackage')), ...packages.map(pkg => option(String(pkg.key), pkg.label || String(pkg.key))));
    select.value = state.input.selectedPkgKey;
  }

  function allowedBundles() {
    return state.type === 'postpaid' ? getBundlesForSelectedPackage($('comparisonPackage').value) : [];
  }

  function populateBundles(keep = '') {
    const select = $('comparisonBundle');
    const query = $('comparisonBundleSearch').value.trim().toLowerCase();
    const options = allowedBundles().filter(b => b.value === keep || b.text.toLowerCase().includes(query));
    select.replaceChildren(option('', tr('manual')), ...options.map(b => option(b.value, b.text + ' — ' + formatBD3(Number(b.price)))));
    if (!options.length && query) {
      const none = option('', tr('noResults'));
      none.disabled = true;
      select.append(none);
    }
    select.value = options.some(b => b.value === keep) ? keep : '';
  }

  function populateInsurance() {
    const select = $('comparisonPlan');
    select.replaceChildren(...Object.keys(insuranceKeys).filter(k => k !== '0').map(k => option(k, mainTr(insuranceKeys[k]))));
    select.value = state.input.insuranceType !== '0' && insuranceKeys[state.input.insuranceType]
      ? state.input.insuranceType : 'device';
  }

  // Show differences using the same displayed precision as the calculator.
  function delta(a, b, digits = 2) {
    const scale = 10 ** digits;
    const diff = (Math.round(Number(b.toFixed(digits)) * scale) - Math.round(Number(a.toFixed(digits)) * scale)) / scale;
    return {
      label: (diff > 0 ? '+' : diff < 0 ? '−' : '') + 'BD ' + Math.abs(diff).toFixed(digits),
      tone: diff > 0 ? 'higher' : diff < 0 ? 'lower' : 'equal'
    };
  }

  function addRow(body, label, left, right, keyRow = false, diff = '') {
    const row = make('tr', undefined, keyRow ? 'comparison-key-row' : '');
    const heading = make('th', label);
    heading.scope = 'row';
    const a = make('td', left), b = make('td', right);
    if (diff) {
      const rightTone = diff.tone;
      const leftTone = rightTone === 'higher' ? 'lower' : rightTone === 'lower' ? 'higher' : 'equal';
      a.className = 'comparison-cost-' + leftTone;
      b.className = 'comparison-cost-' + rightTone;
      b.append(make('small', tr('difference') + ': ' + diff.label, 'comparison-difference'));
    }
    row.append(heading, a, b);
    body.append(row);
  }

  function render() {
    if (!state) return;
    const isInsurance = state.mode === 'insurance';
    const first = { ...state.input, ...(isInsurance ? { insuranceType: '0' } : {}) };
    const second = isInsurance
      ? { ...state.input, insuranceType: $('comparisonPlan').value }
      : { ...state.input, selectedPkgKey: $('comparisonPackage').value, deviceVal: Number($('comparisonDevice').value) };

    const valid = Number.isFinite(second.deviceVal) && second.deviceVal > 0 &&
      (isInsurance || ($('comparisonDevice').value.trim() !== '' && !$('comparisonDevice').validity.badInput));
    const results = $('comparisonResults');
    results.replaceChildren();
    if (!valid) {
      if (!$('comparisonNotice').textContent) notice(tr('invalid'));
      return;
    }
    notice();

    const a = calculateQuote(first), b = calculateQuote(second);
    const table = make('table', undefined, 'comparison-table');
    const head = make('thead'), headers = make('tr');
    for (const label of [tr('metric'), tr(isInsurance ? 'without' : 'current'), tr(isInsurance ? 'with' : 'alternative')]) {
      const th = make('th', label); th.scope = 'col'; headers.append(th);
    }
    head.append(headers); table.append(head);
    const body = make('tbody');
    if (!isInsurance) {
      addRow(body, tr('package'), packageLabel(first.selectedPkgKey, state.type), packageLabel(second.selectedPkgKey, state.type));
      if (state.type === 'postpaid') addRow(body, tr('bundle'), state.bundle || tr('manual'), $('comparisonBundle').value || tr('manual'));
      addRow(body, tr('amount'), formatBD3(first.deviceVal), formatBD3(second.deviceVal));
    }
    addRow(body, mainTr('insuranceLabel'), mainTr(insuranceKeys[first.insuranceType] || 'insNone'), mainTr(insuranceKeys[second.insuranceType] || 'insNone'));
    for (const [key, label] of [
      ['total', mainTr('lblTotalUpfront')],
      ['monthly', mainTr('lblTotalMonthly')],
      ['monthlyWithRental', tr('monthlyRental')]
    ]) addRow(body, label, formatBD(a[key]), formatBD(b[key]), true, delta(a[key], b[key]));
    for (const [key, label] of [
      ['cap', 'lblCap'], ['gap', 'lblGap'], ['deviceMonthly', 'lblDeviceMonthly'],
      ['insuranceAmount', 'lblInsMonthly'], ['riskDP', 'lblRiskDP'], ['vat', 'lblVat'], ['insuranceVat', 'lblInsVat']
    ]) {
      if (isInsurance && !['insuranceAmount', 'insuranceVat'].includes(key)) continue;
      const format = key === 'insuranceAmount' ? formatBD3 : formatBD;
      addRow(body, mainTr(label), format(a[key]), format(b[key]));
    }
    table.append(body);
    results.append(table);
  }

  function open(type, mode) {
    const p = type === 'standalone' ? 'sa_' : '';
    const input = elements[p + 'deviceInput'];
    const amount = Number(input.value);
    if (!input.value.trim() || input.validity.badInput || !Number.isFinite(amount) || amount <= 0) {
      input.reportValidity();
      return;
    }
    const quote = readQuoteInputs(type, amount);
    const rawBundle = p ? '' : (tomSelectInstance?.getValue() || elements.deviceBundleSelect.value);
    const bundle = rawBundle && getBundlesForSelectedPackage(quote.selectedPkgKey)
      .some(b => b.value === rawBundle && Number(b.price) === amount) ? rawBundle : '';
    state = { type, mode, input: quote, bundle };
    translate();
    $('comparisonTitle').textContent = tr(mode === 'insurance' ? 'compareInsurance' : 'compareQuotes');
    const context = [
      mainTr(type === 'standalone' ? 'tabStandalone' : 'tabPostpaid'),
      selectedLabel(elements[p + 'customer']),
      ...(p ? [] : [selectedLabel(elements.segment)]),
      selectedLabel(elements[p + 'risk']),
      quote.termVal + ' ' + tr('months')
    ];
    if (mode === 'insurance') context.push(packageLabel(quote.selectedPkgKey, type), bundle || formatBD3(amount));
    $('comparisonContext').textContent = context.join(' · ') + '. ' + tr(mode === 'insurance' ? 'insuranceConditions' : 'sameConditions');
    $('comparisonAlternativeFields').hidden = mode === 'insurance';
    $('comparisonInsuranceFields').hidden = mode !== 'insurance';
    $('comparisonBundleField').hidden = type === 'standalone';
    $('comparisonBundleSearch').value = '';
    $('comparisonDevice').value = String(amount);
    populatePackages();
    populateBundles(bundle);
    populateInsurance();
    notice();
    render();
    $('quoteComparisonDialog').showModal();
    $(mode === 'insurance' ? 'comparisonPlan' : 'comparisonPackage').focus();
  }

  function close() {
    if ($('quoteComparisonDialog').open) $('quoteComparisonDialog').close();
  }

  document.addEventListener('DOMContentLoaded', () => {
    translate();
    for (const type of ['postpaid', 'standalone']) {
      const p = type === 'standalone' ? 'sa_' : '';
      $(p + 'compareQuotesBtn').addEventListener('click', () => open(type, 'quotes'));
      $(p + 'compareInsuranceBtn').addEventListener('click', () => open(type, 'insurance'));
    }
    $('comparisonClose').addEventListener('click', close);
    $('quoteComparisonDialog').addEventListener('close', () => {
      state = null;
      notice();
      $('comparisonResults').replaceChildren();
    });
    $('comparisonPackage').addEventListener('change', () => {
      const previous = $('comparisonBundle').value;
      $('comparisonBundleSearch').value = '';
      populateBundles(previous);
      if (previous && !$('comparisonBundle').value) {
        $('comparisonDevice').value = '';
        notice(tr('unavailable'));
      } else {
        notice();
      }
      render();
    });
    $('comparisonBundleSearch').addEventListener('input', () => populateBundles($('comparisonBundle').value));
    $('comparisonBundle').addEventListener('change', () => {
      const item = allowedBundles().find(b => b.value === $('comparisonBundle').value);
      if (item) $('comparisonDevice').value = String(item.price);
      notice();
      render();
    });
    $('comparisonDevice').addEventListener('input', () => {
      $('comparisonBundle').value = '';
      notice();
      render();
    });
    $('comparisonPlan').addEventListener('change', render);
    document.addEventListener('calculator:settings-refreshed', close);
    new MutationObserver(() => { close(); translate(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  });
})();
