const input = document.querySelector("input");
const button = [...document.querySelectorAll("button, div")].find(
  (el) => el.innerText?.trim() === "傳送"
);

input.focus(); // 聚焦
input.value = "TEST123"; // 改值
input.dispatchEvent(new Event("input", { bubbles: true }));
input.dispatchEvent(new Event("change", { bubbles: true }));
input.blur(); // 失焦
button.click(); // 點送出
