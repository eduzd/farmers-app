// Admin: data cleanup (ডেটা পরিষ্কার). Remove only what the admin picks: old records of one type at a time
// (after seeing how many), or accounts ticked one by one. There is no "delete everything" here.
// See server/cleanupRoutes.ts for the server-side checks.
import React, { useState } from "react";
import { View, Pressable } from "react-native";
import { Feather } from "@/components/icons/Feather";
import { useTheme } from "@/hooks/useTheme";
import { apiGet, apiPost } from "@/lib/api";
import { Page, Card, SectionTitle, Chip, ChipRow, Btn, Field, Empty, Loading, ErrorBox, SearchBox, Text, Segmented, useL, useLoader, useDebounced, fmtDate, st } from "./ui";

type Cat = { key: string; en: string; bn: string; detailEn: string; detailBn: string; minDays: number; days: number; count: number };
type U = { id: string; name: string; username: string; email: string; banned: boolean; posts: number; createdAt: string | null };
const AGES = [7, 30, 90, 180, 365];

export function CleanupAdmin() {
  const { theme } = useTheme();
  const L = useL();
  const [tab, setTab] = useState<"records" | "accounts">("records");
  const [days, setDays] = useState(30);
  const cats = useLoader<{ categories: Cat[] }>(() => apiGet(`/api/admin/manage/cleanup?days=${days}`), [days]);
  const [pick, setPick] = useState<Cat | null>(null);
  const [typed, setTyped] = useState("");
  const [q, setQ] = useState("");
  const dq = useDebounced(q, 300);
  const [filter, setFilter] = useState<"all" | "inactive" | "banned">("inactive");
  const users = useLoader<U[]>(() => (tab === "accounts" ? apiGet(`/api/admin/manage/cleanup/users?q=${encodeURIComponent(dq)}&filter=${filter}`) : Promise.resolve([])), [tab, dq, filter]);
  const [sel, setSel] = useState<Record<string, U>>({});
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const n = Object.keys(sel).length;
  const word = `DELETE ${n}`;

  const runCat = async () => {
    if (!pick) return;
    setBusy(true); setErr(null); setMsg(null);
    try {
      const r: any = await apiPost("/api/admin/manage/cleanup/run", { category: pick.key, days: pick.days, expected: pick.count, confirm: "DELETE" });
      setMsg(L(`Deleted ${r.deleted} record(s): ${pick.en}.`, `${r.deleted}টি রেকর্ড মোছা হয়েছে: ${pick.bn}।`));
      setPick(null); setTyped("");
    } catch (e: any) {
      setErr(e?.message || L("Couldn't delete. Try again.", "মোছা যায়নি। আবার চেষ্টা করুন।"));
      setPick(null); setTyped("");
    } finally {
      setBusy(false);
      cats.load();
    }
  };

  const runUsers = async () => {
    setBusy(true); setErr(null); setMsg(null);
    try {
      const r: any = await apiPost("/api/admin/manage/cleanup/users/delete", { ids: Object.keys(sel), confirm: typed.trim() });
      setMsg(L(`Deleted ${r.deleted} account(s) and their posts, chats and listings.`, `${r.deleted}টি অ্যাকাউন্ট ও তাদের পোস্ট, চ্যাট, তালিকা মোছা হয়েছে।`) + (r.failed?.length ? " " + L(`Failed: ${r.failed.join(", ")}`, `মোছা যায়নি: ${r.failed.join(", ")}`) : ""));
      setSel({}); setTyped("");
      users.load();
    } catch (e: any) {
      setErr(e?.message || L("Couldn't delete. Try again.", "মোছা যায়নি। আবার চেষ্টা করুন।"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Page testID="admin-cleanup">
      <SectionTitle title={L("Data cleanup", "ডেটা পরিষ্কার")} />
      <Text style={{ color: theme.textSecondary, fontSize: 13, marginBottom: 12 }}>
        {L("Remove only what you choose. Deleted data can't be brought back. Every cleanup is saved in the activity log.",
          "শুধু যা বেছে নেবেন তা-ই মুছবে। মোছা ডেটা আর ফেরত আনা যায় না। প্রতিটি পরিষ্কার কার্যকলাপ লগে থাকে।")}
      </Text>
      <Segmented testID="cleanup-tabs" value={tab} onChange={(v) => { setTab(v); setErr(null); setMsg(null); setTyped(""); setPick(null); }} options={[
        { value: "records", label: L("Old records", "পুরোনো রেকর্ড") },
        { value: "accounts", label: L("Chosen accounts", "বাছাই অ্যাকাউন্ট"), count: n || undefined },
      ]} />
      <View style={{ height: 12 }} />
      {err ? <Text style={{ color: theme.error, marginBottom: 10 }} testID="cleanup-error">{err}</Text> : null}
      {msg ? <Text style={{ color: theme.success || theme.primary, marginBottom: 10, fontWeight: "700" }} testID="cleanup-msg">{msg}</Text> : null}

      {tab === "records" ? (
        <>
          <Text style={[st.label, { color: theme.textSecondary }]}>{L("Older than", "এর চেয়ে পুরোনো")}</Text>
          <ChipRow>
            {AGES.map((a) => <Chip key={a} testID={`cleanup-age-${a}`} label={L(`${a} days`, `${a} দিন`)} on={days === a} onPress={() => { setDays(a); setPick(null); setTyped(""); }} />)}
          </ChipRow>
          <View style={{ height: 12 }} />
          {cats.loading ? <Loading /> : cats.error ? <ErrorBox text={cats.error} onRetry={cats.load} /> : (
            (cats.data?.categories || []).map((c) => {
              const open = pick?.key === c.key;
              return (
                <Card key={c.key} testID={`cleanup-cat-${c.key}`}>
                  <View style={st.row}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: theme.text, fontWeight: "800" }}>{L(c.en, c.bn)}</Text>
                      <Text style={{ color: theme.textSecondary, fontSize: 12.5 }}>{L(c.detailEn, c.detailBn)}</Text>
                      <Text style={{ color: theme.textTertiary, fontSize: 12, marginTop: 2 }}>
                        {c.days !== days ? L(`At least ${c.minDays} days old for this type.`, `এই ধরনের জন্য কমপক্ষে ${c.minDays} দিন পুরোনো।`) : L(`Older than ${c.days} days`, `${c.days} দিনের বেশি পুরোনো`)}
                      </Text>
                    </View>
                    <Text style={{ color: c.count ? theme.text : theme.textTertiary, fontWeight: "800", fontSize: 18 }} testID={`cleanup-count-${c.key}`}>{c.count}</Text>
                  </View>
                  {open ? (
                    <View style={{ marginTop: 10 }}>
                      <Text style={{ color: theme.error, fontWeight: "700", marginBottom: 8 }}>
                        {L(`${c.count} record(s) will be deleted for good. Type DELETE to confirm.`, `${c.count}টি রেকর্ড স্থায়ীভাবে মুছে যাবে। নিশ্চিত করতে DELETE লিখুন।`)}
                      </Text>
                      <Field testID="cleanup-confirm" label="DELETE" value={typed} onChange={setTyped} placeholder="DELETE" />
                      <View style={[st.row, { gap: 8 }]}>
                        <Btn kind="ghost" small label={L("Cancel", "বাতিল")} onPress={() => { setPick(null); setTyped(""); }} />
                        <Btn kind="danger" small icon="trash-2" testID="cleanup-run" label={L("Delete these", "এগুলো মুছুন")} disabled={typed.trim() !== "DELETE"} busy={busy} onPress={runCat} />
                      </View>
                    </View>
                  ) : c.count ? (
                    <Btn small kind="dangerSoft" icon="trash-2" testID={`cleanup-pick-${c.key}`} label={L("Clean", "পরিষ্কার")} onPress={() => { setPick(c); setTyped(""); setMsg(null); setErr(null); }} style={{ marginTop: 10, alignSelf: "flex-start" }} />
                  ) : null}
                </Card>
              );
            })
          )}
        </>
      ) : (
        <>
          <SearchBox testID="cleanup-user-search" value={q} onChange={setQ} placeholder={L("Search name, username or email", "নাম, ইউজারনেম বা ইমেইল খুঁজুন")} />
          <ChipRow>
            <Chip testID="cleanup-filter-inactive" label={L("No posts or comments, 14+ days", "পোস্ট/মন্তব্য নেই, ১৪+ দিন")} on={filter === "inactive"} onPress={() => setFilter("inactive")} />
            <Chip testID="cleanup-filter-banned" label={L("Banned", "ব্যান করা")} on={filter === "banned"} onPress={() => setFilter("banned")} />
            <Chip testID="cleanup-filter-all" label={L("All", "সব")} on={filter === "all"} onPress={() => setFilter("all")} />
          </ChipRow>
          <Text style={{ color: theme.textTertiary, fontSize: 12, marginVertical: 8 }}>{L("Admin and official accounts are never listed here.", "অ্যাডমিন ও অফিসিয়াল অ্যাকাউন্ট এখানে কখনো দেখায় না।")}</Text>
          {users.loading ? <Loading /> : users.error ? <ErrorBox text={users.error} onRetry={users.load} /> : !(users.data || []).length ? (
            <Empty icon="users" text={L("No matching accounts", "মিলে এমন অ্যাকাউন্ট নেই")} />
          ) : (
            (users.data || []).map((u) => {
              const on = !!sel[u.id];
              return (
                <Pressable key={u.id} testID={`cleanup-user-${u.username}`} accessibilityRole="checkbox" accessibilityState={{ checked: on }}
                  onPress={() => setSel((s) => { const x = { ...s }; if (x[u.id]) delete x[u.id]; else if (Object.keys(x).length < 50) x[u.id] = u; return x; })}>
                  <Card style={{ paddingVertical: 10, borderColor: on ? theme.error : undefined }}>
                    <View style={st.row}>
                      <Feather name={on ? "check-square" : "square"} size={20} color={on ? theme.error : theme.textTertiary} />
                      <View style={{ flex: 1 }}>
                        <Text style={{ color: theme.text, fontWeight: "700" }} numberOfLines={1}>{u.name || u.username}{u.banned ? ` · ${L("banned", "ব্যান")}` : ""}</Text>
                        <Text style={{ color: theme.textSecondary, fontSize: 12 }} numberOfLines={1}>@{u.username}{u.email ? ` · ${u.email}` : ""} · {L(`${u.posts} posts`, `${u.posts}টি পোস্ট`)} · {fmtDate(u.createdAt, false)}</Text>
                      </View>
                    </View>
                  </Card>
                </Pressable>
              );
            })
          )}
          {n ? (
            <Card testID="cleanup-users-confirm" style={{ borderColor: theme.error }}>
              <Text style={{ color: theme.error, fontWeight: "800", marginBottom: 4 }}>
                {L(`Delete ${n} account(s) for good`, `${n}টি অ্যাকাউন্ট স্থায়ীভাবে মুছুন`)}
              </Text>
              <Text style={{ color: theme.textSecondary, fontSize: 12.5, marginBottom: 8 }}>
                {Object.values(sel).map((u) => "@" + u.username).join(", ")}
              </Text>
              <Text style={{ color: theme.textSecondary, fontSize: 12.5, marginBottom: 8 }}>
                {L(`Their posts, comments, chats, listings and shops go too. Type ${word} to confirm.`, `তাদের পোস্ট, মন্তব্য, চ্যাট, তালিকা ও দোকানও মুছে যাবে। নিশ্চিত করতে ${word} লিখুন।`)}
              </Text>
              <Field testID="cleanup-users-word" label={word} value={typed} onChange={setTyped} placeholder={word} />
              <View style={[st.row, { gap: 8 }]}>
                <Btn kind="ghost" small label={L("Clear choice", "বাছাই মুছুন")} onPress={() => { setSel({}); setTyped(""); }} />
                <Btn kind="danger" small icon="trash-2" testID="cleanup-users-run" label={L("Delete accounts", "অ্যাকাউন্ট মুছুন")} disabled={typed.trim() !== word} busy={busy} onPress={runUsers} />
              </View>
            </Card>
          ) : null}
        </>
      )}
    </Page>
  );
}
