(() => {
  const $ = id => document.getElementById(id);
  const panel = $('chatbotPanel');
  const toggle = $('chatbotToggle');
  const messages = $('chatbotMessages');
  const form = $('chatbotForm');
  const input = $('chatbotInput');
  if (!panel || !toggle || !messages || !form || !input) return;

  const isArabic = () => document.documentElement.dir === 'rtl';
  const answers = [
    { keys: ['down payment','upfront','risk','مقدم','دفعة','المخاطر'], en: 'Postpaid risk down payment is based on the device monthly installment: No Risk = 0 months, Low Risk = 2 months, Medium Risk = 4 months, and High Risk = 8 months. Standalone uses its own scale: 0, 1, 2, or 3 months. VAT and any amount above the package cap are calculated separately.', ar: 'في نظام Postpaid تُحسب الدفعة المقدمة حسب القسط الشهري للجهاز: بدون مخاطر = 0 شهر، منخفض = شهران، متوسط = 4 أشهر، مرتفع = 8 أشهر. أما Standalone فيستخدم 0 أو 1 أو 2 أو 3 أشهر. تُحسب الضريبة وأي مبلغ يتجاوز الحد بشكل منفصل.' },
    { keys: ['vat','tax','ضريبة','الضريبة'], en: 'The calculator applies 10% VAT to the device amount. Insurance VAT is handled according to the selected insurance plan. Apple Care Protect+ is added to the monthly installment and does not add an upfront insurance VAT payment.', ar: 'تطبق الحاسبة ضريبة قيمة مضافة بنسبة 10% على مبلغ الجهاز. تُحسب ضريبة التأمين حسب الخطة المختارة. تُضاف Apple Care Protect+ إلى القسط الشهري ولا تتطلب دفعة ضريبة تأمين مقدماً.' },
    { keys: ['cap','limit','exceed','over','تجاوز','الحد'], en: 'The package cap depends on the selected package and customer tenure. If the device price is higher than the applicable cap, the customer remains eligible; the amount above the cap is added to the upfront payment.', ar: 'يعتمد حد الجهاز على الباقة ومدة اشتراك العميل. إذا تجاوز سعر الجهاز الحد المسموح، يبقى العميل مؤهلاً، ويُضاف المبلغ الزائد إلى الدفعة المقدمة.' },
    { keys: ['insurance','apple care','protect','تأمين','ابل كير'], en: 'Choose an insurance plan from the Insurance Plan list. Its monthly amount is included in the monthly total. Apple Care Protect+ is calculated as a monthly installment based on the selected term (12, 18 or 24 months), with no upfront insurance VAT.', ar: 'اختر خطة التأمين من قائمة Insurance Plan. تُضاف قيمة التأمين الشهرية إلى الإجمالي الشهري. تُحسب Apple Care Protect+ كقسط شهري حسب المدة المختارة (12 أو 18 أو 24 شهراً)، دون ضريبة تأمين مقدمة.' },
    { keys: ['term','months','12','18','24','مدة','شهر'], en: 'Select 12, 18 or 24 months from Term. The device monthly installment changes according to the selected term.', ar: 'اختر 12 أو 18 أو 24 شهراً من خانة Term. يتغير القسط الشهري للجهاز حسب المدة المختارة.' },
    { keys: ['bundle','device','search','picture','image','حزمة','جهاز','صورة'], en: 'In Postpaid, choose a package first, then search for a device bundle. Selecting a bundle fills in its device price automatically. If the bundle is not listed, enter the device amount manually.', ar: 'في Postpaid اختر الباقة أولاً، ثم ابحث عن حزمة الجهاز. عند اختيار الحزمة يُضاف سعر الجهاز تلقائياً. إذا لم تجد الحزمة، أدخل سعر الجهاز يدوياً.' },
    { keys: ['standalone'], en: 'Use the Standalone tab for standalone calculations. Enter the device amount manually, then select customer tenure, package, risk, term and insurance. Standalone uses a different risk down-payment scale from Postpaid.', ar: 'استخدم تبويب Standalone للحسابات المستقلة. أدخل سعر الجهاز يدوياً، ثم اختر مدة العميل والباقة والمخاطر والمدة والتأمين. يختلف نظام الدفعة المقدمة للمخاطر عن Postpaid.' },
    { keys: ['history','save','حفظ','السجل'], en: 'Use Save Calculation to store a calculation in your account history, or View History to review saved calculations. You need to be signed in with an authorized staff account.', ar: 'استخدم Save Calculation لحفظ العملية في سجل حسابك، أو View History لعرض العمليات المحفوظة. يجب تسجيل الدخول بحساب موظف مصرح له.' },
    { keys: ['reset','clear','إعادة','مسح'], en: 'Use the Reset button in the active Postpaid or Standalone tab to clear the current quotation and start a new calculation.', ar: 'استخدم زر Reset في تبويب Postpaid أو Standalone لمسح بيانات العملية الحالية والبدء بحساب جديد.' },
    { keys: ['help','how','use','start','مساعدة','كيف','استخدم'], en: 'To start: choose Postpaid or Standalone, select the customer tenure and package, choose risk and term, select insurance if needed, then choose a device bundle or enter its price. Review the upfront and monthly totals.', ar: 'للبدء: اختر Postpaid أو Standalone، ثم حدد مدة العميل والباقة والمخاطر والمدة، واختر التأمين إن لزم، ثم حدد حزمة الجهاز أو أدخل سعره. راجع الإجمالي المقدم والإجمالي الشهري.' }
  ];

  function addMessage(text, who) {
    const item = document.createElement('div');
    item.className = 'chatbot-message ' + who;
    item.textContent = text;
    messages.appendChild(item);
    messages.scrollTop = messages.scrollHeight;
  }
  const money = id => {
    const node = $(id);
    return node ? node.textContent.trim() : '—';
  };
  const fire = el => {
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  };
  function parseCalculation(question) {
    const q = question.toLowerCase();
    const isStandalone = /\bstandalone\b/.test(q);
    const amountMatch = q.match(/(?:device|price|جهاز|سعر)\s*(?:amount\s*)?(?:bd\s*)?(\d{2,4}(?:\.\d{1,3})?)/i) || q.match(/(?:bd\s*)(\d{2,4}(?:\.\d{1,3})?)/i);
    const termMatch = q.match(/\b(12|18|24)\s*(?:months?|mos?|m)?\b/i);
    const risk = /\b(high|مرتفع)\b/.test(q) ? (isStandalone ? '3' : '8')
      : /\b(medium|med|متوسط)\b/.test(q) ? (isStandalone ? '2' : '4')
      : /\b(low|منخفض)\b/.test(q) ? (isStandalone ? '1' : '2')
      : /\b(no risk|none|بدون مخاطر)\b/.test(q) ? '0' : null;
    const tenure = /\b(new|new customer|جديد)\b/.test(q) ? 'new'
      : /\b(mid|6\s*(?:to|-)\s*12|متوسط المدة)\b/.test(q) ? 'mid'
      : /\b(existing|old|12\+|existing customer|حالي)\b/.test(q) ? 'existing' : null;
    const amount = amountMatch ? Number(amountMatch[1]) : null;
    const term = termMatch ? termMatch[1] : null;
    const insurance = /\b(apple care|applecare)\b/.test(q) ? 'applecare'
      : /\b(vip)\b/.test(q) ? 'vip'
      : /\b(international|international insurance)\b/.test(q) ? 'international'
      : /\b(device insure|device insurance)\b/.test(q) ? 'device'
      : /\b(no insurance|without insurance|no insure|بدون تأمين)\b/.test(q) ? '0' : '0';
    const packageSelect = $(isStandalone ? 'sa_package' : 'package');
    const options = packageSelect ? [...packageSelect.options].filter(o => o.value) : [];
    let pkg = null;
    const packageWords = q.replace(/\b(new customer|existing customer|standalone|postpaid|high|medium|med|low|no risk|risk|calculate|calculation|quote|please|months?|mos?)\b/g, ' ');
    // Prefer the full package name so "Basic BD11" cannot accidentally
    // select "Basic Int BD11" just because both contain the same rental.
    const requestedPackage = q.match(/\b(basic(?:\s+int)?|extra(?:\s+int|\s+plus|\s+max)?|one\s+plan(?:\s+plus|\s+max|\s+child)?|staff)\s+(?:bd\s*)?(10\.5|11|12\.5|15|16|18\.5|22|30|33|44|66|77|110)\b/i);
    if (requestedPackage) {
      const wanted = requestedPackage[0].toLowerCase().replace(/\s+/g, ' ').trim();
      pkg = options.find(o => o.textContent.toLowerCase().replace(/\s+/g, ' ').trim() === wanted)
        || options.find(o => o.textContent.toLowerCase().replace(/\s+/g, ' ').includes(wanted));
    }
    const numericPackage = q.match(/\b(?:bd\s*)?(10\.5|11|12\.5|15|16|18\.5|22|30|33|44|66|77|110)\b/i);
    if (!pkg && numericPackage) {
      pkg = options.find(o => {
        const val = String(o.value).replace(/[^\d.]/g, '');
        return val === numericPackage[1] || new RegExp('\\b' + numericPackage[1].replace('.', '\\.') + '\\b').test(o.textContent);
      });
    }
    if (!pkg) {
      const matches = options.filter(o => {
        const label = o.textContent.toLowerCase();
        const tokens = packageWords.split(/[^a-z0-9.]+/).filter(t => t.length > 2);
        return tokens.length && tokens.filter(t => label.includes(t)).length >= Math.min(2, tokens.length);
      }).sort((a,b) => b.textContent.length-a.textContent.length);
      pkg = matches[0] || null;
    }
    const missing = [];
    if (!tenure) missing.push(isArabic() ? 'نوع العميل (جديد أو حالي)' : 'customer type (new or existing)');
    if (!pkg) missing.push(isArabic() ? 'اسم الباقة' : 'package name');
    if (risk === null) missing.push(isArabic() ? 'فئة المخاطر' : 'risk level');
    if (!amount || amount <= 0) missing.push(isArabic() ? 'سعر الجهاز' : 'device price');
    if (!term) missing.push(isArabic() ? 'مدة التقسيط (12 أو 18 أو 24)' : 'term (12, 18 or 24 months)');
    if (missing.length) {
      return { error: isArabic()
        ? 'لإجراء الحساب، أرسل التفاصيل التالية: ' + missing.join('، ') + '. مثال: عميل جديد، Basic BD11، مخاطر متوسطة، جهاز 450، 12 شهر.'
        : 'To calculate, please include: ' + missing.join(', ') + '. Example: new customer, Basic BD11, medium risk, device BD450, 12 months.' };
    }
    return { isStandalone, tenure, pkg, risk, amount, term, insurance };
  }
  function calculateFromChat(question) {
    const data = parseCalculation(question);
    if (data.error) return data.error;
    const prefix = data.isStandalone ? 'sa_' : '';
    if (data.isStandalone) {
      const tab = document.querySelector('[data-tab="standalone"]');
      if (tab) tab.click();
    } else {
      const tab = document.querySelector('[data-tab="postpaid"]');
      if (tab) tab.click();
    }
    const set = (id, value) => {
      const el = $(prefix + id);
      if (!el) throw new Error('Missing calculator field: ' + prefix + id);
      el.value = String(value);
      fire(el);
    };
    try {
      set('customer', data.tenure);
      set('package', data.pkg.value);
      set('risk', data.risk);
      set('term', data.term);
      set('insurance', data.insurance);
      set('device', data.amount);
      // Explicitly invoke the same calculator function used by the page.
      // This avoids relying only on synthetic input/change events.
      if (data.isStandalone && typeof window.calculateStandaloneTotal === 'function') {
        window.calculateStandaloneTotal();
      } else if (!data.isStandalone && typeof window.calculateTotal === 'function') {
        window.calculateTotal();
      }
    } catch (error) {
      return isArabic()
        ? 'تعذر تحديث حقول الحاسبة. يرجى تحديث الصفحة والمحاولة مرة أخرى.'
        : 'I could not update the calculator fields. Please refresh the page and try again.';
    }
    const cap = money(prefix + 'cap');
    const gap = money(prefix + 'gap');
    const monthlyDevice = money(prefix + 'deviceMonthly');
    const insuranceMonthly = money(prefix + 'insuranceAmount');
    const riskDP = money(prefix + 'riskDP');
    const vat = money(prefix + 'vat');
    const insuranceVat = money(prefix + 'insuranceVat');
    const upfront = money(prefix + 'total');
    const monthly = money(prefix + 'monthly');
    const monthlyRental = money(prefix + 'monthlyWithRental');
    return (isArabic() ? 'نتيجة الحساب (تم تحديث الحاسبة أيضاً):\n' : 'Calculation result (the calculator form has also been updated):\n') +
      (isArabic() ? 'الباقة: ' : 'Package: ') + data.pkg.textContent.trim() + '\n' +
      (isArabic() ? 'سعر الجهاز: ' : 'Device price: ') + 'BD ' + data.amount.toFixed(3) + '\n' +
      (isArabic() ? 'مدة التقسيط: ' : 'Term: ') + data.term + (isArabic() ? ' شهر\n' : ' months\n') +
      (isArabic() ? 'حد الجهاز: ' : 'Device cap: ') + cap + '\n' +
      (isArabic() ? 'المبلغ فوق الحد: ' : 'Above-cap amount: ') + gap + '\n' +
      (isArabic() ? 'القسط الشهري للجهاز: ' : 'Device monthly: ') + monthlyDevice + '\n' +
      (isArabic() ? 'قسط التأمين الشهري: ' : 'Insurance monthly: ') + insuranceMonthly + '\n' +
      (isArabic() ? 'دفعة المخاطر: ' : 'Risk down payment: ') + riskDP + '\n' +
      (isArabic() ? 'ضريبة الجهاز: ' : 'Device VAT: ') + vat + '\n' +
      (isArabic() ? 'ضريبة التأمين المقدمة: ' : 'Upfront insurance VAT: ') + insuranceVat + '\n' +
      (isArabic() ? 'الإجمالي المقدم: ' : 'Total upfront: ') + upfront + '\n' +
      (isArabic() ? 'الإجمالي الشهري: ' : 'Total monthly: ') + monthly + '\n' +
      (isArabic() ? 'الإجمالي الشهري مع رسوم الباقة: ' : 'Monthly including package rental: ') + monthlyRental;
  }
  function reply(question) {
    const q = question.toLowerCase();
    const calculationIntent = /\b(calculate|calculation|quote|work out|how much|calc)\b/.test(q) ||
      (/\b(bd\s*)?\d{2,4}(?:\.\d{1,3})?\b/.test(q) && /\b(new|existing|high|medium|low|risk|months?|standalone)\b/.test(q)) ||
      /احسب|الحساب|كم المبلغ/.test(q);
    if (calculationIntent) return calculateFromChat(question);
    const found = answers.find(entry => entry.keys.some(key => q.includes(key)));
    if (found) return isArabic() ? found.ar : found.en;
    return isArabic()
      ? 'لم أجد إجابة محددة لهذا السؤال. يمكنني شرح الباقات والمخاطر والضريبة والتأمين، أو إجراء حساب إذا أرسلت نوع العميل والباقة والمخاطر وسعر الجهاز ومدة التقسيط.'
      : 'I could not find a specific answer. I can explain packages, risk, VAT and insurance, or calculate a quote if you provide customer type, package, risk, device price and term.';
  }
  function send(question) {
    const value = String(question || '').trim();
    if (!value) return;
    addMessage(value, 'user');
    addMessage(reply(value), 'bot');
    input.value = '';
    input.focus();
  }
  function openChat() {
    panel.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    if (!messages.children.length) {
      addMessage(isArabic()
        ? 'مرحباً! أنا مساعد حاسبة أجهزة بتلكو. اسألني عن طريقة الحساب أو الباقات أو الدفعات أو التأمين.'
        : 'Hello! I am the Batelco Calculator Assistant. Ask me about calculations, packages, down payments or insurance.', 'bot');
    }
    input.focus();
  }
  function closeChat() {
    panel.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
  }
  toggle.addEventListener('click', () => panel.hidden ? openChat() : closeChat());
  $('chatbotClose').addEventListener('click', closeChat);
  form.addEventListener('submit', event => { event.preventDefault(); send(input.value); });
  document.querySelectorAll('#chatbotQuick [data-question]').forEach(button => {
    button.addEventListener('click', () => send(button.dataset.question));
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && !panel.hidden) closeChat(); });
})();