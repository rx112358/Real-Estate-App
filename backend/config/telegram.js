export const telegramConfig = {
  
  // Custom ID Configuration
  startingId: 1000, // Properties will start from 1001
  
  botToken: process.env.TELEGRAM_BOT_TOKEN,

  // Specific Channel IDs (Sample reference)
  // Get these by forwarding a message from the channel to @JsonDumpBot
  channels: {
    owners: "-1002233445566",       // Dedicated ID for owners
    realestatebot_jp_nagar: "-1003939768441", //"-1003784974380",
    realestatebot_jp_nagar_pictures: "-1003909143210", // Location-specific property channel
    global_pics: "-1005544332211"    // Unified or specific picture channel
  },

  homeChannelPrefix: process.env.TELEGRAM_HOME_CHANNEL_PREFIX || 'realestatebot_',
  ownerChannel: process.env.TELEGRAM_OWNER_CHANNEL || 'realestatebot_owners',
  picturesChannelSuffix: process.env.TELEGRAM_PICTURES_CHANNEL_SUFFIX || '_pictures',
  maxPicturesPerHome: 20,
  maxDailyStorageGB: 1
};
