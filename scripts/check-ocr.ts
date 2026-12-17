// End-to-end check on an image-only fictional bank schedule.
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { readDocument } from "../src/editorial/document-reader.ts";
const fixture = execFileSync("/usr/bin/python3", [
  "-c",
  `
from PIL import Image,ImageDraw,ImageFont
import sys,io
page = Image.new("RGB",(1500,450),"white")
draw = ImageDraw.Draw(page)
font = ImageFont.truetype("DejaVuSans.ttf",54)
draw.text((60,90),"Sample Bank - Annual fee NPR 450",fill="black",font=font)
draw.text((60,210),"Savings interest 3.25%",fill="black",font=font)
pdf=io.BytesIO()
page.save(pdf,format="PDF",resolution=150)
sys.stdout.buffer.write(pdf.getvalue())
`,
]);
const result = await readDocument(fixture, "pdf");
assert.deepEqual(result.ocrPages, [1]);
assert.equal(result.partial, false);
assert.match(Object.keys(result.terms).join("\n"), /annual fee.*450/i);
console.log("Image-only tariff fixture passed");
