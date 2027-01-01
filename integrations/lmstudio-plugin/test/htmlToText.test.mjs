import assert from "node:assert/strict";
import { test } from "node:test";

import { htmlToText } from "../dist/util/htmlToText.js";

test("htmlToText keeps table cells apart", () => {
  const { text } = htmlToText(
    "<table><tr><td></td><th>Qty</th><th>Price</th></tr>" +
      "<tr><td>Milk</td><td>3</td><td>15</td></tr>" +
      "<tr>\n  <td>Eggs\n</td>\n  <td> </td>\n  <td>4</td>\n</tr></table>",
  );
  assert.equal(text, "| Qty | Price\nMilk | 3 | 15\nEggs | | 4");
});
