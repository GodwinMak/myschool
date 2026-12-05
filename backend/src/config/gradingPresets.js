// Grading presets a school can apply with one click, then still edit freely
// (the school's own rows in res_school_grade_formats are what grading actually uses).
//
// IMPORTANT: NECTA's "Guidelines on Assessment Procedures" PDF (2021) covers how to write,
// moderate and mark tests; it does NOT contain these tables. The bands below are NECTA's
// commonly published CSEE / ACSEE / PSLE scales entered from general knowledge, so they are
// marked verified:false. Compare them with NECTA's current circular before relying on them
// for official results. Correcting a number here changes it for every future "apply preset".
//
// bands: [grade, minMark, maxMark, points]
// divisions: computed from the sum of points of the best `subjects` subjects.

const PRESETS = {
  NECTA_CSEE: {
    key: "NECTA_CSEE",
    label: "NECTA O-Level (CSEE)",
    school_level: "O-Level",
    verified: false,
    bands: [
      ["A", 75, 100, 1],
      ["B", 65, 74, 2],
      ["C", 45, 64, 3],
      ["D", 30, 44, 4],
      ["F", 0, 29, 5],
    ],
    division: {
      subjects: 7,
      ranges: [
        { division: "I", min: 7, max: 17 },
        { division: "II", min: 18, max: 21 },
        { division: "III", min: 22, max: 25 },
        { division: "IV", min: 26, max: 33 },
        { division: "0", min: 34, max: 35 },
      ],
    },
  },
  NECTA_ACSEE: {
    key: "NECTA_ACSEE",
    label: "NECTA A-Level (ACSEE)",
    school_level: "A-Level",
    verified: false,
    bands: [
      ["A", 80, 100, 1],
      ["B", 70, 79, 2],
      ["C", 60, 69, 3],
      ["D", 50, 59, 4],
      ["E", 40, 49, 5],
      ["S", 35, 39, 6],
      ["F", 0, 34, 7],
    ],
    division: {
      subjects: 3, // principal subjects
      ranges: [
        { division: "I", min: 3, max: 9 },
        { division: "II", min: 10, max: 12 },
        { division: "III", min: 13, max: 17 },
        { division: "IV", min: 18, max: 19 },
        { division: "0", min: 20, max: 21 },
      ],
    },
  },
  NECTA_PSLE: {
    key: "NECTA_PSLE",
    label: "NECTA Primary (PSLE)",
    school_level: "PRIMARY",
    verified: false,
    bands: [
      ["A", 81, 100, 1],
      ["B", 61, 80, 2],
      ["C", 41, 60, 3],
      ["D", 21, 40, 4],
      ["E", 0, 20, 5],
    ],
    division: null,
  },
};

module.exports = { PRESETS };
