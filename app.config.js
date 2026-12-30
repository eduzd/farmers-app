// One codebase, three Android apps (see src/lib/appVariant.ts):
//   EXPO_PUBLIC_APP_VARIANT unset/main -> Farmers        (com.farmers.app)
//   EXPO_PUBLIC_APP_VARIANT=admin      -> Farmers Admin  (com.farmers.admin)
//   EXPO_PUBLIC_APP_VARIANT=seller     -> Farmers Seller (com.farmers.seller)
// Base settings live in app.json; this file only renames the app per variant so the
// three APKs can sit side by side on one phone.
const VARIANTS = {
  main: { name: "Farmers", slug: "farmers", scheme: "farmers", package: "com.farmers.app", projectId: "22760762-11c9-4ec5-9f8a-a84c89aa36a6" },
  admin: { name: "Farmers Admin", slug: "farmers-admin", scheme: "farmersadmin", package: "com.farmers.admin", projectId: "8ad17265-cb81-481c-a36c-4b5c03241621" },
  seller: { name: "Farmers Seller", slug: "farmers-seller", scheme: "farmersseller", package: "com.farmers.seller" },
};

module.exports = ({ config }) => {
  const v = VARIANTS[process.env.EXPO_PUBLIC_APP_VARIANT] || VARIANTS.main;
  const android = { ...config.android, package: v.package };
  // google-services.json only contains com.farmers.app; shipping it in the other
  // variants breaks their build. Add those packages in Firebase and drop their
  // own google-services.json in to re-enable push there.
  if (v.package !== "com.farmers.app") delete android.googleServicesFile;
  return {
    ...config,
    name: v.name,
    slug: v.slug,
    scheme: v.scheme,
    android,
    ios: { ...config.ios, bundleIdentifier: v.package },
    extra: { ...config.extra, ...(v.projectId ? { eas: { ...(config.extra && config.extra.eas), projectId: v.projectId } } : {}), appVariant: process.env.EXPO_PUBLIC_APP_VARIANT || "main" },
  };
};
