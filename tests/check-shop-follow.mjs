// Shop follow check: a buyer can follow/unfollow a seller shop from the shop page,
// guests are refused, owners can't follow their own shop, counts persist.
//   node tests/check-shop-follow.mjs
import { setup, call, ok, finish } from "./harness.mjs";

try {
  const [admin, seller, buyer] = await setup(["admin", "seller", "buyer"]);
  const reg = await call("POST", "/api/seller/register", seller.token, { name: "Follow Test Shop" });
  ok(reg.status === 201 && reg.data?.store?.slug, "seller shop created", reg);
  const slug = reg.data.store.slug;

  const guest = await call("POST", `/api/stores/${slug}/follow`, null, {});
  ok(guest.status === 401, "guest follow refused", guest);

  const own = await call("POST", `/api/stores/${slug}/follow`, seller.token, {});
  ok(own.status === 400, "owner can't follow own shop", own);

  const f1 = await call("POST", `/api/stores/${slug}/follow`, buyer.token, {});
  ok(f1.status === 200 && f1.data.following === true && f1.data.followerCount === 1, "buyer follows, count 1", f1);

  const page = await call("GET", `/api/stores/${slug}`, buyer.token);
  ok(page.data?.store?.isFollowing === true && page.data?.store?.followerCount === 1, "shop page shows following + count", page.data?.store);

  const anon = await call("GET", `/api/stores/${slug}`, null);
  ok(anon.data?.store?.isFollowing === false && anon.data?.store?.followerCount === 1, "guest sees count, not following", anon.data?.store);

  const f2 = await call("POST", `/api/stores/${slug}/follow`, buyer.token, {});
  ok(f2.status === 200 && f2.data.following === false && f2.data.followerCount === 0, "buyer unfollows, count 0", f2);

  const missing = await call("POST", `/api/stores/no-such-shop/follow`, buyer.token, {});
  ok(missing.status === 404, "unknown shop 404", missing);
  void admin;
} catch (e) {
  await finish(e);
}
await finish();
