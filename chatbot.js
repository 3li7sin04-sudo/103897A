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
    { keys: ['reset','clear','إعادة','مسح'], en: 'Use the Reset button to clear the current Postpaid form and start a new calculation.', ar: 'استخدم زر Reset لمسح بيانات نموذج Postpaid والبدء بحساب جديد.' },
    { keys: ['help','how','use','start','مساعدة','كيف','استخدم'], en: 'To start: choose Postpaid or Standalone, select the customer tenure and package, choose risk and term, select insurance if needed, then choose a device bundle or enter its price. Review the upfront and monthly totals.', ar: 'للبدء: اختر Postpaid أو Standalone، ثم حدد مدة العميل والباقة والمخاطر والمدة، واختر التأمين إن لزم، ثم حدد حزمة الجهاز أو أدخل سعره. راجع الإجمالي المقدم والإجمالي الشهري.' }
  ];

  function addMessage(text, who) {
    const item = document.createElement('div');
    item.className = 'chatbot-message ' + who;
    item.textContent = text;
    messages.appendChild(item);
    messages.scrollTop = messages.scrollHeight;
  }
  function reply(question) {
    const q = question.toLowerCase();
    const found = answers.find(entry => entry.keys.some(key => q.includes(key)));
    if (found) return isArabic() ? found.ar : found.en;
    return isArabic()
      ? 'لم أجد إجابة محددة لهذا السؤال. يمكنني المساعدة في شرح الباقات وحدود الأجهزة والمخاطر والدفعات المقدمة والضريبة والتأمين ومدة الأقساط.'
      : 'I could not find a specific answer. I can help with packages, device caps, risk categories, down payments, VAT, insurance and installment terms.';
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