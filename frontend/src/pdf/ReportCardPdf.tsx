// @ts-nocheck
import { Document, Page, StyleSheet, Text, View, pdf } from "@react-pdf/renderer";

const colors = {
    ink: "#0f172a",
    mute: "#64748b",
    line: "#e2e8f0",
    soft: "#f8fafc",
    blue: "#1d4ed8"
  },
  styles = StyleSheet.create({
    page: {
      padding: 28,
      fontSize: 9,
      color: colors.ink,
      fontFamily: "Helvetica"
    },
    box: {
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: 4
    },
    head: {
      flexDirection: "row",
      justifyContent: "space-between",
      padding: 12,
      backgroundColor: colors.soft,
      borderBottomWidth: 1,
      borderBottomColor: colors.line
    },
    school: {
      fontSize: 16,
      fontFamily: "Helvetica-Bold"
    },
    mute: {
      color: colors.mute
    },
    pill: {
      marginTop: 6,
      alignSelf: "flex-start",
      fontSize: 8,
      color: colors.blue,
      backgroundColor: "#eff6ff",
      paddingVertical: 2,
      paddingHorizontal: 8,
      borderRadius: 8
    },
    right: {
      alignItems: "flex-end"
    },
    name: {
      fontSize: 13,
      fontFamily: "Helvetica-Bold",
      marginBottom: 3
    },
    kv: {
      flexDirection: "row",
      marginTop: 1
    },
    stats: {
      flexDirection: "row",
      borderBottomWidth: 1,
      borderBottomColor: colors.line
    },
    stat: {
      flex: 1,
      paddingVertical: 10,
      alignItems: "center",
      borderRightWidth: 1,
      borderRightColor: colors.line
    },
    statL: {
      fontSize: 7,
      color: colors.mute,
      textTransform: "uppercase",
      marginBottom: 3
    },
    statV: {
      fontSize: 18,
      fontFamily: "Helvetica-Bold"
    },
    h: {
      fontSize: 11,
      fontFamily: "Helvetica-Bold",
      margin: 12,
      marginBottom: 6
    },
    tr: {
      flexDirection: "row",
      borderTopWidth: 1,
      borderTopColor: colors.line,
      alignItems: "center"
    },
    th: {
      backgroundColor: colors.soft,
      fontSize: 7,
      color: colors.mute,
      textTransform: "uppercase",
      fontFamily: "Helvetica-Bold"
    },
    foot: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-end",
      marginTop: 16
    },
    line: {
      borderBottomWidth: 1,
      borderBottomColor: "#94a3b8",
      height: 16
    }
  }),
  COLUMNS = [{
    flex: 3.2
  }, {
    flex: 1,
    textAlign: "center"
  }, {
    flex: 1,
    textAlign: "center"
  }, {
    flex: 1,
    textAlign: "center"
  }, {
    flex: 1,
    textAlign: "center"
  }, {
    flex: 3
  }],
  topPercent = (n, c) => n && c ? `Top ${Math.max(1, Math.ceil(n / c * 100))}%` : "",
  ReportCardDocument = ({
    data: n,
    cards: c
  }) => <Document title={`${n.student.name} - report card`}>{c.map((l, h) => {
      const m = l.rows.length > 12 ? 3 : l.rows.length > 9 ? 5 : 8,
        d = l.sub_class ? {
          l: `Sub-class ${l.sub_class}`,
          v: `${l.rank_sub ?? "-"}${l.sub_size ? `/${l.sub_size}` : ""}`,
          n: topPercent(l.rank_sub, l.sub_size)
        } : {
          l: "Subjects",
          v: String(l.subjects),
          n: ""
        };
      return <Page size="A4" style={styles.page} key={h}><View style={styles.box}><View style={styles.head}><View><Text style={styles.school}>{n.school}</Text>{!!n.school_address && <Text style={[styles.mute, {
                marginTop: 2
              }]}>{n.school_address}</Text>}<Text style={styles.pill}>{l.exam_type}{" · "}{l.year}{l.term ? ` · ${l.term}` : ""}</Text></View><View style={styles.right}><Text style={styles.name}>{n.student.name}</Text>{!!n.student.admission_no && <View style={styles.kv}><Text style={styles.mute}>{"Admission no.: "}</Text><Text>{n.student.admission_no}</Text></View>}<View style={styles.kv}><Text style={styles.mute}>{"Class: "}</Text><Text>{l.class_label}{l.sub_class ? ` ${l.sub_class}` : ""}</Text></View>{!!l.class_teacher && <View style={styles.kv}><Text style={styles.mute}>{"Class teacher: "}</Text><Text>{l.class_teacher}</Text></View>}</View></View><View style={styles.stats}><View style={styles.stat}><Text style={styles.statL}>Average</Text><Text style={styles.statV}>{l.average ?? "-"}{l.average !== null ? "%" : ""}</Text></View><View style={styles.stat}><Text style={styles.statL}>Overall grade</Text><Text style={[styles.statV, {
                color: colors.blue
              }]}>{l.overall_grade ?? "-"}</Text></View><View style={styles.stat}><Text style={styles.statL}>Class position</Text><Text style={styles.statV}>{l.rank_class ?? "-"}{l.class_size ? <Text style={[styles.mute, {
                  fontSize: 11
                }]}>/{l.class_size}</Text> : ""}</Text><Text style={[styles.mute, {
                fontSize: 7
              }]}>{topPercent(l.rank_class, l.class_size)}</Text></View><View style={[styles.stat, {
              borderRightWidth: 0
            }]}><Text style={styles.statL}>{d.l}</Text><Text style={styles.statV}>{d.v}</Text><Text style={[styles.mute, {
                fontSize: 7
              }]}>{d.n}</Text></View></View><Text style={styles.h}>Subject breakdown</Text><View style={[styles.box, {
            marginHorizontal: 12,
            marginBottom: 12
          }]}><View style={[styles.tr, styles.th, {
              borderTopWidth: 0,
              paddingVertical: 5
            }]}>{["Subject", "Marks", "Out of", "Total %", "Grade", "Remarks"].map((a, x) => <Text style={[COLUMNS[x], {
                paddingHorizontal: 6
              }]} key={a}>{a}</Text>)}</View>{l.rows.map((a, x) => <View style={[styles.tr, {
              paddingVertical: m
            }]} wrap={!1} key={x}><Text style={[COLUMNS[0], {
                paddingHorizontal: 6
              }]}>{a.subject}</Text><Text style={[COLUMNS[1], {
                paddingHorizontal: 6
              }]}>{a.marks}</Text><Text style={[COLUMNS[2], {
                paddingHorizontal: 6
              }]}>{a.max}</Text><Text style={[COLUMNS[3], {
                paddingHorizontal: 6,
                fontFamily: "Helvetica-Bold"
              }]}>{a.percent}</Text><Text style={[COLUMNS[4], {
                paddingHorizontal: 6,
                fontFamily: "Helvetica-Bold"
              }]}>{a.grade ?? "-"}</Text><Text style={[COLUMNS[5], {
                paddingHorizontal: 6,
                fontSize: 8,
                color: colors.mute
              }]}>{a.remark}</Text></View>)}<View style={[styles.tr, {
              paddingVertical: 6,
              backgroundColor: colors.soft,
              fontFamily: "Helvetica-Bold"
            }]}><Text style={[COLUMNS[0], {
                paddingHorizontal: 6
              }]}>Total</Text><Text style={[COLUMNS[1], {
                paddingHorizontal: 6,
                color: colors.blue
              }]}>{l.total}/{l.total_max}</Text><Text style={[COLUMNS[2], {
                paddingHorizontal: 6
              }]} /><Text style={[COLUMNS[3], {
                paddingHorizontal: 6,
                color: colors.blue
              }]}>{l.average ?? "-"}</Text><Text style={[COLUMNS[4], {
                paddingHorizontal: 6
              }]}>{l.overall_grade ?? "-"}</Text><Text style={[COLUMNS[5], {
                paddingHorizontal: 6
              }]} /></View></View><View style={{
            marginHorizontal: 12,
            marginBottom: 12
          }}><View style={[styles.box, {
              padding: 10,
              backgroundColor: colors.soft
            }]}><Text style={{
                fontSize: 8,
                fontFamily: "Helvetica-Bold",
                textTransform: "uppercase"
              }}>Class teacher's remarks</Text>{l.class_teacher_comment ? <Text style={{
                fontSize: 9,
                marginTop: 6
              }}>{l.class_teacher_comment}</Text> : <View><View style={[styles.line, {
                  marginTop: 10
                }]} /><View style={styles.line} /></View>}<View style={{
                flexDirection: "row",
                justifyContent: "space-between",
                marginTop: 6
              }}><Text style={[styles.mute, {
                  fontSize: 8
                }]}>{l.class_teacher || "Class teacher"}</Text><Text style={[styles.mute, {
                  fontSize: 8
                }]}>Signature: ____________</Text></View></View><View style={styles.foot}><View><Text style={[styles.mute, {
                  fontSize: 7,
                  textTransform: "uppercase"
                }]}>Date</Text><Text>{new Date().toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric"
                  })}</Text></View><View style={{
                width: 150
              }}>{!!l.head_teacher_comment && <Text style={{
                  fontSize: 8,
                  marginBottom: 4
                }}>{l.head_teacher_comment}</Text>}<Text style={[styles.mute, {
                  fontSize: 7,
                  textTransform: "uppercase"
                }]}>Head teacher's signature</Text><View style={[styles.line, {
                  height: 22
                }]} />{!!n.head_teacher && <Text style={[styles.mute, {
                  fontSize: 8,
                  marginTop: 2
                }]}>{n.head_teacher}</Text>}</View></View></View><Text style={[styles.mute, {
            fontSize: 7,
            textAlign: "center",
            padding: 6,
            borderTopWidth: 1,
            borderTopColor: colors.line,
            backgroundColor: colors.soft
          }]}>Generated by MYSCHOOL. Positions are by average over this exam type.</Text></View></Page>;
    })}</Document>,
  openReportPdf = async (n, c) => {
    const l = await pdf(<ReportCardDocument data={n} cards={c} />).toBlob(),
      h = URL.createObjectURL(l);
    if (!window.open(h, "_blank")) {
      const d = document.createElement("a");
      d.href = h, d.download = `${n.student.name.replace(/\s+/g, "_")}_report_card.pdf`, d.click();
    }
    setTimeout(() => URL.revokeObjectURL(h), 6e4);
  };
export { openReportPdf };
