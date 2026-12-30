// Post tags + media cleaning check: up to three tags saved and returned in feed and
// post detail, "#" and repeats dropped, junk/huge media refused.
//   node tests/check-post-tags.mjs
import { setup, call, ok, finish } from "./harness.mjs";

try {
  const [admin, author] = await setup(["admin", "author"]);
  void admin;
  const comms = await call("GET", "/api/communities", null);
  const communityId = (Array.isArray(comms.data) ? comms.data : comms.data?.communities || [])[0]?.id;
  ok(!!communityId, "a community exists", comms.data);

  const huge = "data:image/jpeg;base64," + "A".repeat(2_000_000);
  const r = await call("POST", "/api/posts", author.token, {
    communityId,
    content: "আজ পুকুরে রুই ছাড়লাম",
    tags: ["#মাছ চাষ", "পুকুর", "মাছ চাষ", "খাবার", "চতুর্থ"],
    media: ["/uploads/abc.jpg", "javascript:alert(1)", huge, "https://example.com/x.jpg"],
  });
  ok(r.status === 201, "post created", r);
  ok(JSON.stringify(r.data?.tags) === JSON.stringify(["মাছ চাষ", "পুকুর", "খাবার"]), "three tags, # and repeats dropped", r.data?.tags);
  ok(JSON.stringify(r.data?.media) === JSON.stringify(["/uploads/abc.jpg", "https://example.com/x.jpg"]), "junk and huge media dropped", r.data?.media);

  const feed = await call("GET", `/api/posts?communityId=${communityId}`, author.token);
  const inFeed = (feed.data || []).find((p) => p.id === r.data.id);
  ok(JSON.stringify(inFeed?.tags) === JSON.stringify(["মাছ চাষ", "পুকুর", "খাবার"]), "tags show in feed", inFeed?.tags);

  const one = await call("GET", `/api/posts/${r.data.id}`, author.token);
  ok(JSON.stringify(one.data?.tags) === JSON.stringify(["মাছ চাষ", "পুকুর", "খাবার"]), "tags show on post detail", one.data?.tags);

  const plain = await call("POST", "/api/posts", author.token, { communityId, content: "No tags", media: [] });
  ok(plain.status === 201 && JSON.stringify(plain.data?.tags) === "[]", "post without tags still works", plain.data?.tags);
} catch (e) {
  await finish(e);
}
await finish();
