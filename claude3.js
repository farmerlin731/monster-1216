// ========== 配置區 ==========
const couponCodes = [
  "CHOCOLATE",
  "FRIEDCHICKEN",
  "SHOOTINGSTAR",
  "RAINYDAY",
  "PORKBUN",
  "DREAM",
  "FIGHT",
];

const GAME_USER_ID = 689919365; // 你的遊戲 ID，記得改成你的
const API_URL =
  "https://webshop.monster-strike.com.tw/api/cookie_auth/serial_code";

// ========== 主程式 ==========
let successCount = 0;
let failedCount = 0;
const results = [];

async function submitCode(code, index) {
  console.log(`📤 [${index + 1}/${couponCodes.length}] 提交序號: ${code}`);

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        accept: "application/json, text/plain, */*",
        "accept-language": "zh-TW,zh;q=0.9,en-US;q=0.8,en;q=0.7",
        "content-type": "application/json",
        "x-game-backend": "",
        "x-service-region": "tw",
      },
      referrer: "https://webshop.monster-strike.com.tw/serial-code",
      body: JSON.stringify({
        code: code,
        game_user_id: GAME_USER_ID,
      }),
      mode: "cors",
      credentials: "include",
    });

    if (response.status === 204 || response.ok) {
      console.log(`✅ [${index + 1}/${couponCodes.length}] 成功: ${code}`);
      successCount++;
      results.push({ code, success: true, status: response.status });
    } else {
      const errorText = await response.text().catch(() => "無回應內容");
      console.error(
        `❌ [${index + 1}/${couponCodes.length}] 失敗 (${
          response.status
        }): ${code} - ${errorText}`
      );
      failedCount++;
      results.push({
        code,
        success: false,
        status: response.status,
        error: errorText,
      });
    }
  } catch (error) {
    console.error(
      `❌ [${index + 1}/${couponCodes.length}] 錯誤: ${code} - ${error.message}`
    );
    failedCount++;
    results.push({ code, success: false, error: error.message });
  }
}

async function runBatch() {
  console.log(`🚀 開始批次兌換 ${couponCodes.length} 組序號...`);
  console.log(`🎮 遊戲 ID: ${GAME_USER_ID}`);
  console.log("-----------------------------------");

  for (let i = 0; i < couponCodes.length; i++) {
    await submitCode(couponCodes[i], i);

    // 每次請求間隔 1.5 秒，避免請求過快
    if (i < couponCodes.length - 1) {
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }
  }

  console.log("\n========== 兌換完成 ==========");
  console.log(`✅ 成功: ${successCount} 組`);
  console.log(`❌ 失敗: ${failedCount} 組`);
  console.log("-----------------------------------");
  console.table(results);
}

// 執行
runBatch();
