(() => {
  "use strict";
  const SETTINGS_ID = "calculator";
  const SETTINGS_TABLE = "calculator_settings";
  let settingsLoaded = false;
  let seedNeeded = false;

  function refreshCalculator() {
    updatePackageDropdowns();
    initTomSelect();
    populateRemoveBundleDropdown();
    calculateTotal();
    calculateStandaloneTotal();
    document.dispatchEvent(new Event("calculator:settings-refreshed"));
  }

  function applySettings(row) {
    if (!row) return;
    PKG_CAPS = fixInfinity(row.postpaid_packages || DEFAULT_PKG_CAPS);
    SA_PKG_CAPS = fixInfinity(row.standalone_packages || DEFAULT_SA_PKG_CAPS);
    BUNDLES_DATA = row.device_bundles || DEFAULT_BUNDLES;
    settingsLoaded = true;
    ["batelco_postpaid_pkgs_v4","batelco_standalone_pkgs_v3","batelco_bundles_master_v5"]
      .forEach(key => localStorage.removeItem(key));
    refreshCalculator();
  }

  function makePayload(userId) {
    return {
      id: SETTINGS_ID,
      postpaid_packages: JSON.parse(JSON.stringify(PKG_CAPS)),
      standalone_packages: JSON.parse(JSON.stringify(SA_PKG_CAPS)),
      device_bundles: BUNDLES_DATA,
      updated_at: new Date().toISOString(),
      updated_by: userId
    };
  }

  async function persistSettings() {
    const client = window.BatelcoSupabase;
    if (!client) throw new Error("Supabase is not configured.");
    if (!window.BatelcoAuth?.isAdmin()) throw new Error("Administrator access is required.");
    const { data: { user }, error: userError } = await client.auth.getUser();
    if (userError || !user) throw new Error("Your session has expired. Please sign in again.");
    const { error } = await client.from(SETTINGS_TABLE).upsert(makePayload(user.id), { onConflict: "id" });
    if (error) throw new Error(error.message);
    settingsLoaded = true;
  }

  async function seedSettingsIfNeeded() {
    if (!seedNeeded || !window.BatelcoAuth?.isAdmin()) return;
    try {
      await persistSettings();
      seedNeeded = false;
      console.info("Calculator settings initialized in Supabase from the current browser defaults.");
    } catch (error) {
      console.error("Could not initialize calculator settings:", error);
      alert("Could not initialize shared calculator settings: " + error.message);
    }
  }

  async function loadSettings() {
    const client = window.BatelcoSupabase;
    if (!client) {
      console.warn("Supabase client unavailable. Using built-in defaults; admin changes remain disabled.");
      return;
    }
    const { data, error } = await client.from(SETTINGS_TABLE)
      .select("postpaid_packages,standalone_packages,device_bundles")
      .eq("id", SETTINGS_ID).maybeSingle();
    if (error) {
      console.error("Could not load central calculator settings:", error.message);
      alert("Could not load shared settings from Supabase. Built-in defaults are being shown.");
      return;
    }
    if (data) {
      applySettings(data);
    } else {
      seedNeeded = true;
      if (await window.BatelcoAuth?.refreshAdmin()) await seedSettingsIfNeeded();
      else console.warn("No shared settings row exists yet. The first verified administrator will initialize it.");
    }
  }

  function requireAdmin() {
    if (window.BatelcoAuth?.isAdmin()) return true;
    alert("Administrator sign-in is required to change packages or device bundles.");
    return false;
  }

  function readCap(inputId) {
    const raw = document.getElementById(inputId).value.trim();
    if (!raw) return null;
    const value = Number(raw);
    if (!Number.isFinite(value) || value < 0) throw new Error("Caps must be valid non-negative numbers or left blank for no cap.");
    return value;
  }

  async function runAdminAction(action) {
    try {
      await action();
      await persistSettings();
      refreshCalculator();
    } catch (error) {
      console.error("Admin settings update failed:", error);
      alert("Could not save the changes: " + (error.message || "Unknown error"));
      const client = window.BatelcoSupabase;
      if (client) {
        const { data } = await client.from(SETTINGS_TABLE)
          .select("postpaid_packages,standalone_packages,device_bundles")
          .eq("id", SETTINGS_ID).maybeSingle();
        if (data) applySettings(data);
      }
    }
  }

  function interceptButton(id, handler) {
    const button = document.getElementById(id);
    if (!button) return;
    button.addEventListener("click", event => {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!requireAdmin()) return;
      handler();
    }, true);
  }

  interceptButton("addPackageBtn", () => runAdminAction(() => {
    const type = document.getElementById("adminPkgType").value;
    const key = document.getElementById("adminPkgName").value.trim();
    if (!key) throw new Error("Enter a package name or value.");
    const item = fixInfinity([{ key, label: key, new: readCap("adminNewCap"), mid: readCap("adminMidCap"), existing: readCap("adminExistingCap") }])[0];
    const list = type === "standalone" ? SA_PKG_CAPS : PKG_CAPS;
    const index = list.findIndex(pkg => String(pkg.key) === key);
    if (index >= 0) list[index] = item;
    else list.push(item);
    document.getElementById("adminPkgName").value = "";
    ["adminNewCap","adminMidCap","adminExistingCap"].forEach(id => document.getElementById(id).value = "");
  }));

  interceptButton("removePackageBtn", () => runAdminAction(() => {
    const type = document.getElementById("adminRemovePkgType").value;
    const key = document.getElementById("adminRemovePkgSelect").value;
    if (!key) throw new Error("Select a package to remove.");
    if (type === "standalone") SA_PKG_CAPS = SA_PKG_CAPS.filter(pkg => String(pkg.key) !== key);
    else PKG_CAPS = PKG_CAPS.filter(pkg => String(pkg.key) !== key);
  }));

  interceptButton("addBundleBtn", () => runAdminAction(() => {
    const name = document.getElementById("adminBundleName").value.trim();
    const price = Number(document.getElementById("adminBundlePrice").value);
    if (!name || !Number.isFinite(price) || price < 0) throw new Error("Enter a bundle name and a valid non-negative price.");
    BUNDLES_DATA[name] = price;
    document.getElementById("adminBundleName").value = "";
    document.getElementById("adminBundlePrice").value = "";
  }));

  interceptButton("removeBundleBtn", () => runAdminAction(() => {
    const name = document.getElementById("adminRemoveBundleSelect").value;
    if (!name || !(name in BUNDLES_DATA)) throw new Error("Select a bundle to remove.");
    delete BUNDLES_DATA[name];
  }));

  if (window.BatelcoSupabase) {
    window.BatelcoSupabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session) Promise.resolve().then(async () => {
        const admin = await window.BatelcoAuth?.refreshAdmin();
        if (admin && !settingsLoaded) {
          if (seedNeeded) await seedSettingsIfNeeded();
          else await loadSettings();
        }
      });
    });
  }

  document.addEventListener("DOMContentLoaded", loadSettings);
})();

