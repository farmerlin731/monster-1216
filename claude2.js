// ========== 初始化配置 ==========

const couponCodes = [
  "CHOCOLATE",
  "FRIEDCHICKEN",
  "SHOOTINGSTAR",
  "RAINYDAY",
  "PORKBUN",
  "DREAM",
  "FIGHT",
];

// ========== 配置 ==========

const STORAGE_KEY = "coupon_automation";
const inputPageUrl = "https://webshop.monster-strike.com.tw/serial-code";

// ========== 狀態管理 ==========
function getState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    const state = JSON.parse(saved);
    // 確保必要的屬性存在
    if (!state.failedCodes) state.failedCodes = [];
    if (!state.successCount) state.successCount = 0;
    return state;
  }
  return {
    codes: couponCodes,
    currentIndex: 0,
    isRunning: false,
    successCount: 0,
    failedCodes: [],
  };
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function clearState() {
  localStorage.removeItem(STORAGE_KEY);
}

// ========== 攔截 Fetch API ==========
const originalFetch = window.fetch;
window.fetch = async function (...args) {
  const response = await originalFetch(...args);

  // 檢查是否是序號相關的 API
  const url = typeof args[0] === "string" ? args[0] : args[0].url;

  if (
    url.includes("serial") ||
    url.includes("code") ||
    url.includes("coupon")
  ) {
    const state = getState();

    if (state.isRunning && state.currentIndex < state.codes.length) {
      const currentCode = state.codes[state.currentIndex];

      if (response.ok) {
        console.log(`✅ 第 ${state.currentIndex + 1} 組成功: ${currentCode}`);
        state.successCount = (state.successCount || 0) + 1;
      } else {
        console.warn(
          `❌ 第 ${state.currentIndex + 1} 組失敗 (${
            response.status
          }): ${currentCode}`
        );
        if (!state.failedCodes) state.failedCodes = [];
        state.failedCodes.push({
          code: currentCode,
          status: response.status,
          index: state.currentIndex + 1,
        });
      }

      state.currentIndex++;
      saveState(state);

      if (state.currentIndex < state.codes.length) {
        console.log(
          `📊 進度: ${state.currentIndex}/${state.codes.length} (成功: ${
            state.successCount || 0
          }, 失敗: ${state.failedCodes ? state.failedCodes.length : 0})`
        );
        setTimeout(() => {
          window.location.href = inputPageUrl;
        }, 1500);
      } else {
        console.log(`🎉 全部完成！`);
        console.log(`✅ 成功: ${state.successCount || 0} 組`);
        console.log(
          `❌ 失敗: ${state.failedCodes ? state.failedCodes.length : 0} 組`
        );
        if (state.failedCodes && state.failedCodes.length > 0) {
          console.table(state.failedCodes);
        }
        clearState();
        window.fetch = originalFetch;
      }
    }
  }

  return response;
};

// ========== 攔截 XMLHttpRequest ==========
const originalXHROpen = XMLHttpRequest.prototype.open;
const originalXHRSend = XMLHttpRequest.prototype.send;

XMLHttpRequest.prototype.open = function (method, url, ...rest) {
  this._url = url;
  return originalXHROpen.call(this, method, url, ...rest);
};

XMLHttpRequest.prototype.send = function (...args) {
  this.addEventListener("load", function () {
    const url = this._url || "";

    if (
      url.includes("serial") ||
      url.includes("code") ||
      url.includes("coupon")
    ) {
      const state = getState();

      if (state.isRunning && state.currentIndex < state.codes.length) {
        const currentCode = state.codes[state.currentIndex];

        if (this.status >= 200 && this.status < 300) {
          console.log(`✅ 第 ${state.currentIndex + 1} 組成功: ${currentCode}`);
          state.successCount = (state.successCount || 0) + 1;
        } else {
          console.warn(
            `❌ 第 ${state.currentIndex + 1} 組失敗 (${
              this.status
            }): ${currentCode}`
          );
          if (!state.failedCodes) state.failedCodes = [];
          state.failedCodes.push({
            code: currentCode,
            status: this.status,
            index: state.currentIndex + 1,
          });
        }

        state.currentIndex++;
        saveState(state);

        if (state.currentIndex < state.codes.length) {
          console.log(
            `📊 進度: ${state.currentIndex}/${state.codes.length} (成功: ${
              state.successCount || 0
            }, 失敗: ${state.failedCodes ? state.failedCodes.length : 0})`
          );
          setTimeout(() => {
            window.location.href = inputPageUrl;
          }, 1500);
        } else {
          console.log(`🎉 全部完成！`);
          console.log(`✅ 成功: ${state.successCount || 0} 組`);
          console.log(
            `❌ 失敗: ${state.failedCodes ? state.failedCodes.length : 0} 組`
          );
          if (state.failedCodes && state.failedCodes.length > 0) {
            console.table(state.failedCodes);
          }
          clearState();
        }
      }
    }
  });

  return originalXHRSend.call(this, ...args);
};

// ========== 提交序號 ==========
function submitCoupon(code) {
  const input = document.querySelector("input");
  const form = input?.closest("form");

  if (!input || !form) {
    console.error("❌ 找不到表單");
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
    console.log(`📤 提交第 ${getState().currentIndex + 1} 組: ${code}`);
  }, 100);

  return true;
}

// ========== 主邏輯 ==========
function runAutomation() {
  const state = getState();

  if (document.querySelector("input")) {
    if (state.isRunning && state.currentIndex < state.codes.length) {
      console.log(
        `📝 處理第 ${state.currentIndex + 1}/${state.codes.length} 組: ${
          state.codes[state.currentIndex]
        }`
      );
      setTimeout(() => {
        submitCoupon(state.codes[state.currentIndex]);
      }, 800);
    }
  }
}

// ========== 啟動 ==========
const state = getState();

if (!state.isRunning) {
  // 先清除舊數據，確保乾淨狀態
  clearState();

  const confirm = window.confirm(
    `準備自動兌換 ${couponCodes.length} 組序號，確定開始嗎？`
  );
  if (confirm) {
    const newState = {
      isRunning: true,
      currentIndex: 0,
      codes: couponCodes,
      successCount: 0,
      failedCodes: [],
    };
    saveState(newState);
    console.log("🚀 開始自動兌換！");
    runAutomation();
  }
} else {
  console.log("♻️ 繼續執行...");
  runAutomation();
}
