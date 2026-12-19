(() => {
  "use strict";
  const client = window.BatelcoSupabase;
  const $ = (id) => document.getElementById(id);
  const toggle = $("auditToggle"), panel = $("auditPanel"), status = $("auditStatus");
  const entries = $("auditEntries"), action = $("auditAction"), type = $("auditType");
  const refresh = $("auditRefresh"), more = $("auditMore");
  if (!toggle || !client) return;

  const strings = {
    en: { title:"Administrator Audit Log", subtitle:"Review package and bundle changes recorded by the database.", open:"View audit log", close:"Hide audit log", action:"Action", allActions:"All actions", added:"Added", updated:"Updated", deleted:"Deleted", type:"Item type", allTypes:"All types", postpaid_package:"Postpaid package", standalone_package:"Standalone package", device_bundle:"Device bundle", refresh:"Refresh", older:"Load older entries", loading:"Loading audit log…", empty:"No matching changes have been recorded yet.", denied:"Only an MFA-verified administrator can view the audit log. Sign in with your authenticator code.", failed:"Could not load the audit log. Please try again.", shown:"entries shown", before:"Before", after:"After", system:"System / database", unknown:"Unknown administrator", newCap:"0–6 months", midCap:"6–12 months", existingCap:"12+ months", label:"Package label", unlimited:"No cap", none:"—", bahrain:"Bahrain time" },
    ar: { title:"سجل تدقيق المسؤول", subtitle:"مراجعة تغييرات الباقات وحزم الأجهزة المسجلة في قاعدة البيانات.", open:"عرض سجل التدقيق", close:"إخفاء سجل التدقيق", action:"الإجراء", allActions:"كل الإجراءات", added:"إضافة", updated:"تعديل", deleted:"حذف", type:"نوع العنصر", allTypes:"كل الأنواع", postpaid_package:"باقة الدفع الآجل", standalone_package:"باقة الجهاز المستقلة", device_bundle:"حزمة جهاز", refresh:"تحديث", older:"عرض السجلات الأقدم", loading:"جارٍ تحميل سجل التدقيق…", empty:"لا توجد تغييرات مسجلة مطابقة.", denied:"يمكن للمسؤول الذي تحقق باستخدام المصادقة الثنائية فقط عرض السجل. سجل الدخول باستخدام رمز المصادقة.", failed:"تعذر تحميل سجل التدقيق. حاول مرة أخرى.", shown:"سجلات معروضة", before:"قبل", after:"بعد", system:"النظام / قاعدة البيانات", unknown:"مسؤول غير معروف", newCap:"٠–٦ أشهر", midCap:"٦–١٢ شهرًا", existingCap:"١٢+ شهرًا", label:"اسم الباقة", unlimited:"بلا حد", none:"—", bahrain:"توقيت البحرين" }
  };
  const language = () => document.documentElement.lang === "ar" ? "ar" : "en";
  const t = (key) => strings[language()][key] || key;
  const PAGE = 30;
  let rows = [], generation = 0, busy = false, hasMore = false, statusKey = "", statusError = false;

  function setStatus(key, error = false) {
    statusKey = key; statusError = error;
    status.textContent = key === "shown" ? `${rows.length} ${t("shown")} · ${t("bahrain")}` : key ? t(key) : "";
    status.dataset.error = String(error);
  }
  function syncLanguage() {
    document.querySelectorAll("[data-audit-i18n]").forEach(el => { el.textContent = t(el.dataset.auditI18n); });
    toggle.textContent = t(panel.hidden ? "open" : "close");
    renderRows();
    setStatus(statusKey, statusError);
  }
  function element(tag, className, value) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (value !== undefined) el.textContent = value;
    return el;
  }
  function amount(v) {
    if (v === null) return t("unlimited");
    return typeof v === "number" && Number.isFinite(v) ? `BD ${v.toFixed(3)}` : String(v ?? t("none"));
  }
  function displayValue(row, value) {
    if (value === null || value === undefined) return t("none");
    if (row.item_type === "device_bundle") return amount(value);
    if (typeof value !== "object" || Array.isArray(value)) return String(value);
    const lines = [`${t("label")}: ${value.label ?? value.key ?? row.item_name}`];
    [["new", "newCap"], ["mid", "midCap"], ["existing", "existingCap"]].forEach(([field, label]) => {
      if (Object.prototype.hasOwnProperty.call(value, field)) lines.push(`${t(label)}: ${amount(value[field])}`);
    });
    return lines.join("\n");
  }
  function timeLabel(iso) {
    const date = new Date(iso);
    return Number.isNaN(date.getTime()) ? String(iso) : new Intl.DateTimeFormat(language() === "ar" ? "ar-BH" : "en-GB", { timeZone:"Asia/Bahrain", dateStyle:"medium", timeStyle:"short" }).format(date);
  }
  function renderRows() {
    entries.replaceChildren();
    for (const row of rows) {
      const card = element("article", "audit-entry");
      const header = element("div", "audit-entry-header");
      const title = element("div", "audit-entry-title");
      title.append(element("strong", "", row.item_name));
      title.append(element("p", "", `${t(row.item_type)} · ${row.actor_email || (row.actor_id ? t("unknown") : t("system"))}`));
      const pill = element("span", "audit-pill", t(row.action));
      pill.dataset.action = row.action;
      const time = element("time", "", timeLabel(row.occurred_at)); time.dateTime = row.occurred_at;
      header.append(title, pill, time);
      const values = element("div", "audit-values");
      for (const [label, data] of [["before", row.before_value], ["after", row.after_value]]) {
        const value = element("div", "audit-value");
        value.append(element("span", "", t(label)), element("pre", "", displayValue(row, data)));
        values.append(value);
      }
      card.append(header, values); entries.append(card);
    }
    more.hidden = !hasMore || panel.hidden;
  }
  function clear(close = true) {
    generation++; rows = []; busy = false; hasMore = false;
    entries.replaceChildren(); setStatus(""); more.hidden = true;
    refresh.disabled = false; more.disabled = false;
    if (close) { panel.hidden = true; toggle.setAttribute("aria-expanded", "false"); toggle.textContent = t("open"); }
  }
  async function verifyAdmin() {
    const {data:{user},error} = await client.auth.getUser();
    if (error || !user) return false;
    const {data:profile,error:profileError} = await client.from("profiles").select("role").eq("id", user.id).maybeSingle();
    if (profileError || profile?.role !== "admin") return false;
    const {data:assurance,error:assuranceError} = await client.auth.mfa.getAuthenticatorAssuranceLevel();
    return !assuranceError && assurance?.currentLevel === "aal2";
  }
  async function load(append = false) {
    if (panel.hidden || (append && (busy || !hasMore))) return;
    if (!append) clear(false);
    const request = ++generation;
    busy = true; refresh.disabled = true; more.disabled = true;
    setStatus("loading");
    try {
      if (!await verifyAdmin()) {
        if (request === generation) { rows = []; hasMore = false; renderRows(); setStatus("denied", true); }
        return;
      }
      // RLS independently requires the administrator profile and an AAL2 session.
      let query = client.from("admin_audit_log").select("id,occurred_at,actor_id,actor_email,action,item_type,item_name,before_value,after_value").order("id", {ascending:false}).limit(PAGE + 1);
      if (action.value) query = query.eq("action", action.value);
      if (type.value) query = query.eq("item_type", type.value);
      if (append && rows.length) query = query.lt("id", rows[rows.length - 1].id);
      const {data,error} = await query;
      if (request !== generation || panel.hidden) return;
      if (error) throw error;
      const page = Array.isArray(data) ? data : [];
      hasMore = page.length > PAGE;
      rows = append ? rows.concat(page.slice(0, PAGE)) : page.slice(0, PAGE);
      renderRows(); setStatus(rows.length ? "shown" : "empty");
    } catch (err) {
      if (request !== generation) return;
      rows = []; hasMore = false; renderRows(); setStatus("failed", true);
      console.warn("Audit log could not be loaded:", err?.message || err);
    } finally {
      if (request === generation) { busy = false; refresh.disabled = false; more.disabled = false; }
    }
  }
  toggle.addEventListener("click", () => {
    if (!panel.hidden) { clear(); return; }
    panel.hidden = false; toggle.setAttribute("aria-expanded","true"); toggle.textContent = t("close"); load();
  });
  refresh.addEventListener("click", () => load());
  action.addEventListener("change", () => load());
  type.addEventListener("change", () => load());
  more.addEventListener("click", () => load(true));
  // Never retain old administrator data across logout, sign-in or token change.
  client.auth.onAuthStateChange((event, session) => {
    if (["SIGNED_OUT","SIGNED_IN","USER_UPDATED","TOKEN_REFRESHED","MFA_CHALLENGE_VERIFIED"].includes(event) || !session) clear();
  });
  new MutationObserver(syncLanguage).observe(document.documentElement, { attributes:true, attributeFilter:["lang"] });
  syncLanguage();
})();
