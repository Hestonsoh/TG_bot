// index.js
import 'dotenv/config';
import { Telegraf, Markup } from 'telegraf';

if (!process.env.BOT_TOKEN) {
  console.error('Missing BOT_TOKEN env var');
  process.exit(1);
}

const bot = new Telegraf(process.env.BOT_TOKEN);

// --- On-screen reply keyboard (always visible menu) ---
const mainMenu = Markup.keyboard([
  ['📦 Products', 'ℹ️ About'],
  ['🧑‍💻 Support'],
]).resize();

// Inline keyboard (buttons under messages)
const productsInline = Markup.inlineKeyboard([
  [Markup.button.url('Visit Store', 'https://example.com')],
  [Markup.button.callback('See Featured', 'FEATURED')]
]);

// --- Handlers ---
bot.start(async (ctx) => {
  const name = ctx.from?.first_name || 'there';
  // Payload from deep link: t.me/YourBot?start=<payload>
  const payload = ctx.startPayload || ctx.message?.text?.split(' ')[1] || '';

  await ctx.reply(
    `Welcome, ${name}! 🙌\nUse the menu below to get started.`,
    mainMenu
  );

  if (payload) {
    await ctx.reply(`I see you came via: "${payload}"`);
    if (payload === 'promo123') {
      await ctx.reply('🎁 Promo unlocked: 10% off your first order!');
    }
  }
});

bot.command('menu', (ctx) => ctx.reply('Here’s the menu:', mainMenu));

bot.command('help', (ctx) =>
  ctx.reply(
    `Commands:\n` +
    `/start - Start the bot\n` +
    `/menu - Show menu\n` +
    `/help - This help\n\n` +
    `Deep link example: https://t.me/${ctx.me}?start=promo123`
  )
);

bot.hears('📦 Products', (ctx) => ctx.reply('Our products:', productsInline));
bot.hears('ℹ️ About', (ctx) => ctx.reply('We are a demo shop bot built with Telegraf.'));
bot.hears('🧑‍💻 Support', (ctx) => ctx.reply('Contact support: support@example.com'));

bot.on('callback_query', async (ctx) => {
  if (ctx.callbackQuery.data === 'FEATURED') {
    await ctx.answerCbQuery();
    await ctx.reply('⭐ Featured: Pro Plan, Starter Kit, Gift Card');
  }
});

bot.on('message', (ctx) => ctx.reply('Use the menu or /help for options.', mainMenu));

// --- Launch the bot (long polling) ---
(async () => {
  // Visible in Telegram’s menu button
  await bot.telegram.setMyCommands([
    { command: 'start', description: 'Start the bot' },
    { command: 'menu', description: 'Show menu' },
    { command: 'help', description: 'How to use this bot' }
  ]);
  await bot.telegram.setMyDescription('A simple bot with welcome message, menu, and deep links.');
  await bot.telegram.setMyShortDescription('Demo shop helper bot');

  await bot.launch();
  console.log('Bot is running with long polling');
})();

// Graceful stop
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
