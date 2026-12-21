// Strapi mainDescription 에 "개똥이 / 소똥이 / 말똥이" 로 입력한 문구를
// 화면에서는 "개똥이 · 소똥이 · 말똥이" 로 보여주기 위한 함수.
// 슬래시 앞뒤에 공백이 있는 경우만 구분 기호로 보고, "1/4", "AC/DC" 처럼 붙어 있는 슬래시는 그대로 둔다.
const formatTags = (text) => {
  if (!text) return "";
  return String(text)
    .split(/\s+\/\s*|\s*\/\s+/)
    .map((tag) => tag.trim())
    .filter(Boolean)
    .join(" \u00B7 ");
};

export default formatTags;
