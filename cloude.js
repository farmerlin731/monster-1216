// 你的 10 組 coupon codes
const couponCodes = ["DREAM", "FIGHT"];

let currentIndex = 0;
const inputPageUrl = "https://webshop.monster-strike.com.tw/serial-code";

function submitCoupon(code) {
  const input = document.querySelector("input");
  const form = input?.closest("form");

  if (!input || !form) {
    console.error("找不到表單，可能還在載入中...");
    return false;
  }

  const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
    window.HTMLInputElement.prototype,
    "value"
  ).set;
  nativeInputValueSetter.call(input, code);
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.dispatchEvent(new Event("change", { bubbles: true }));

  setTimeout(() => {
    form.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true })
    );
    console.log(`✅ 提交第 ${currentIndex} 組: ${code}`);
  }, 100);

  return true;
}

// 監聽頁面變化
const observer = new MutationObserver(() => {
  // 如果在成功頁面
  if (document.body.innerText.includes("交換完成")) {
    console.log(`⏳ 第 ${currentIndex} 組成功，準備下一組...`);

    setTimeout(() => {
      currentIndex++;

      if (currentIndex < couponCodes.length) {
        // 重新導航到輸入頁面
        window.location.href = inputPageUrl;
      } else {
        console.log("🎉 全部完成！");
        observer.disconnect();
      }
    }, 1500);
  }
  // 如果回到輸入頁面
  else if (
    document.querySelector("input") &&
    currentIndex < couponCodes.length
  ) {
    console.log(`📝 準備提交第 ${currentIndex + 1} 組...`);
    setTimeout(() => {
      submitCoupon(couponCodes[currentIndex]);
    }, 800);
  }
});

observer.observe(document.body, {
  childList: true,
  subtree: true,
});

// 開始執行
if (currentIndex < couponCodes.length) {
  submitCoupon(couponCodes[currentIndex]);
}
