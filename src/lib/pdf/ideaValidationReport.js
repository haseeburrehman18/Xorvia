import { Document, Text, View } from "@react-pdf/renderer";
import {
  Bar,
  ContentPage,
  COLORS,
  Cover,
  Pill,
  ScoreArc,
  SectionTitle,
  SERIES,
  Stat,
  styles,
} from "./kit";

const THREAT_COLOR = { High: COLORS.red, Medium: COLORS.amber, Low: COLORS.green };

function verdictTone(score) {
  if (score >= 75) return { color: COLORS.green, text: "Strong potential" };
  if (score >= 55) return { color: COLORS.primary, text: "Promising, with work to do" };
  if (score >= 40) return { color: COLORS.amber, text: "Needs sharper positioning" };
  return { color: COLORS.red, text: "High risk as described" };
}

/**
 * Idea validation report. `report` is the validation entity returned by the
 * API (score, grade, market stats, personas, competitors).
 */
export function IdeaValidationDocument({ report, startupName, logoUrl }) {
  const personas = report.personas || [];
  const competitors = report.competitors || [];
  const score = Number(report.score) || 0;
  const tone = verdictTone(score);
  const claimed = competitors.reduce((sum, item) => sum + (Number(item.marketShare) || 0), 0);
  const open = Math.max(0, 100 - claimed);
  const highThreat = competitors.filter((item) => item.threatLevel === "High").length;

  const takeaways = [
    `${startupName} scores ${score}/100 (grade ${report.grade}), which reads as "${report.verdictLabel}".`,
    report.growthRate != null ? `The market is growing about ${report.growthRate}% a year, which ${Number(report.growthRate) >= 10 ? "supports" : "limits"} room for a new entrant.` : null,
    competitors.length
      ? `${competitors.length} competitor${competitors.length > 1 ? "s" : ""} hold roughly ${Math.round(claimed)}% of the market${highThreat ? `, and ${highThreat} ${highThreat > 1 ? "are" : "is"} rated a high threat` : ""}. About ${Math.round(open)}% remains open.`
      : null,
    personas.length ? `${personas.length} target customer profile${personas.length > 1 ? "s were" : " was"} identified. Start with the one whose pain point is most urgent.` : null,
  ].filter(Boolean);

  return (
    <Document title={`${startupName} idea validation`} author="Xorvia" subject="Idea validation report">
      <Cover eyebrow="Idea validation report" title={"Is this idea\nworth building?"} startupName={startupName} subtitle="Market demand, target customers and competitive landscape." logoUrl={logoUrl}>
        <View style={{ position: "absolute", right: 56, bottom: 120 }}>
          <ScoreArc value={score} size={150} stroke={12} label={String(score)} sublabel={`Grade ${report.grade ?? "-"}`} color="#c4b5fd" />
        </View>
      </Cover>

      <ContentPage title="Validation verdict" kicker="Summary" startupName={startupName}>
        <View style={[styles.row, { alignItems: "center", borderRadius: 14, padding: 18, backgroundColor: COLORS.soft }]} wrap={false}>
          <ScoreArc value={score} size={104} stroke={10} label={String(score)} sublabel="out of 100" color={tone.color} track="#e6e3f4" textColor={COLORS.ink} />
          <View style={{ marginLeft: 20, flex: 1 }}>
            <Text style={styles.eyebrow}>Verdict</Text>
            <Text style={{ fontSize: 17, fontFamily: "Helvetica-Bold", color: COLORS.ink, marginTop: 3 }}>{report.verdictLabel}</Text>
            <Text style={[styles.p, { marginTop: 4 }]}>{tone.text}. Grade {report.grade}.</Text>
            <View style={{ marginTop: 10 }}>
              <View style={{ height: 8, borderRadius: 4, backgroundColor: COLORS.line }}>
                <View style={{ width: `${Math.max(3, Math.min(100, score))}%`, height: 8, borderRadius: 4, backgroundColor: tone.color }} />
              </View>
              <View style={[styles.row, { justifyContent: "space-between", marginTop: 3 }]}>
                <Text style={styles.small}>0</Text>
                <Text style={styles.small}>100</Text>
              </View>
            </View>
          </View>
        </View>

        <SectionTitle>Market demand</SectionTitle>
        <View style={styles.row} wrap={false}>
          <Stat label="Total market size" value={report.marketSize || "-"} color={COLORS.green} />
          <Stat label="Annual growth" value={report.growthRate == null ? "-" : `${report.growthRate}%`} color={COLORS.primary} style={{ marginHorizontal: 10 }} />
          <Stat label="Target customers" value={report.targetCustomers || "-"} color={COLORS.violet} />
        </View>

        <SectionTitle>Key takeaways</SectionTitle>
        {takeaways.map((text) => (
          <View key={text} style={{ flexDirection: "row", marginBottom: 7 }} wrap={false}>
            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.primary, marginTop: 4, marginRight: 9 }} />
            <Text style={[styles.p, { flex: 1 }]}>{text}</Text>
          </View>
        ))}

        {competitors.length > 0 && (
          <>
            <SectionTitle>Market share</SectionTitle>
            <View style={styles.card} wrap={false}>
              <View style={{ flexDirection: "row", height: 16, borderRadius: 8, overflow: "hidden", backgroundColor: COLORS.line }}>
                {competitors.map((item, index) => (
                  <View key={item.name} style={{ width: `${Number(item.marketShare) || 0}%`, backgroundColor: SERIES[index % SERIES.length] }} />
                ))}
              </View>
              <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 10 }}>
                {competitors.map((item, index) => (
                  <View key={item.name} style={{ flexDirection: "row", alignItems: "center", marginRight: 14, marginBottom: 4 }}>
                    <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: SERIES[index % SERIES.length], marginRight: 5 }} />
                    <Text style={{ fontSize: 9 }}>{item.name} {item.marketShare}%</Text>
                  </View>
                ))}
                <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 4 }}>
                  <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.line, marginRight: 5 }} />
                  <Text style={{ fontSize: 9 }}>Open {Math.round(open)}%</Text>
                </View>
              </View>
            </View>
          </>
        )}
      </ContentPage>

      {personas.length > 0 && (
        <ContentPage title="Target customers" kicker="Who you are building for" startupName={startupName}>
          <View style={{ flexDirection: "row", flexWrap: "wrap", marginHorizontal: -6 }}>
            {personas.map((persona, index) => (
              <View key={persona.name} style={{ width: "50%", padding: 6 }} wrap={false}>
                <View style={[styles.card, { borderTopWidth: 3, borderTopColor: SERIES[index % SERIES.length] }]}>
                  <Text style={styles.h3}>{persona.name}</Text>
                  <View style={[styles.row, { marginBottom: 8 }]}>
                    <Pill color={COLORS.primary}>Age {persona.ageRange}</Pill>
                    <Pill color={COLORS.teal}>{persona.incomeRange}</Pill>
                  </View>
                  <Text style={[styles.small, { fontFamily: "Helvetica-Bold", marginBottom: 3 }]}>KEY TRAITS</Text>
                  <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                    {(persona.traits || []).map((trait) => (
                      <Pill key={trait} color={COLORS.violet}>{trait}</Pill>
                    ))}
                  </View>
                  <Text style={[styles.small, { fontFamily: "Helvetica-Bold", marginTop: 6, marginBottom: 3 }]}>PAIN POINT</Text>
                  <Text style={styles.p}>{persona.painPoint}</Text>
                </View>
              </View>
            ))}
          </View>
        </ContentPage>
      )}

      {competitors.length > 0 && (
        <ContentPage title="Competitive landscape" kicker="Who you are up against" startupName={startupName}>
          {competitors.map((item, index) => (
            <View key={item.name} style={[styles.card, { marginBottom: 10 }]} wrap={false}>
              <View style={[styles.row, { justifyContent: "space-between", alignItems: "center" }]}>
                <Text style={styles.h3}>{item.name}</Text>
                <Pill color={THREAT_COLOR[item.threatLevel] || COLORS.amber}>{item.threatLevel} threat</Pill>
              </View>
              <View style={[styles.row, { alignItems: "center", marginTop: 2, marginBottom: 8 }]}>
                <Text style={[styles.small, { width: 70 }]}>Market share</Text>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <Bar pct={Number(item.marketShare) || 0} color={SERIES[index % SERIES.length]} />
                </View>
                <Text style={{ fontSize: 9, fontFamily: "Helvetica-Bold", color: COLORS.ink }}>{item.marketShare}%</Text>
              </View>
              <View style={styles.row}>
                <View style={{ flex: 1, marginRight: 10 }}>
                  <Text style={[styles.small, { fontFamily: "Helvetica-Bold", color: COLORS.green, marginBottom: 2 }]}>STRENGTHS</Text>
                  <Text style={styles.p}>{item.strengths}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.small, { fontFamily: "Helvetica-Bold", color: COLORS.red, marginBottom: 2 }]}>WEAKNESSES</Text>
                  <Text style={styles.p}>{item.weaknesses}</Text>
                </View>
              </View>
            </View>
          ))}
        </ContentPage>
      )}
    </Document>
  );
}
