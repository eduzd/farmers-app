// Admin: user reports about posts (পোস্টের রিপোর্ট). Open reports first; the admin can
// remove the reported post, mark the report handled, or dismiss it. Server checks the
// super-admin role on every call (server/adminRoutes.ts /api/admin/reports).
import React, { useState } from "react";
import { View } from "react-native";
import { useTheme } from "@/hooks/useTheme";
import { apiDelete, apiGet, apiPost } from "@/lib/api";
import { Page, Card, SectionTitle, Pill, Btn, Empty, Loading, ErrorBox, Text, Segmented, useL, useLoader, fmtDate, st, confirmAsk } from "./ui";

type Report = {
  id: string; post_id: string; reason: string; details?: string; status: string;
  created_at: string; post_excerpt?: string; reporter_name?: string; author_name?: string;
  report_count?: number;
};

export function ReportsAdmin() {
  const { theme } = useTheme();
  const L = useL();
  const [tab, setTab] = useState<"open" | "all">("open");
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const list = useLoader<Report[]>(() => apiGet("/api/admin/reports"), []);
  const rows = (list.data || []).filter((r) => tab === "all" || r.status === "open");
  const openCount = (list.data || []).filter((r) => r.status === "open").length;

  const act = async (r: Report, kind: "resolved" | "dismissed" | "delete-post") => {
    if (kind === "delete-post") {
      if (!(await confirmAsk(
        L("Remove this post?", "এই পোস্ট সরাবেন?"),
        L("The post disappears for everyone. This can't be undone.", "পোস্টটি সবার কাছ থেকে মুছে যাবে। এটি ফেরানো যাবে না।"),
        L("Remove post", "পোস্ট সরান"), L("Cancel", "বাতিল"),
      ))) return;
    }
    setBusy(r.id + kind); setErr(null);
    try {
      if (kind === "delete-post") {
        await apiDelete(`/api/admin/posts/${encodeURIComponent(r.post_id)}`);
        await apiPost(`/api/admin/reports/${encodeURIComponent(r.id)}/resolve`, { status: "resolved" });
      } else {
        await apiPost(`/api/admin/reports/${encodeURIComponent(r.id)}/resolve`, { status: kind });
      }
      list.load();
    } catch (e: any) {
      setErr(e?.message || L("Something went wrong", "কিছু ভুল হয়েছে"));
    } finally {
      setBusy(null);
    }
  };

  return (
    <Page testID="admin-reports" onRefresh={list.load}>
      <SectionTitle title={L(`Post reports · ${openCount} open`, `পোস্টের রিপোর্ট · ${openCount}টি খোলা`)} />
      <Segmented
        value={tab}
        onChange={(v: string) => setTab(v as "open" | "all")}
        options={[
          { value: "open", label: L("Open", "খোলা") },
          { value: "all", label: L("All", "সব") },
        ]}
      />
      {err ? <ErrorBox text={err} /> : null}
      {list.loading && !list.data ? <Loading /> : list.error ? (
        <ErrorBox text={list.error} onRetry={list.load} />
      ) : rows.length === 0 ? (
        <Empty icon="flag" text={tab === "open" ? L("No open reports. All clear.", "খোলা রিপোর্ট নেই। সব ঠিক আছে।") : L("No reports yet.", "এখনো কোনো রিপোর্ট নেই।")} />
      ) : rows.map((r) => (
        <Card key={r.id} testID={`report-${r.id}`}>
          <View style={[st.row, { gap: 8, flexWrap: "wrap" }]}>
            <Pill icon="flag" label={r.reason || L("Report", "রিপোর্ট")} color="#E5485D" />
            {Number(r.report_count) > 1 ? <Pill label={L(`${r.report_count} reports on this post`, `এই পোস্টে ${r.report_count}টি রিপোর্ট`)} color="#B25E09" /> : null}
            <Pill
              label={r.status === "open" ? L("Open", "খোলা") : r.status === "dismissed" ? L("Dismissed", "খারিজ") : L("Handled", "সমাধান হয়েছে")}
              color={r.status === "open" ? "#E5485D" : "#12B886"}
            />
          </View>
          {r.post_excerpt ? (
            <Text style={{ color: theme.text, marginTop: 10, lineHeight: 20 }} numberOfLines={4}>“{r.post_excerpt}”</Text>
          ) : null}
          {r.details ? <Text style={{ color: theme.textSecondary, marginTop: 6, lineHeight: 19 }}>{r.details}</Text> : null}
          <Text style={{ color: theme.textSecondary, fontSize: 12.5, marginTop: 8 }}>
            {[
              r.author_name ? L(`Post by ${r.author_name}`, `পোস্ট: ${r.author_name}`) : null,
              r.reporter_name ? L(`Reported by ${r.reporter_name}`, `রিপোর্ট: ${r.reporter_name}`) : null,
              fmtDate(r.created_at),
            ].filter(Boolean).join(" · ")}
          </Text>
          {r.status === "open" ? (
            <View style={[st.row, { gap: 8, marginTop: 12, flexWrap: "wrap" }]}>
              <Btn small kind="danger" icon="trash-2" label={L("Remove post", "পোস্ট সরান")} busy={busy === r.id + "delete-post"} onPress={() => act(r, "delete-post")} testID={`report-remove-${r.id}`} />
              <Btn small icon="check" label={L("Mark handled", "সমাধান হয়েছে")} busy={busy === r.id + "resolved"} onPress={() => act(r, "resolved")} testID={`report-resolve-${r.id}`} />
              <Btn small kind="ghost" icon="x" label={L("Dismiss", "খারিজ")} busy={busy === r.id + "dismissed"} onPress={() => act(r, "dismissed")} testID={`report-dismiss-${r.id}`} />
            </View>
          ) : null}
        </Card>
      ))}
    </Page>
  );
}
