// Admin: AI news agents (কৃষি সংবাদ). Review the Bangla news drafts the agents wrote (edit, publish, reject),
// and set up agents: name, community, topic words, Bangla newspaper feeds, how often, and whether they
// publish by themselves. See server/newsAgents.ts.
import React, { useState } from "react";
import { View, Linking } from "react-native";
import { useTheme } from "@/hooks/useTheme";
import { apiDelete, apiGet, apiPost, apiPut } from "@/lib/api";
import { Page, Card, SectionTitle, Chip, ChipRow, Btn, Field, Empty, Loading, ErrorBox, Text, Thumb, ToggleRow, Segmented, Pill, useL, useLoader, confirmAsk, fmtDate, st } from "./ui";

type Feed = { name: string; url: string };
type Agent = { id: string; name: string; communityId: string | null; authorId?: string; topics: string[]; feeds: Feed[]; autoPublish: boolean; active: boolean; intervalHours: number; maxPerRun: number; lastRunAt: string | null; lastResult: string };
type Item = { id: string; agentName: string; url: string; source: string; title: string; image: string; content: string; status: string; note: string; createdAt: string | null; reviewedAt: string | null };
type Info = { agents: Agent[]; senders?: { id: string; nameBn: string; nameEn: string }[]; defaultFeeds: Feed[]; defaultTopics: string[]; communities: { id: string; nameBn: string; nameEn: string }[]; counts: Record<string, number> };
type Form = { id: string; name: string; communityId: string; authorId: string; topics: string; feeds: Feed[]; newFeed: string; autoPublish: boolean; active: boolean; intervalHours: string; maxPerRun: string };

export function NewsAgentsAdmin() {
  const { theme } = useTheme();
  const L = useL();
  const [tab, setTab] = useState<"pending" | "published" | "rejected" | "agents">("pending");
  const info = useLoader<Info>(() => apiGet("/api/admin/manage/news"), []);
  const items = useLoader<Item[]>(() => (tab === "agents" ? Promise.resolve([]) : apiGet(`/api/admin/manage/news/items?status=${tab}`)), [tab]);
  const [form, setForm] = useState<Form | null>(null);
  const [edit, setEdit] = useState<{ id: string; content: string } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const run = async (key: string, fn: () => Promise<any>) => {
    setBusy(key); setErr(null); setMsg(null);
    try {
      await fn();
    } catch (e: any) {
      setErr(e?.message || L("Something went wrong. Try again.", "কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।"));
    } finally {
      setBusy(null);
    }
  };
  const reload = () => { items.load(); info.load(); };
  const d = info.data;
  const commName = (id: string | null) => {
    const c = d?.communities.find((x) => x.id === id) || d?.communities[0];
    return c ? L(c.nameEn, c.nameBn) : "";
  };

  const newForm = (a?: Agent): Form => ({
    id: a?.id || "", name: a?.name || L("Farming news", "কৃষি ও মৎস্য সংবাদ"), communityId: a?.communityId || d?.communities[0]?.id || "", authorId: a?.authorId || d?.senders?.[0]?.id || "farmers-news",
    topics: (a?.topics || d?.defaultTopics || []).join(", "), feeds: a?.feeds || d?.defaultFeeds || [], newFeed: "",
    autoPublish: a?.autoPublish || false, active: a ? a.active : true, intervalHours: String(a?.intervalHours || 6), maxPerRun: String(a?.maxPerRun || 3),
  });

  const saveAgent = () => run("save", async () => {
    if (!form) return;
    const body = { name: form.name, communityId: form.communityId, authorId: form.authorId, topics: form.topics.split(/[,،\n]/).map((t) => t.trim()).filter(Boolean), feeds: form.feeds, autoPublish: form.autoPublish, active: form.active, intervalHours: Number(form.intervalHours), maxPerRun: Number(form.maxPerRun) };
    if (form.id) await apiPut(`/api/admin/manage/news/agents/${form.id}`, body);
    else await apiPost("/api/admin/manage/news/agents", body);
    setForm(null);
    setMsg(L("Agent saved", "এজেন্ট সংরক্ষিত হয়েছে"));
    info.load();
  });

  const runNow = (a: Agent) => run(`run-${a.id}`, async () => {
    const r: any = await apiPost(`/api/admin/manage/news/agents/${a.id}/run`);
    setMsg(L(`Found ${r.found} matching stories, ${r.added} new drafts, ${r.published} published.`, `মিলেছে ${r.found}টি খবর, নতুন খসড়া ${r.added}টি, প্রকাশিত ${r.published}টি।`) + (r.errors?.length ? " " + L(`${r.errors.length} source(s) had a problem.`, `${r.errors.length}টি উৎসে সমস্যা হয়েছে।`) : ""));
    reload();
  });

  const removeAgent = async (a: Agent) => {
    const yes = await confirmAsk(L("Delete this agent?", "এই এজেন্ট মুছবেন?"), L("Its waiting drafts are removed. Posts already published stay in the feed.", "অপেক্ষমাণ খসড়া মুছে যাবে। প্রকাশিত পোস্ট ফিডে থাকবে।"), L("Delete", "মুছুন"), L("Cancel", "বাতিল"), "danger" as any);
    if (yes) run(`del-${a.id}`, async () => { await apiDelete(`/api/admin/manage/news/agents/${a.id}`); info.load(); });
  };

  const publish = (i: Item) => run(`pub-${i.id}`, async () => {
    if (edit?.id === i.id) await apiPut(`/api/admin/manage/news/items/${i.id}`, { content: edit.content });
    await apiPost(`/api/admin/manage/news/items/${i.id}/publish`);
    setEdit(null);
    setMsg(L("Published to the community feed", "কমিউনিটি ফিডে প্রকাশিত হয়েছে"));
    reload();
  });
  const saveEdit = (i: Item) => run(`save-${i.id}`, async () => {
    if (!edit) return;
    await apiPut(`/api/admin/manage/news/items/${i.id}`, { content: edit.content });
    setEdit(null);
    items.load();
  });
  const reject = (i: Item) => run(`rej-${i.id}`, async () => { await apiPost(`/api/admin/manage/news/items/${i.id}/reject`); reload(); });

  const counts = d?.counts || {};
  const banner = (
    <>
      {err ? <Text style={{ color: theme.error, marginBottom: 10 }} testID="news-error">{err}</Text> : null}
      {msg ? <Text style={{ color: theme.success || theme.primary, marginBottom: 10, fontWeight: "700" }} testID="news-msg">{msg}</Text> : null}
    </>
  );

  if (form) {
    return (
      <Page testID="news-agent-form">
        <SectionTitle title={form.id ? L("Edit agent", "এজেন্ট সম্পাদনা") : L("New news agent", "নতুন সংবাদ এজেন্ট")} />
        {banner}
        <Card>
          <Field testID="agent-name" label={L("Name", "নাম")} value={form.name} onChange={(v) => setForm({ ...form, name: v })} maxLength={80} />
          <Text style={[st.label, { color: theme.textSecondary }]}>{L("Post to community", "কোন কমিউনিটিতে পোস্ট হবে")}</Text>
          <ChipRow>
            {(d?.communities || []).map((c) => (
              <Chip key={c.id} testID={`agent-comm-${c.id}`} label={L(c.nameEn, c.nameBn)} on={form.communityId === c.id} onPress={() => setForm({ ...form, communityId: c.id })} />
            ))}
          </ChipRow>
          <Text style={[st.label, { color: theme.textSecondary }]}>{L("Post as (sender)", "কার নামে পোস্ট হবে")}</Text>
          <ChipRow>
            {(d?.senders || [{ id: "farmers-news", nameBn: "কৃষি সংবাদ", nameEn: "Farming News" }]).map((x) => (
              <Chip key={x.id} testID={`agent-sender-${x.id}`} label={L(x.nameEn, x.nameBn)} on={form.authorId === x.id} onPress={() => setForm({ ...form, authorId: x.id })} />
            ))}
          </ChipRow>
          <View style={{ height: 12 }} />
          <Field testID="agent-topics" label={L("Topic words (comma separated)", "বিষয়ের শব্দ (কমা দিয়ে আলাদা)")} value={form.topics} onChange={(v) => setForm({ ...form, topics: v })} multiline
            hint={L("A story is picked when its title or summary has one of these words.", "শিরোনাম বা সারসংক্ষেপে এর কোনো একটি শব্দ থাকলে খবরটি নেওয়া হবে।")} />
          <Text style={[st.label, { color: theme.textSecondary }]}>{L("News sources (RSS feeds)", "খবরের উৎস (RSS ফিড)")}</Text>
          {form.feeds.map((f, idx) => (
            <View key={f.url} style={[st.row, { marginBottom: 8 }]}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: theme.text, fontWeight: "700" }}>{f.name}</Text>
                <Text style={{ color: theme.textSecondary, fontSize: 12 }} numberOfLines={1}>{f.url}</Text>
              </View>
              <Btn small kind="dangerSoft" icon="x" label={L("Remove", "সরান")} testID={`agent-feed-remove-${idx}`} onPress={() => setForm({ ...form, feeds: form.feeds.filter((_, j) => j !== idx) })} />
            </View>
          ))}
          {(d?.defaultFeeds || []).filter((f) => !form.feeds.some((x) => x.url === f.url)).length ? (
            <ChipRow>
              {(d?.defaultFeeds || []).filter((f) => !form.feeds.some((x) => x.url === f.url)).map((f) => (
                <Chip key={f.url} label={`+ ${f.name}`} on={false} onPress={() => setForm({ ...form, feeds: [...form.feeds, f] })} />
              ))}
            </ChipRow>
          ) : null}
          <View style={[st.row, { marginTop: 8 }]}>
            <View style={{ flex: 1 }}>
              <Field testID="agent-new-feed" label={L("Add another feed address", "অন্য ফিডের ঠিকানা যোগ করুন")} value={form.newFeed} onChange={(v) => setForm({ ...form, newFeed: v })} placeholder="https://.../rss.xml" />
            </View>
            <Btn small kind="soft" icon="plus" label={L("Add", "যোগ")} testID="agent-add-feed" disabled={!/^https?:\/\/\S+\.\S+/.test(form.newFeed.trim())}
              onPress={() => { const u = form.newFeed.trim(); let host = u; try { host = new URL(u).hostname.replace(/^www\./, ""); } catch {} setForm({ ...form, feeds: [...form.feeds, { name: host, url: u }], newFeed: "" }); }} />
          </View>
          <View style={[st.row, { gap: 10 }]}>
            <View style={{ flex: 1 }}><Field testID="agent-interval" label={L("Check every (hours)", "প্রতি (ঘণ্টা) পর পর")} value={form.intervalHours} onChange={(v) => setForm({ ...form, intervalHours: v.replace(/\D/g, "") })} keyboardType="number-pad" /></View>
            <View style={{ flex: 1 }}><Field testID="agent-max" label={L("Stories per check", "প্রতিবারে খবর")} value={form.maxPerRun} onChange={(v) => setForm({ ...form, maxPerRun: v.replace(/\D/g, "") })} keyboardType="number-pad" /></View>
          </View>
          <ToggleRow testID="agent-active" icon="power" label={L("Agent on", "এজেন্ট চালু")} value={form.active} onChange={(v) => setForm({ ...form, active: v })} />
          <ToggleRow testID="agent-auto" icon="send" label={L("Publish without review", "রিভিউ ছাড়াই প্রকাশ")} sub={L("Off: every draft waits for an admin. Recommended.", "বন্ধ: প্রতিটি খসড়া অ্যাডমিনের অপেক্ষায় থাকবে। এটাই ভালো।")} value={form.autoPublish} onChange={(v) => setForm({ ...form, autoPublish: v })} />
        </Card>
        <View style={[st.row, { gap: 10, marginTop: 6 }]}>
          <Btn kind="ghost" label={L("Cancel", "বাতিল")} onPress={() => setForm(null)} style={{ flex: 1 }} />
          <Btn testID="agent-save" icon="check" label={L("Save agent", "এজেন্ট সংরক্ষণ")} busy={busy === "save"} disabled={!form.name.trim() || !form.feeds.length || !form.topics.trim()} onPress={saveAgent} style={{ flex: 1 }} />
        </View>
      </Page>
    );
  }

  return (
    <Page testID="admin-news" onRefresh={reload} refreshing={false}>
      <SectionTitle title={L("AI news agents", "এআই সংবাদ এজেন্ট")} />
      <Text style={{ color: theme.textSecondary, fontSize: 13, marginBottom: 12 }}>
        {L("Agents read Bangla newspapers, pick farming and fish news, and write short Bangla posts with the photo and source link. You review them before they go to the feed.",
          "এজেন্টরা বাংলা পত্রিকা পড়ে কৃষি ও মাছের খবর বাছাই করে, ছবি ও সূত্রের লিংকসহ ছোট বাংলা পোস্ট লেখে। ফিডে যাওয়ার আগে আপনি দেখে নেন।")}
      </Text>
      <Segmented testID="news-tabs" value={tab} onChange={(v) => { setTab(v); setEdit(null); setMsg(null); setErr(null); }} options={[
        { value: "pending", label: L("To review", "রিভিউ"), count: counts.pending || 0 },
        { value: "published", label: L("Published", "প্রকাশিত") },
        { value: "rejected", label: L("Rejected", "বাদ") },
        { value: "agents", label: L("Agents", "এজেন্ট"), count: d?.agents.length || 0 },
      ]} />
      <View style={{ height: 12 }} />
      {banner}
      {tab === "agents" ? (
        info.loading ? <Loading /> : info.error ? <ErrorBox text={info.error} onRetry={info.load} /> : (
          <>
            {(d?.agents || []).map((a) => (
              <Card key={a.id} testID={`news-agent-${a.id}`}>
                <View style={st.row}>
                  <Text style={{ color: theme.text, fontWeight: "800", fontSize: 15, flex: 1 }}>{a.name}</Text>
                  <Pill label={a.active ? L("On", "চালু") : L("Off", "বন্ধ")} color={a.active ? "#16A34A" : "#6B7280"} />
                  {a.autoPublish ? <Pill label={L("Auto", "অটো")} color="#D97706" /> : null}
                </View>
                <Text style={{ color: theme.textSecondary, fontSize: 12.5, marginTop: 4 }}>
                  {commName(a.communityId)} · {L(`every ${a.intervalHours} h`, `${a.intervalHours} ঘণ্টা পর পর`)} · {a.feeds.map((f) => f.name).join(", ")}
                </Text>
                <Text style={{ color: theme.textSecondary, fontSize: 12.5, marginTop: 2 }} numberOfLines={2}>{a.topics.join(", ")}</Text>
                {a.lastRunAt ? <Text style={{ color: theme.textTertiary, fontSize: 12, marginTop: 4 }}>{L("Last run", "শেষ চলেছে")}: {fmtDate(a.lastRunAt)} · {a.lastResult}</Text> : null}
                <View style={[st.row, { gap: 8, marginTop: 10, flexWrap: "wrap" }]}>
                  <Btn small icon="play" testID={`news-run-${a.id}`} label={L("Run now", "এখনই চালান")} busy={busy === `run-${a.id}`} onPress={() => runNow(a)} />
                  <Btn small kind="soft" icon="edit-2" label={L("Edit", "সম্পাদনা")} onPress={() => setForm(newForm(a))} />
                  <Btn small kind="dangerSoft" icon="trash-2" label={L("Delete", "মুছুন")} busy={busy === `del-${a.id}`} onPress={() => removeAgent(a)} />
                </View>
              </Card>
            ))}
            {!d?.agents.length ? <Empty icon="rss" text={L("No agents yet. Add one to start collecting farming news.", "এখনো কোনো এজেন্ট নেই। কৃষি খবর সংগ্রহ শুরু করতে একটি যোগ করুন।")} /> : null}
            <Btn testID="news-add-agent" icon="plus" label={L("Add news agent", "সংবাদ এজেন্ট যোগ করুন")} onPress={() => setForm(newForm())} style={{ marginTop: 6 }} />
            <Text style={{ color: theme.textTertiary, fontSize: 12, marginTop: 10 }}>
              {L("Posts are written by the AI chosen in AI settings (AI help chat). Without an AI key, drafts use the paper's own summary and always wait for review.",
                "পোস্ট লেখে এআই সেটিংে বাছাই করা এআই (এআই সহায়ক চ্যাট)। এআই কী না থাকলে খসড়ায় পত্রিকার নিজের সারসংক্ষেপ থাকে, আর সেটি সবসময় রিভিউয়ের অপেক্ষায় থাকে।")}
            </Text>
          </>
        )
      ) : items.loading ? <Loading /> : items.error ? <ErrorBox text={items.error} onRetry={items.load} /> : !(items.data || []).length ? (
        <Empty icon="rss" text={tab === "pending" ? L("No news waiting for review", "রিভিউয়ের জন্য কোনো খবর নেই") : L("Nothing here yet", "এখানে এখনো কিছু নেই")} />
      ) : (
        (items.data || []).map((i) => (
          <Card key={i.id} testID={`news-item-${i.id}`}>
            <View style={[st.row, { alignItems: "flex-start" }]}>
              <Thumb uri={i.image || null} size={64} icon="image" />
              <View style={{ flex: 1 }}>
                <Text style={{ color: theme.text, fontWeight: "800" }} numberOfLines={2}>{i.title}</Text>
                <Text style={{ color: theme.textSecondary, fontSize: 12 }}>{i.source} · {i.agentName} · {fmtDate(i.reviewedAt || i.createdAt)}</Text>
              </View>
            </View>
            {i.note ? <Text style={{ color: "#B45309", fontSize: 12.5, marginTop: 8 }}>{L("AI didn't write this one; it's the paper's own summary. Check it before publishing.", "এটি এআই লেখেনি, পত্রিকার নিজের সারসংক্ষেপ। প্রকাশের আগে দেখে নিন।")}</Text> : null}
            {edit?.id === i.id ? (
              <View style={{ marginTop: 10 }}>
                <Field testID="news-edit-text" label={L("Post text", "পোস্টের লেখা")} value={edit.content} onChange={(v) => setEdit({ id: i.id, content: v })} multiline maxLength={4800} />
              </View>
            ) : (
              <Text style={{ color: theme.text, fontSize: 14, marginTop: 10, lineHeight: 21 }} selectable>{i.content || i.title}</Text>
            )}
            <View style={[st.row, { gap: 8, marginTop: 10, flexWrap: "wrap" }]}>
              {tab === "pending" ? (
                <>
                  <Btn small icon="send" testID={`news-publish-${i.id}`} label={L("Publish", "প্রকাশ")} busy={busy === `pub-${i.id}`} onPress={() => publish(i)} />
                  {edit?.id === i.id ? (
                    <Btn small kind="soft" icon="check" label={L("Save text", "লেখা সংরক্ষণ")} busy={busy === `save-${i.id}`} onPress={() => saveEdit(i)} />
                  ) : (
                    <Btn small kind="soft" icon="edit-2" testID={`news-edit-${i.id}`} label={L("Edit", "সম্পাদনা")} onPress={() => setEdit({ id: i.id, content: i.content })} />
                  )}
                  <Btn small kind="dangerSoft" icon="x" testID={`news-reject-${i.id}`} label={L("Reject", "বাদ দিন")} busy={busy === `rej-${i.id}`} onPress={() => reject(i)} />
                </>
              ) : null}
              <Btn small kind="ghost" icon="external-link" label={L("Open story", "খবরটি খুলুন")} onPress={() => Linking.openURL(i.url)} />
            </View>
          </Card>
        ))
      )}
    </Page>
  );
}
