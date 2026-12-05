// @ts-nocheck
import { Document, Page, StyleSheet, Text, View, pdf } from "@react-pdf/renderer";

const styles = StyleSheet.create({
    page: {
      padding: 32,
      fontSize: 10,
      color: "#0f172a",
      fontFamily: "Helvetica"
    },
    head: {
      alignItems: "center",
      marginBottom: 14,
      paddingBottom: 10,
      borderBottomWidth: 1,
      borderBottomColor: "#cbd5e1"
    },
    school: {
      fontSize: 16,
      fontFamily: "Helvetica-Bold"
    },
    mute: {
      color: "#64748b"
    },
    title: {
      fontSize: 13,
      fontFamily: "Helvetica-Bold",
      marginTop: 8,
      letterSpacing: 1
    },
    row: {
      flexDirection: "row",
      justifyContent: "space-between",
      paddingVertical: 4,
      borderBottomWidth: 1,
      borderBottomColor: "#f1f5f9"
    },
    amount: {
      marginVertical: 14,
      padding: 12,
      backgroundColor: "#eff6ff",
      alignItems: "center",
      borderRadius: 4
    },
    big: {
      fontSize: 20,
      fontFamily: "Helvetica-Bold",
      color: "#1d4ed8"
    },
    sign: {
      marginTop: 36,
      flexDirection: "row",
      justifyContent: "space-between"
    },
    line: {
      width: 150,
      borderTopWidth: 1,
      borderTopColor: "#94a3b8",
      paddingTop: 3,
      fontSize: 8,
      color: "#64748b"
    }
  }),
  tsh = s => `TSh ${s.toLocaleString("en-US")}`,
  METHOD_LABEL = {
    MOBILE_MONEY: "Mobile money",
    BANK: "Bank",
    CASH: "Cash"
  },
  ReceiptDocument = ({
    d: s
  }) => <Document title={`Receipt ${s.payment.id.slice(0, 8)}`}><Page size="A5" style={styles.page}><View style={styles.head}><Text style={styles.school}>{s.school.name}</Text>{!!s.school.address && <Text style={styles.mute}>{s.school.address}</Text>}<Text style={styles.title}>FEE PAYMENT RECEIPT</Text></View><View style={styles.row}><Text style={styles.mute}>Receipt no.</Text><Text>{s.payment.id.slice(0, 8).toUpperCase()}</Text></View><View style={styles.row}><Text style={styles.mute}>Date</Text><Text>{new Date(s.payment.date).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric"
          })}</Text></View><View style={styles.row}><Text style={styles.mute}>Student</Text><Text>{s.student.name}</Text></View>{!!s.student.admission_no && <View style={styles.row}><Text style={styles.mute}>Admission no.</Text><Text>{s.student.admission_no}</Text></View>}<View style={styles.row}><Text style={styles.mute}>Class · Year</Text><Text>{s.class_label}{" · "}{s.year}</Text></View><View style={styles.row}><Text style={styles.mute}>Paid by</Text><Text>{METHOD_LABEL[s.payment.method] || s.payment.method}{s.payment.channel ? ` · ${s.payment.channel}` : ""}</Text></View>{!!s.payment.reference_no && <View style={styles.row}><Text style={styles.mute}>Reference</Text><Text>{s.payment.reference_no}</Text></View>}<View style={styles.amount}><Text style={styles.mute}>Amount received</Text><Text style={styles.big}>{tsh(s.payment.amount)}</Text></View><View style={styles.row}><Text style={styles.mute}>{"Total fees for "}{s.year}</Text><Text>{tsh(s.total)}</Text></View><View style={styles.row}><Text style={styles.mute}>Paid so far</Text><Text>{tsh(s.paid)}</Text></View><View style={styles.row}><Text style={{
          fontFamily: "Helvetica-Bold"
        }}>Balance</Text><Text style={{
          fontFamily: "Helvetica-Bold"
        }}>{tsh(s.balance)}</Text></View><View style={styles.sign}><Text style={styles.line}>Received by</Text><Text style={styles.line}>Stamp</Text></View></Page></Document>,
  openReceiptPdf = async s => {
    const c = await pdf(<ReceiptDocument d={s} />).toBlob(),
      i = URL.createObjectURL(c);
    if (!window.open(i, "_blank")) {
      const r = document.createElement("a");
      r.href = i, r.download = `receipt_${s.payment.id.slice(0, 8)}.pdf`, r.click();
    }
    setTimeout(() => URL.revokeObjectURL(i), 6e4);
  };
export { openReceiptPdf };
