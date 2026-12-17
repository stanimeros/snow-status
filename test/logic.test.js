import {test} from "node:test";
import assert from "node:assert/strict";
import {applyReport, cleanReport, normalizeCode, publicCentre} from "../src/logic.js";

const centre = {
  id: "ziria",
  name: {el: "Ζήρεια", en: "Ziria"},
  lifts: [{id: "drag-lift", name: {el: "Συρόμενος", en: "Drag Lift"}}],
  slopes: [{id: "main-slope", name: {el: "Κύρια", en: "Main"}, difficulty: "red"}],
};

test("codes are normalized as typed", () => {
  assert.equal(normalizeCode("k7mp 4xrt"), "K7MP4XRT");
  assert.equal(normalizeCode("K7MP-4XRT"), "K7MP4XRT");
  assert.equal(normalizeCode("K7MP-4XR0"), null); // 0 is not in the alphabet
  assert.equal(normalizeCode("K7MP"), null);
  assert.equal(normalizeCode(undefined), null);
});

test("a report needs the centre status and only known items", () => {
  assert.equal(cleanReport({}, centre).error, "status");
  assert.equal(cleanReport({status: "open", lifts: {"x": "open"}}, centre).error, "lifts");
  assert.equal(cleanReport({status: "open", slopes: {"main-slope": "maybe"}}, centre).error, "slopes");
  assert.equal(cleanReport({status: "open", road: "icy"}, centre).error, "road");
  const {report} = cleanReport({status: "open", road: "chains", lifts: {"drag-lift": "open"}}, centre);
  assert.deepEqual(report.lifts, {"drag-lift": "open"});
  assert.equal(report.road, "chains");
});

test("snow has four optional values", () => {
  assert.deepEqual(cleanReport({status: "open", snow: {freshCm: "0", baseCm: 20, topCm: "30"}}, centre).report.snow,
      {freshCm: 0, baseCm: 20, midCm: null, topCm: 30});
  assert.equal(cleanReport({status: "open", snow: {freshCm: "", baseCm: ""}}, centre).report.snow, null);
  assert.equal(cleanReport({status: "open"}, centre).report.snow, null);
  assert.equal(cleanReport({status: "open", snow: {midCm: -5}}, centre).error, "snow");
  const s1 = applyReport(null, cleanReport({status: "open", snow: {baseCm: 20}}, centre).report, "T1");
  const s2 = applyReport(s1, cleanReport({status: "open", snow: {baseCm: "20"}}, centre).report, "T2");
  assert.equal(s2.snow.changedAt, "T1");
  assert.deepEqual(publicCentre(centre, s2).snow, {freshCm: null, baseCm: 20, midCm: null, topCm: null, changedAt: "T1"});
  assert.equal(publicCentre(centre, {snow: {minCm: 40, maxCm: 60, changedAt: "T0"}}).snow, null);
});

test("notes are short plain text without links", () => {
  assert.equal(cleanReport({status: "open", note: "  Ανοιχτά\nμέχρι Κυριακή "}, centre).report.note, "Ανοιχτά μέχρι Κυριακή");
  assert.equal(cleanReport({status: "open", note: "δείτε www.x.gr"}, centre).error, "note-link");
  assert.equal(cleanReport({status: "open", note: "x".repeat(201)}, centre).error, "note-long");
});

test("changedAt moves only when a value changes; updatedAt on every save", () => {
  const r1 = cleanReport({status: "open", lifts: {"drag-lift": "open"}, note: "a"}, centre).report;
  const s1 = applyReport(null, r1, "T1");
  const r2 = cleanReport({status: "open", lifts: {"drag-lift": "closed"}, note: "a"}, centre).report;
  const s2 = applyReport(s1, r2, "T2");
  assert.equal(s2.updatedAt, "T2");
  assert.equal(s2.status.changedAt, "T1");
  assert.equal(s2.note.changedAt, "T1");
  assert.deepEqual(s2.lifts["drag-lift"], {value: "closed", changedAt: "T2"});
  const out = publicCentre(centre, s2);
  assert.equal(out.lifts[0].status, "closed");
  assert.equal(out.slopes[0].status, null);
  assert.equal(out.road.status, null);
});

test("services are each centre's own list, optional", () => {
  const withServices = {...centre, services: [{id: "chalet", name: {el: "Σαλέ", en: "Chalet"}}]};
  assert.equal(cleanReport({status: "open", services: {"chalet": "open"}}, centre).error, "services");
  assert.equal(cleanReport({status: "open", services: {"sledges": "open"}}, withServices).error, "services");
  const r = cleanReport({status: "open", services: {"chalet": "open"}}, withServices).report;
  const out = publicCentre(withServices, applyReport(null, r, "T1"));
  assert.deepEqual(out.services, [{id: "chalet", name: {el: "Σαλέ", en: "Chalet"}, status: "open", changedAt: "T1"}]);
  assert.deepEqual(publicCentre(centre, null).services, []);
  // A state saved before services existed still reads.
  assert.equal(publicCentre(withServices, {updatedAt: "T0"}).services[0].status, null);
});
