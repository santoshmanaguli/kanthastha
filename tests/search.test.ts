import assert from "node:assert/strict";
import { test } from "node:test";
import { LIBRARY } from "../lib/library";
import { parseOwn } from "../lib/own";
import { compare } from "../lib/compare";
import { search } from "../lib/search";

const exact = (q: string) => search(q, LIBRARY).exact.map((t) => t.id);

test("different spellings and scripts find the same text", () => {
  for (const q of ["Bhagyada Lakshmi", "bhagyada laxmi", "ಭಾಗ್ಯದ ಲಕ್ಷ್ಮೀ", "भाग्यद लक्ष्मी"]) {
    assert.equal(exact(q)[0], "bhagyada-lakshmi", q);
  }
  assert.equal(exact("hanuman chalisa").length, 3);
  assert.equal(exact("shantakaram")[0], "shantakaram");
  assert.equal(exact("santakaram")[0], "shantakaram");
  assert.equal(exact("sharada")[0], "sharada");
  assert.equal(exact("saraswati stotram")[0], "saraswati-vandana");
  assert.ok(exact("bhaja govind").includes("bhaja-govindam-21"));
  assert.equal(exact("bhaja govindam 21")[0], "bhaja-govindam-21");
});

test("spoken requests are understood in several languages", () => {
  for (const q of ["I want Lakshmi song", "please show me Bhagyada Lakshmi", "ನನಗೆ ಭಾಗ್ಯದ ಲಕ್ಷ್ಮೀ ಹಾಡು ಬೇಕು"]) {
    assert.ok(exact(q).includes("bhagyada-lakshmi"), q);
  }
  assert.ok(exact("मुझे हनुमान चालीसा चाहिए").includes("hanuman-chalisa-1"));
  for (const q of ["मला सुखकर्ता दुःखहर्ता पाहिजे", "मला सुख करता दुःख हरता पाहिजे", "Show me Bhaja Govindam"]) {
    assert.ok(exact(q).length > 0, q);
  }
});

test("a text we do not have is not found, but related ones are offered", () => {
  for (const q of ["Lakshmi Ashtottara", "lakshmi ashotara", "ಲಕ್ಷ್ಮೀ ಅಷ್ಟೋತ್ತರ"]) {
    const { exact: none, close } = search(q, LIBRARY);
    assert.deepEqual(none, [], q);
    assert.ok(
      close.some((t) => t.id === "bhagyada-lakshmi"),
      q,
    );
  }
  assert.deepEqual(search("Vishnu Sahasranama", LIBRARY).exact, []);
  assert.deepEqual(search("  ", LIBRARY), { exact: [], close: [] });
});

test("Sanskrit printed in Kannada letters is checked against Devanagari from Saaras", () => {
  const [text] = parseOwn("x", "sa-IN", "ಶಾಂತಾಕಾರಂ ಭುಜಗಶಯನಂ\nಪದ್ಮನಾಭಂ ಸುರೇಶಂ || ೧ ||", "x");
  assert.equal(text.lines.length, 2);
  assert.ok(compare(text.lines, "शान्ताकारं भुजगशयनं पद्मनाभं सुरेशम्").marks.every((m) => m === "ok"));
});
