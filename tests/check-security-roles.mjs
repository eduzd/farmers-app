// Security/roles check: legacy admin setup gate, moderator role scope, bKash guards,
// catalog role gates, admin-defined units, official approval is UI-side (not here).
//   node tests/check-security-roles.mjs
import { setup, call, ok, finish } from "./harness.mjs";

try {
  const [admin, mod, user, seller] = await setup(["admin", "mod", "plain", "sellerx"]);

  // Legacy admin setup is closed without ADMIN_SETUP_TOKEN on the server.
  const setupTry = await call("POST", "/api/admin/setup", null, { username: "root", password: "long-password-1" });
  ok(setupTry.status === 403, "legacy admin setup closed without setup token", setupTry);

  // bKash: guests refused; signed-in gets clear not-set-up (no hard-coded sandbox account).
  const bkGuest = await call("POST", "/api/bkash/create-payment", null, { paymentType: "welfare", amount: 1, userId: "x" });
  ok(bkGuest.status === 401, "bKash create requires sign-in", bkGuest);
  const bkUser = await call("POST", "/api/bkash/create-payment", user.token, { paymentType: "welfare", amount: 1 });
  ok(bkUser.status === 503, "bKash without merchant keys says not set up", bkUser);
  const bkBad = await call("POST", "/api/bkash/execute-payment", user.token, { paymentID: "nope" });
  ok(bkBad.status === 503 || bkBad.status === 404, "bKash execute guarded", bkBad);

  // Catalog gates: no store -> no listing; plain user -> no expert/event.
  const listing = await call("POST", "/api/catalog/listings", user.token, { name: "Rice", price: 60 });
  ok(listing.status === 403 && listing.data?.code === "NO_STORE", "listing without store refused", listing);
  const expert = await call("POST", "/api/catalog/experts", user.token, { name: "Dr Fish" });
  ok(expert.status === 403, "expert profile needs specialist role", expert);
  const event = await call("POST", "/api/catalog/events", user.token, { title: "Fair" });
  ok(event.status === 403, "event needs staff role", event);

  // Seller with a store can list; seller identity comes from the store, not the body.
  const reg = await call("POST", "/api/seller/register", seller.token, { name: "Gate Test Shop" });
  ok(reg.status === 201, "seller store created", reg);
  const listed = await call("POST", "/api/catalog/listings", seller.token, { name: "Rice", price: 60, seller: "Fake Name", hidden: true, rating: 5 });
  ok(listed.status === 201 && listed.data?.seller === "Gate Test Shop" && !listed.data?.hidden && listed.data?.rating !== 5,
    "listing seller from store, admin-only fields stripped", listed.data);

  // Moderator role: set by super admin; can read reports/support, cannot change settings/roles.
  const setRole = await call("PUT", `/api/admin/manage/users/${mod.id}`, admin.token, { role: "moderator" });
  ok(setRole.status === 200, "super admin sets moderator role", setRole);
  const reports = await call("GET", "/api/admin/reports", mod.token);
  ok(reports.status === 200 && Array.isArray(reports.data), "moderator can read post reports", reports.status);
  const support = await call("GET", "/api/admin/manage/support/threads", mod.token);
  ok(support.status === 200, "moderator can open support inbox", support.status);
  const modOverview = await call("GET", `/api/admin/manage/users/${user.id}/moderation`, mod.token);
  ok(modOverview.status === 200, "moderator can see moderation overview", modOverview.status);
  const warn = await call("POST", `/api/admin/manage/users/${user.id}/warn`, mod.token, { reason: "Test warning" });
  ok(warn.status === 201, "moderator can warn", warn);
  const ban = await call("POST", `/api/admin/manage/users/${user.id}/ban`, mod.token, { reason: "x", skipWarning: true });
  ok(ban.status === 403, "moderator cannot ban", ban);
  const roleGrab = await call("PUT", `/api/admin/manage/users/${mod.id}`, mod.token, { isSuperAdmin: true });
  ok(roleGrab.status === 403, "moderator cannot grant admin rights", roleGrab);
  const payments = await call("GET", "/api/admin/manage/payments", mod.token);
  ok(payments.status === 403, "moderator cannot open payment settings", payments);
  const plainReports = await call("GET", "/api/admin/reports", user.token);
  ok(plainReports.status === 403, "plain user cannot read reports", plainReports);

  // Admin-defined units: save, public list, product can use it, bad unit refused.
  const saveUnits = await call("PUT", "/api/admin/manage/units", admin.token, {
    custom: [{ id: "basket", labelEn: "basket", labelBn: "ঝুড়ি", sellAs: "pack", part: false }],
  });
  ok(saveUnits.status === 200 && saveUnits.data?.custom?.[0]?.id === "basket", "admin saves custom unit", saveUnits);
  const pubUnits = await call("GET", "/api/market/units", null);
  ok(pubUnits.data?.custom?.some((u) => u.id === "basket"), "custom unit in public list", pubUnits.data);
  const prod = await call("POST", "/api/seller/products", seller.token, {
    name: "Mangoes", price: 800, quantity: 20, unit: "basket", sellAs: "pack", packSize: 10, packUnit: "kg",
    options: [{ name: "Size", choices: [{ label: "Big", extra: 100 }, { label: "Small", extra: 0 }] }],
  });
  ok(prod.status === 201 && prod.data?.unit === "basket" && prod.data?.options?.[0]?.choices?.length === 2,
    "product uses custom unit + buyer options", prod.data);
  const badUnit = await call("POST", "/api/seller/products", seller.token, {
    name: "Bad", price: 10, quantity: 5, unit: "basket", sellAs: "weight",
  });
  ok(badUnit.status === 400, "custom unit in wrong sell-as refused", badUnit);
  const modUnits = await call("PUT", "/api/admin/manage/units", mod.token, { custom: [] });
  ok(modUnits.status === 403, "moderator cannot change units", modUnits);
} catch (e) {
  await finish(e);
}
await finish();
