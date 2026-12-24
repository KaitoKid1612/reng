// Vietnamese names start with the family name and people are called by the last word: Reng greets
// "Lê Viết Việt" as "Việt". Compared without tone marks, as many accounts are typed without them.
const FAMILY_NAMES = new Set(
  (
    "nguyen tran le pham hoang huynh phan vu vo dang bui do ho ngo duong ly truong dinh doan lam " +
    "mai trinh dao ha luong cao to ta phung chu chau quach thai luu la kieu tang vuong trieu " +
    "nghiem thach giang diep hua bach mac tong ton dam khuc lai quan than ninh nong hong cu bien " +
    "phi vi trang ung au quang lo si sam lu ma tieu dau dong thi khong"
  ).split(" "),
);

// Teachers often sign up as "Cô Nguyễn Thị Phương Thảo": the title stays, "Cô Thảo".
const TITLE = /^(cô|thầy)\s+(?=\S)/iu;

function withoutMarks(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/gu, "d")
    .replace(/Đ/gu, "D")
    .toLowerCase();
}

/**
 * What to call someone in a greeting. A note in brackets ("Minh Anh (N4 tối)") is left out; a name
 * that does not start with a Vietnamese family name is kept whole, as its order is unknown.
 */
export function givenName(fullName: string) {
  const name = fullName
    .replace(/[(（[][^)）\]]*[)）\]]?/gu, " ")
    .replace(/\s+/gu, " ")
    .trim();
  const title = TITLE.exec(name)?.[0] ?? "";
  const words = name.slice(title.length).split(" ");
  if (words.length < 2 || !FAMILY_NAMES.has(withoutMarks(words[0]))) {
    return name || fullName.trim();
  }
  return title + words[words.length - 1];
}
