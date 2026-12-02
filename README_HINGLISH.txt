TEMPMAIL TELEGRAM BOT - NETLIFY SETUP

1. ZIP extract karo.
2. https://app.netlify.com par login karo.
3. Project ko GitHub par upload karke Netlify mein "Add new project > Import from Git" se deploy karo. (Ya Netlify ka manual deploy use karo.)
4. Netlify Dashboard > Site configuration > Environment variables mein ye variables add karo:
   BOT_TOKEN = BotFather ka token
   WEBHOOK_SECRET = ek lambi random secret string
5. Save karke site redeploy karo.
6. Apni Netlify site URL note karo, example https://YOUR-SITE.netlify.app

WEBHOOK SET KARNA:
Browser mein ye URL kholo; placeholders ko apni values se replace karo:
https://api.telegram.org/botYOUR_BOT_TOKEN/setWebhook?url=https://YOUR-SITE.netlify.app/.netlify/functions/telegram&secret_token=YOUR_WEBHOOK_SECRET

Telegram response {"ok":true,"result":true} aaye to webhook set ho gaya.
Token private rakho. Is URL ko kisi ke saath share mat karna, kyunki ismein bot token hota hai.

TEST:
Telegram bot open karo aur /start bhejo. Phir Generate Email ya Random Email button dabao.

IMPORTANT:
- Ye project sirf supplied API ka email-generation endpoint use karta hai.
- API ka exact response format verify nahi hua; agar email detect na ho to bot raw API response ka limited part dikhayega.
- Inbox/OTP read, refresh aur delete features included nahi hain, kyunki unke endpoints confirm nahi hain.
- API owner kabhi bhi service band kar sakta hai.
- Temporary email ko banking, personal ya sensitive accounts ke liye use na karo.

TROUBLESHOOTING:
- Function check: https://YOUR-SITE.netlify.app/.netlify/functions/telegram
  Is par "TempMail Telegram webhook is running." aana chahiye.
- Logs: Netlify Dashboard > Functions > telegram.
