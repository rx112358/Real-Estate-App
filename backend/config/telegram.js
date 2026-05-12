export const telegramConfig = {
  
  // Custom ID Configuration
  startingId: 1000, // Properties will start from 1001
  
  botToken: process.env.TELEGRAM_BOT_TOKEN,

  // Specific Channel IDs (Sample reference)
  // Get these by forwarding a message from the channel to @JsonDumpBot
  channels: {
    owners: "-1002233445566",       // Dedicated ID for owners
    realestatebot_jp_nagar: "-1003712028861",
    realestatebot_jp_nagar_pictures: "-1003364129285",
    realestatebot_jayanagar: "-1003967211869",
    realestatebot_jayanagar_pictures: "-1003974280693",
    realestatebot_banashankari: "-1003958156174",
    realestatebot_banashankari_pictures: "-1003978803999",
    realestatebot_basavanagudi: "-1003717605182",
    realestatebot_basavanagudi_pictures: "-1003823900503",
    realestatebot_btm_layout: "-1003666571722",
    realestatebot_btm_layout_pictures: "-1003944750167",
    realestatebot_padmanabhanagar: "-1003912441249",
    realestatebot_padmanabhanagar_pictures: "-1003951319265",
    realestatebot_kumaraswamy_layout: "-1003806374599",
    realestatebot_kumaraswamy_layout_pictures: "-1003917721828",
    realestatebot_uttarahalli: "-1003933086102",
    realestatebot_uttarahalli_pictures: "-1003849229311",
    realestatebot_konanakunte: "-1003844592426",
    realestatebot_konanakunte_pictures: "-1003933104426",
    realestatebot_kanakapura_road: "-1003986037688",
    realestatebot_kanakapura_road_pictures: "-1003990781831",
    realestatebot_indiranagar: "-1003769992240",
    realestatebot_indiranagar_pictures: "-1003931445602",
    realestatebot_whitefield: "-1003937383085",
    realestatebot_whitefield_pictures: "-1003976013213",
    realestatebot_marathahalli: "-1003986191667",
    realestatebot_marathahalli_pictures: "-1003827474774",
    realestatebot_sarjapur_road: "-1003944283102",
    realestatebot_sarjapur_road_pictures: "-1003776709202",
    realestatebot_bellandur: "-1003735738956",
    realestatebot_bellandur_pictures: "-1003903793244",
    realestatebot_brookefield: "-1003704774423",
    realestatebot_brookefield_pictures: "-1003689681336",
    realestatebot_kadugodi: "-1003921392482",
    realestatebot_kadugodi_pictures: "-1003909100903",
    realestatebot_varthur: "-1003985454241",
    realestatebot_varthur_pictures: "-1003744352231",
    realestatebot_hoodi: "-1003783389776",
    realestatebot_hoodi_pictures: "-1003957285540",
    realestatebot_mahadevapura: "-1003975014091",
    realestatebot_mahadevapura_pictures: "-1003574968068",
    realestatebot_kr_puram: "-1003921211473",
    realestatebot_kr_puram_pictures: "-1003955331994",
    realestatebot_cv_raman_nagar: "-1003826922635",
    realestatebot_cv_raman_nagar_pictures: "-1003960947506",
    realestatebot_budigere: "-1003924974584",
    realestatebot_budigere_pictures: "-1003929523478",
    test_realestatebot_jp_nagar: "-1003939768441", //"-1003784974380",
    test_realestatebot_jp_nagar_pictures: "-1003909143210", // Location-specific property channel
    global_pics: "-1005544332211"    // Unified or specific picture channel
  },

  homeChannelPrefix: process.env.TELEGRAM_HOME_CHANNEL_PREFIX || 'realestatebot_',
  ownerChannel: process.env.TELEGRAM_OWNER_CHANNEL || 'realestatebot_owners',
  picturesChannelSuffix: process.env.TELEGRAM_PICTURES_CHANNEL_SUFFIX || '_pictures',
  maxPicturesPerHome: 20,
  maxDailyStorageGB: 1
};
