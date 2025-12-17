javascript: (async () => {
  // 🔒 固定序號（你要的）
  const codes = ["DREAM", "XXXXXX", "YYYYYY", "ZZZZZZ"];

  const input = document.querySelector("input");
  const button = document.querySelector("button");

  if (!input || !button) {
    alert("找不到輸入框或送出按鈕，請確認在序號頁");
    return;
  }

  for (const code of codes) {
    input.value = code;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    button.click();
    await new Promise((r) => setTimeout(r, 3000)); // 避免過快
  }

  alert("所有序號已送出完成");
})();
