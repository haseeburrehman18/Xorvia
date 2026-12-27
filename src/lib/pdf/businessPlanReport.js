import { Circle, Document, Svg, Text, View } from "@react-pdf/renderer";
import {
  Bar,
  ContentPage,
  COLORS,
  Cover,
  Pill,
  SectionTitle,
  SERIES,
  Stat,
  styles,
} from "./kit";

function Point({ index, title, description, color }) {
  return (
    <View style={[styles.card, { flexDirection: "row" }]} wrap={false}>
      <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: color, alignItems: "center", justifyContent: "center", marginRight: 10 }}>
        <Text style={{ fontSize: 9, fontFamily: "Helvetica-Bold", color: "#ffffff" }}>{index + 1}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.h3}>{title}</Text>
        <Text style={styles.p}>{description}</Text>
      </View>
    </View>
  );
}

/** Business plan report. `money` formats a USD amount in the user's chosen currency. */
export function BusinessPlanDocument({ plan, startupName, logoUrl, money }) {
  const problems = plan.problems || [];
  const solutions = plan.solutions || [];
  const revenue = plan.revenueModel || [];
  const costs = plan.costStructure || [];
  const totalCost = costs.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  const maxCost = Math.max(...costs.map((item) => Number(item.amount) || 0), 1);

  return (
    <Document title={`${startupName} business plan`} author="Xorvia" subject="Business plan">
      <Cover eyebrow="Business plan" title={"Business plan"} startupName={startupName} subtitle="Problem, solution, market opportunity, revenue model and cost structure." logoUrl={logoUrl} />

      <ContentPage title="Executive summary" kicker="Overview" startupName={startupName}>
        <View style={[styles.softCard, { borderLeftWidth: 4, borderLeftColor: COLORS.primary }]}>
          <Text style={[styles.p, { fontSize: 11, lineHeight: 1.65 }]}>{plan.executiveSummary}</Text>
        </View>

        <SectionTitle color={COLORS.red}>The problem</SectionTitle>
        <View style={{ flexDirection: "row", flexWrap: "wrap", marginHorizontal: -4 }}>
          {problems.map((item, index) => (
            <View key={item.title} style={{ width: "50%", padding: 4 }} wrap={false}>
              <Point index={index} title={item.title} description={item.description} color="#f55f29" />
            </View>
          ))}
        </View>

        <SectionTitle color={COLORS.green}>Our solution</SectionTitle>
        <View style={{ flexDirection: "row", flexWrap: "wrap", marginHorizontal: -4 }}>
          {solutions.map((item, index) => (
            <View key={item.title} style={{ width: "50%", padding: 4 }} wrap={false}>
              <Point index={index} title={item.title} description={item.description} color={COLORS.green} />
            </View>
          ))}
        </View>
      </ContentPage>

      <ContentPage title="Market opportunity" kicker="Size of the prize" startupName={startupName}>
        <View style={[styles.row, { alignItems: "center" }]} wrap={false}>
          <Svg width={190} height={190}>
            <Circle cx={95} cy={95} r={92} fill="#4a6cf7" fillOpacity={0.14} stroke="#4a6cf7" strokeWidth={1.5} />
            <Circle cx={95} cy={142} r={44} fill="#9d6cff" fillOpacity={0.5} stroke="#9d6cff" strokeWidth={1.5} />
          </Svg>
          <View style={{ flex: 1, marginLeft: 22 }}>
            <Stat label="Total addressable market" value={plan.tam || "-"} note={plan.tamDescription} color={COLORS.primary} style={{ flex: "none", marginBottom: 10 }} />
            <Stat label="Serviceable market" value={plan.sam || "-"} note={plan.samDescription} color={COLORS.violet} style={{ flex: "none" }} />
          </View>
        </View>

        <SectionTitle color={COLORS.teal}>Revenue model</SectionTitle>
        {revenue.length > 0 && (
          <View style={styles.card} wrap={false}>
            <View style={{ flexDirection: "row", height: 16, borderRadius: 8, overflow: "hidden", backgroundColor: COLORS.line }}>
              {revenue.map((item, index) => (
                <View key={item.name} style={{ width: `${Number(item.percent) || 0}%`, backgroundColor: SERIES[index % SERIES.length] }} />
              ))}
            </View>
            <View style={{ marginTop: 12 }}>
              {revenue.map((item, index) => (
                <View key={item.name} style={{ flexDirection: "row", marginBottom: 8 }}>
                  <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: SERIES[index % SERIES.length], marginTop: 2, marginRight: 8 }} />
                  <View style={{ flex: 1 }}>
                    <View style={[styles.row, { justifyContent: "space-between" }]}>
                      <Text style={styles.h3}>{item.name}</Text>
                      <Text style={{ fontSize: 10, fontFamily: "Helvetica-Bold", color: COLORS.ink }}>{item.percent}%</Text>
                    </View>
                    <Text style={styles.p}>{item.note}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        {costs.length > 0 && (
          <>
            <SectionTitle color={COLORS.amber}>Cost structure</SectionTitle>
            <View style={styles.card} wrap={false}>
              {costs.map((item, index) => (
                <View key={item.category} style={{ marginBottom: 9 }}>
                  <View style={[styles.row, { justifyContent: "space-between", marginBottom: 3 }]}>
                    <Text style={{ fontSize: 10, color: COLORS.ink }}>{item.category}</Text>
                    <Text style={{ fontSize: 10, fontFamily: "Helvetica-Bold", color: COLORS.ink }}>{money(item.amount)}</Text>
                  </View>
                  <Bar pct={((Number(item.amount) || 0) / maxCost) * 100} color={SERIES[index % SERIES.length]} />
                </View>
              ))}
              <View style={[styles.row, { justifyContent: "space-between", borderTopWidth: 1, borderTopColor: COLORS.line, paddingTop: 8, marginTop: 2 }]}>
                <Text style={{ fontFamily: "Helvetica-Bold", color: COLORS.ink }}>Total setup cost</Text>
                <Pill color={COLORS.primary}>{money(totalCost)}</Pill>
              </View>
            </View>
          </>
        )}
      </ContentPage>
    </Document>
  );
}
