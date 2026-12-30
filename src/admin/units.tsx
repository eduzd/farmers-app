// Admin: selling units. Built-in units (kg, bag, dozen...) plus the admin's own
// extra units, which then appear in the product form. See server/platformRoutes.ts.
import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { useTheme } from "@/hooks/useTheme";
import { apiGet, apiPut } from "@/lib/api";
import { Page, Card, SectionTitle, Chip, ChipRow, Btn, Field, Empty, Loading, ErrorBox, Text, ToggleRow, useL, useLoader, st } from "./ui";

type CustomUnit = { id: string; labelEn: string; labelBn: string; sellAs: string; part: boolean };
const SELL_AS: [string, string, string][] = [
  ["weight", "By weight", "ওজনে"],
  ["pack", "In packs", "প্যাকেটে"],
  ["piece", "By piece", "পিস হিসেবে"],
  ["dozen", "Dozen / hali / pair", "ডজন / হালি / জোড়া"],
  ["volume", "By litre", "লিটারে"],
];

export function UnitsAdmin() {
  const { theme } = useTheme();
  const L = useL();
  const info = useLoader<{ builtIn: Record<string, string[]>; custom: CustomUnit[] }>(
    () => apiGet("/api/admin/manage/units"),
    [],
  );
  const [units, setUnits] = useState<CustomUnit[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (info.data && units === null) setUnits(info.data.custom || []);
  }, [info.data, units]);

  const save = async () => {
    if (!units) return;
    setBusy(true);
    setErr(null);
    setMsg(null);
    try {
      const r: any = await apiPut("/api/admin/manage/units", { custom: units });
      setUnits(r.custom || []);
      setMsg(L("Units saved. They now appear in the product form.", "একক সংরক্ষিত হয়েছে। এখন পণ্যের ফর্মে দেখা যাবে।"));
    } catch (e: any) {
      setErr(e?.message || L("Something went wrong", "কিছু একটা সমস্যা হয়েছে"));
    } finally {
      setBusy(false);
    }
  };

  if (info.loading || units === null) return <Page><Loading /></Page>;
  if (info.error) return <Page><ErrorBox text={info.error} onRetry={info.load} /></Page>;

  const patch = (i: number, p: Partial<CustomUnit>) =>
    setUnits(units.map((u, j) => (j === i ? { ...u, ...p } : u)));

  return (
    <Page testID="admin-units">
      <SectionTitle title={L("Selling units", "বিক্রির একক")} />
      <Text style={{ color: theme.textSecondary, fontSize: 13, marginBottom: 12 }}>
        {L(
          "Built-in units are always available. Add your own units here (for example a local measure) and they appear in the product form for that kind of selling.",
          "বিল্ট-ইন একক সবসময় থাকে। এখানে নিজের একক যোগ করুন (যেমন স্থানীয় মাপ), সেগুলো পণ্যের ফর্মে সেই ধরনের বিক্রিতে দেখা যাবে।",
        )}
      </Text>
      {err ? <Text style={{ color: theme.error, marginBottom: 10 }}>{err}</Text> : null}
      {msg ? <Text style={{ color: theme.success || theme.primary, fontWeight: "700", marginBottom: 10 }}>{msg}</Text> : null}

      <Card>
        <Text style={{ color: theme.text, fontWeight: "800", marginBottom: 8 }}>{L("Built-in units", "বিল্ট-ইন একক")}</Text>
        {SELL_AS.map(([k, en, bn]) => (
          <Text key={k} style={{ color: theme.textSecondary, fontSize: 12.5, marginBottom: 4 }}>
            {L(en, bn)}: {(info.data?.builtIn?.[k] || []).join(", ")}
          </Text>
        ))}
      </Card>

      <SectionTitle title={L("Your units", "আপনার একক")} />
      {!units.length ? (
        <Empty icon="package" text={L("No extra units yet", "এখনও বাড়তি একক নেই")} />
      ) : null}
      {units.map((u, i) => (
        <Card key={i} testID={`unit-${i}`}>
          <View style={[st.row, { gap: 10 }]}>
            <View style={{ flex: 1 }}>
              <Field
                testID={`unit-id-${i}`}
                label={L("Unit id (English letters)", "এককের আইডি (ইংরেজি অক্ষর)")}
                value={u.id}
                onChange={(v) => patch(i, { id: v.toLowerCase().replace(/[^a-z0-9_-]/g, "") })}
                maxLength={24}
                placeholder="e.g. basket"
              />
            </View>
            <Btn small kind="dangerSoft" icon="x" label={L("Remove", "সরান")} onPress={() => setUnits(units.filter((_, j) => j !== i))} />
          </View>
          <View style={[st.row, { gap: 10 }]}>
            <View style={{ flex: 1 }}>
              <Field label={L("Name (English)", "নাম (ইংরেজি)")} value={u.labelEn} onChange={(v) => patch(i, { labelEn: v })} maxLength={40} placeholder="basket" />
            </View>
            <View style={{ flex: 1 }}>
              <Field label={L("Name (Bangla)", "নাম (বাংলা)")} value={u.labelBn} onChange={(v) => patch(i, { labelBn: v })} maxLength={40} placeholder="ঝুড়ি" />
            </View>
          </View>
          <Text style={[st.label, { color: theme.textSecondary }]}>{L("How is it sold?", "কীভাবে বিক্রি হবে?")}</Text>
          <ChipRow>
            {SELL_AS.map(([k, en, bn]) => (
              <Chip key={k} label={L(en, bn)} on={u.sellAs === k} onPress={() => patch(i, { sellAs: k })} />
            ))}
          </ChipRow>
          <ToggleRow
            icon="sliders"
            label={L("Part amounts allowed (like 2.5)", "ভগ্নাংশ পরিমাণ চলবে (যেমন ২.৫)")}
            value={u.part}
            onChange={(v) => patch(i, { part: v })}
          />
        </Card>
      ))}
      <Btn
        kind="soft"
        icon="plus"
        label={L("Add a unit", "একক যোগ করুন")}
        testID="unit-add"
        onPress={() => setUnits([...units, { id: "", labelEn: "", labelBn: "", sellAs: "pack", part: false }])}
      />
      <View style={{ height: 12 }} />
      <Btn
        icon="check"
        label={L("Save units", "একক সংরক্ষণ")}
        testID="unit-save"
        busy={busy}
        disabled={units.some((u) => !u.id || !u.labelEn.trim())}
        onPress={save}
      />
    </Page>
  );
}
