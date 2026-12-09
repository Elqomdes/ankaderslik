import { strToU8, zipSync } from "fflate";
const ns = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
const rel = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const pkg = "http://schemas.openxmlformats.org/package/2006/relationships";
const titles = ["Ad", "Soyad", "T.C. kimlik numarası", "Sınıf", "Öğrenci / iletişim telefonu", "Veli telefonu", "Başvuru zamanı (Türkiye)"];
function escapeText(text: string) {
  return text.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, "").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
}
// Inline strings preserve phone prefixes and are never evaluated as formulas.
export function workbook(records: string[][]) {
  const rows = [titles, ...records].map((row, i) => {
    const cells = row.map((text, j) => {
      const cell = String.fromCharCode(65 + j) + (i + 1);
      return '<c r="'+cell+'" t="inlineStr"><is><t xml:space="preserve">'+escapeText(text)+'</t></is></c>';
    }).join("");
    return '<row r="'+(i+1)+'">'+cells+'</row>';
  }).join("");
  const files = {
    "[Content_Types].xml": '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
    "_rels/.rels": '<Relationships xmlns="'+pkg+'"><Relationship Id="rId1" Type="'+rel+'/officeDocument" Target="xl/workbook.xml"/></Relationships>',
    "xl/workbook.xml": '<workbook xmlns="'+ns+'" xmlns:r="'+rel+'"><sheets><sheet name="Başvurular" sheetId="1" r:id="rId1"/></sheets></workbook>',
    "xl/_rels/workbook.xml.rels": '<Relationships xmlns="'+pkg+'"><Relationship Id="rId1" Type="'+rel+'/worksheet" Target="worksheets/sheet1.xml"/></Relationships>',
    "xl/worksheets/sheet1.xml": '<worksheet xmlns="'+ns+'"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="7" width="26" customWidth="1"/></cols><sheetData>'+rows+'</sheetData><autoFilter ref="A1:G'+(records.length+1)+'"/></worksheet>'
  };
  return zipSync(Object.fromEntries(Object.entries(files).map(([name, xml]) => [name, strToU8(xml)])));
}
