export const grades = ["9", "10", "11"];
export function normalizePhone(value: string) {
  return value.replace(/[\s()-]/g, "").replace(/^(?:\+90|0090|90|0)/, "");
}
function validName(value: string) {
  return value.length <= 70 && /\p{L}/u.test(value) && /^[\p{L}\p{M} '\u2019-]+$/u.test(value);
}
export function readApplication(data: Record<string, unknown>) {
  function field(name: string) {
    const value = data[name];
    return typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
  }
  const firstName = field("firstName"), lastName = field("lastName");
  const nationalId = field("nationalId"), grade = field("grade");
  const studentPhone = normalizePhone(field("studentPhone"));
  const guardianPhone = normalizePhone(field("guardianPhone"));
  const errors: Record<string,string> = {};
  if (!validName(firstName)) errors.firstName = "Öğrencinin adını girin.";
  if (!validName(lastName)) errors.lastName = "Öğrencinin soyadını girin.";
  if (!/^[1-9][0-9]{10}$/.test(nationalId)) errors.nationalId = "T.C. kimlik numarasını 11 rakam olarak girin.";
  if (!grades.includes(grade)) errors.grade = "Öğrencinin sınıfını seçin.";
  if (!/^[1-9]\d{9}$/.test(studentPhone)) errors.studentPhone = "Öğrenci telefonunu alan koduyla birlikte girin.";
  if (!/^[1-9]\d{9}$/.test(guardianPhone)) errors.guardianPhone = "Veli telefonunu alan koduyla birlikte girin.";
  return { fields: { firstName, lastName, nationalId, grade, studentPhone, guardianPhone }, errors };
}
