// every word shown on the screen, in both languages
// the screen picks TEXT[language]; some entries are small functions that fill in values
// pictures for expense types and crops, so farmers can understand without reading
export const CATEGORY_ICON = { Labour: '🧑‍🌾', Fertiliser: '🧪', Seed: '🌱', Irrigation: '💧', Spray: '🧴', Tractor: '🚜', Other: '🧾' }
export const CROP_ICON = {
  Tomato: '🍅', Onion: '🧅', Wheat: '🌾', Potato: '🥔', Paddy: '🌾', Chilli: '🌶️', Okra: '🌿', Brinjal: '🍆',
  Cauliflower: '🥦', Cabbage: '🥬', Peas: '🌱', Garlic: '🧄', Ginger: '🌿', Carrot: '🥕', Cucumber: '🥒',
  Sugarcane: '🌾', Cotton: '🌿', Mustard: '🌼', Maize: '🌽', Soybean: '🌱', Groundnut: '🥜', Banana: '🍌', Karela: '🥒',
}
export const catIcon = (name) => CATEGORY_ICON[name] ?? '🧾'
export const cropIcon = (name) => CROP_ICON[name] ?? '🌿'

// Hindi names for the crops and expense types the parser knows
const CATEGORY_HI = { Labour: 'मज़दूरी', Fertiliser: 'खाद', Seed: 'बीज', Irrigation: 'सिंचाई', Spray: 'दवा छिड़काव', Tractor: 'ट्रैक्टर', Other: 'अन्य' }
const CROP_HI = {
  Tomato: 'टमाटर', Onion: 'प्याज', Wheat: 'गेहूं', Potato: 'आलू', Paddy: 'धान', Chilli: 'मिर्च', Okra: 'भिंडी',
  Brinjal: 'बैंगन', Cauliflower: 'गोभी', Cabbage: 'पत्तागोभी', Peas: 'मटर', Garlic: 'लहसुन', Ginger: 'अदरक',
  Carrot: 'गाजर', Cucumber: 'खीरा', Sugarcane: 'गन्ना', Cotton: 'कपास', Mustard: 'सरसों', Maize: 'मक्का',
  Soybean: 'सोयाबीन', Groundnut: 'मूंगफली', Banana: 'केला', Karela: 'करेला',
}
const catHi = (name) => CATEGORY_HI[name] ?? name
const cropHi = (name) => CROP_HI[name] ?? name

export const TEXT = {
  'hi-IN': {
    catName: catHi,
    cropName: cropHi,
    // header and top panel
    badge: 'बोलकर लिखिए · हिंदी + English',
    diaryBanner: 'आपके खेत की डायरी',
    heroProfit: 'इस सीज़न का मुनाफा',
    heroLoss: 'इस सीज़न का नुकसान',
    heroEyebrowEmpty: 'आपकी खेत की डायरी',
    heroEmpty: 'अपना पहला खर्चा बोलकर शुरू कीजिए',
    heroSales: 'बिक्री',
    heroSpent: 'खर्चा',
    heroDue: 'देना बाकी',
    seasonBanner: 'सीज़न का पूरा हिसाब',
    labourBanner: 'मज़दूर की मेहनत, सबका भरोसा',
    headline: 'बोलिए, खर्चा लिख जाएगा',
    intro: 'मज़दूर, खाद, बीज या दवा: बस एक वाक्य बोलिए। हिसाब फसल के नाम से जुड़ जाएगा।',
    typeLabel: 'या यहाँ लिखिए',
    typePlaceholder: 'या यहाँ लिखिए',
    next: 'आगे',
    steps: ['बोलिए', 'सुनिए', 'सेव हो गया'],
    tryHint: 'माइक नहीं है? किसी वाक्य पर दबाइए:',
    nextTitle: 'आगे क्या करें',
    nextEmpty: 'पहला खर्चा बोलकर शुरू कीजिए।',
    advice: (s, r, cat) => {
      const out = []
      if (s.budget > 0) out.push(s.budgetLeft < 0 ? ['⚠️', `बजट से ${r(-s.budgetLeft)} ज्यादा खर्चा हुआ। अब नया खर्चा सोच-समझकर कीजिए।`] : ['👛', `बजट में ${r(s.budgetLeft)} बचे हैं।`])
      if (s.dues > 0) out.push(['🤝', `${r(s.dues)} देना बाकी है। समय पर चुका दीजिए।`])
      if (cat) out.push(['💸', `सबसे ज्यादा खर्चा ${cat.name} पर हुआ: ${r(cat.total)}।`])
      if (s.sales > 0) out.push(s.profit >= 0 ? ['📈', `अब तक ${r(s.profit)} मुनाफा है।`] : ['📉', `अभी ${r(-s.profit)} नुकसान है। बिक्री बोलकर जोड़ते रहिए।`])
      else if (s.investment > 0) out.push(['💰', 'फसल बिकते ही बिक्री बोलकर जोड़िए।'])
      return out.slice(0, 4)
    },
    tilesTitle: 'जल्दी करें',
    heroTag: 'मुफ़्त · बोलकर खेत का हिसाब',
    heroBudgetLeft: 'बजट में बचा',
    backHome: '← वापस',
    reportTitle: 'सीजन की रिपोर्ट',
    online: '🟢 ऑनलाइन',
    offline: '🔴 इंटरनेट नहीं है। अभी सेव करने के लिए इंटरनेट चाहिए',
    heroBudgetOver: 'बजट से ज्यादा खर्चा',
    cropsTitle: 'आपकी फसलें',
    tileHint: 'बोलिए:',
    tiles: [
      { icon: '🎤', title: 'बोलकर हिसाब जोड़ें', sub: 'Speak and record', action: 'speak', example: 'टमाटर में 15 मजदूर, 700 रुपये हर एक, 10000 एडवांस' },
      { icon: '👛', title: 'मेरा खर्च', sub: 'My expenses', action: 'expenses', example: '' },
      { icon: '👥', title: 'मजदूरों का हिसाब', sub: 'Labour payments', action: 'labour', example: '' },
      { icon: '📊', title: 'सीजन का हिसाब', sub: 'Season analysis', action: 'season', example: '' },
    ],
    // microphone
    micStart: 'बोलना शुरू करें',
    micStop: 'सुनना बंद करें',
    tapToSpeak: 'दबाइए और बोलिए',
    listening: 'सुन रहे हैं… पूरा बोलकर बटन फिर दबाइए',
    noVoice: 'इस ब्राउज़र में आवाज़ नहीं चलती। Chrome खोलिए या लिखिए।',
    voiceErrors: {
      'not-allowed': 'माइक की अनुमति दीजिए।',
      'no-speech': 'कुछ सुनाई नहीं दिया। फिर बोलिए।',
      network: 'आवाज़ के लिए इंटरनेट चाहिए। आप लिख भी सकते हैं।',
      other: 'आवाज़ समझ नहीं आई। फिर बोलिए।',
    },
    // confirm card
    confirmTitle: 'क्या यह सही है?',
    askEachOrTotal: (money, count) => `${money} हर एक के हैं, या ${count} के कुल?`,
    eachButton: (total) => `हर एक के: कुल ${total}`,
    totalButton: (money, one) => `सबके कुल: ${money} (हर एक लगभग ${one})`,
    crop: 'फसल',
    askCrop: 'कौन सी फसल? नाम लिखिए।',
    category: 'खर्चा किस चीज़ का',
    quantity: 'कितने',
    rate: 'हर एक (₹)',
    amount: 'कुल खर्चा (₹)',
    askAmount: 'कितने रुपये? रकम लिखिए।',
    advanceLabel: 'एडवांस दिया (₹), अगर दिया हो',
    balanceDue: 'बाकी देना है',
    paidExtra: 'ज़्यादा दिया है',
    save: 'हाँ, सेव करें',
    cancel: 'रद्द करें',
    // saved money
    summary: 'सारांश',
    totalSpend: 'कुल खर्चा',
    cropCount: 'फसलें',
    topCrop: 'सबसे ज़्यादा खर्चा',
    cropWise: 'फसल का हिसाब',
    empty: 'अभी कोई खर्चा नहीं।',
    recent: 'हाल के खर्चे',
    advanceLine: (paid, left) => `एडवांस ${paid} · बाकी ${left}`,
    // messages and answers
    noServer: 'सर्वर से जुड़ नहीं पाया।',
    notUnderstood: 'समझ नहीं आया। फिर कोशिश कीजिए।',
    saved: 'खर्चा सेव हो गया ✓   गलत हो तो बोलिए: "आखिरी एंट्री हटाओ"',
    saveFailed: 'सेव नहीं हुआ। फिर कोशिश कीजिए।',
    answerTitle: (crop) => `${crop ? cropHi(crop) : 'सभी फसलों'} पर कुल खर्चा`,
    // spoken after a complete sentence is saved at once
    spokenSavedFull: (total, left) => `कुल ${total} रुपये। ${left !== null ? `आपको ${left} रुपये और देने हैं। ` : ''}खर्चा सेव हो गया।`,
    // season budget
    budgetTitle: 'इस सीज़न का बजट',
    budgetSpent: 'अब तक खर्चा',
    budgetLeft: 'बचा हुआ',
    budgetOverBy: 'बजट से ज़्यादा',
    budgetOver: 'बजट से ज़्यादा खर्चा हो गया है',
    budgetHint: 'बोलिए: "मेरा बजट 5 लाख है"',
    // answer by voice on the confirm card
    voiceAnswer: 'दबाइए और जवाब बोलिए',
    voiceListening: 'सुन रहे हैं… जवाब बोलिए',
    voiceHintAsk: 'बोलिए: "हर एक" या "कुल"',
    voiceHintSave: 'बोलिए: "हाँ, सेव करो" या "रद्द करो"',
    voiceRepeatAsk: 'हर एक के हैं या सब मिलाकर? बोलिए।',
    voiceRepeatSave: 'हाँ या कैंसिल बोलिए।',
    voiceNeedInfo: 'पहले फसल और रकम भरिए।',
    voiceNoAmount: 'रकम समझ नहीं आई। रुपये बोलिए।',
    repeatButton: 'दोबारा सुनिए',
    spokenSaved: 'खर्चा सेव हो गया',
    spokenCancelled: 'कैंसिल कर दिया',
    // delete an entry
    deleteButton: 'हटाइए',
    deleteSure: 'क्या आप परमानेंटली डिलीट करना चाहते हैं? हाँ या नहीं?',
    deleteYes: 'हाँ, हटाइए',
    deleteNo: 'नहीं',
    deleteHint: 'बोलिए: "आखिरी एंट्री हटाओ"',
    deleteAsk: (crop, amount) => `क्या आप यह एंट्री परमानेंटली डिलीट करना चाहते हैं? ${cropHi(crop)}, ${amount} रुपये। हाँ या नहीं?`,
    spokenDeleted: 'एंट्री डिलीट हो गई',
    spokenNoEntry: 'अभी कोई एंट्री नहीं है',
    deleteFailed: 'हट नहीं पाया। फिर कोशिश कीजिए।',
    // season summary
    summaryTitle: 'सीज़न का सारांश',
    sumInvestment: 'कुल लागत',
    sumSales: 'बिक्री से मिला',
    sumProfit: 'मुनाफा',
    sumLoss: 'नुकसान',
    sumNoSales: 'अभी कोई बिक्री नहीं। बोलिए: "टमाटर 50000 में बेचा"',
    sumBudgetLeft: 'बजट में बचा',
    sumDues: 'अभी देना बाकी',
    sumWhere: 'पैसा कहाँ गया',
    sumSalesList: 'हाल की बिक्री',
    sumSpeakHint: 'बोलिए: "सीज़न का सारांश बताओ"',
    summarySpeak: (s) => {
      const gain = s.profit >= 0
      const base = `कुल लागत ${s.investment} रुपये।`
      const sale = s.sales > 0
        ? ` बिक्री ${s.sales} रुपये। ${gain ? 'मुनाफा' : 'नुकसान'} ${Math.abs(s.profit)} रुपये, यानी ${Math.abs(s.profitPercent)} प्रतिशत।`
        : ' अभी कोई बिक्री नहीं है।'
      const left = s.budget > 0 ? ` बजट में ${s.budgetLeft} रुपये बचे।` : ''
      return base + sale + left
    },
    // sales by voice
    saleTitle: 'यह बिक्री जोड़ें?',
    saleCrop: 'फसल',
    saleAmount: 'बिक्री से मिला (₹)',
    saleAsk: (crop, amount) => `${cropHi(crop)} की बिक्री ${amount} रुपये। सेव करूँ या कैंसिल?`,
    saleSavedFull: (crop, amount) => `${cropHi(crop)} की बिक्री ${amount} रुपये सेव हो गई।`,
    saleNeed: 'फसल और रकम बोलिए, जैसे: टमाटर 50000 रुपये में बेचा',
    saleSaved: 'बिक्री सेव हो गई',
    saleFailed: 'बिक्री सेव नहीं हुई। फिर कोशिश कीजिए।',
    saleHint: 'बोलिए: "टमाटर 50000 में बेचा"',
    // labourer's spoken confirmation
    labourButton: 'मज़दूर से आवाज़ में पूछिए',
    labourListening: 'मज़दूर का जवाब सुन रहे हैं…',
    labourAsk: (money) => `क्या आपको ${money} रुपये मिले हैं? हाँ या नहीं?`,
    labourYes: 'धन्यवाद। आपका जवाब, हाँ, दर्ज हो गया।',
    labourNo: 'ठीक है। आपका जवाब, नहीं, दर्ज हो गया।',
    labourAgain: 'हाँ या नहीं बोलिए।',
    labourYesBadge: '✓ मज़दूर ने आवाज़ में कहा: मिला',
    labourNoBadge: '✗ मज़दूर ने कहा: नहीं मिला',
    labourFailed: 'जवाब सेव नहीं हुआ। फिर कोशिश कीजिए।',
    // demo data
    demoButton: 'डेमो डेटा डालिए (पुराना डेटा हट जाएगा)',
    demoDone: 'डेमो डेटा जुड़ गया ✓',
  },

  'en-IN': {
    catName: (name) => name,
    cropName: (name) => name,
    diaryBanner: 'Your farm diary',
    heroProfit: 'This season · profit',
    heroLoss: 'This season · loss',
    heroEyebrowEmpty: 'Your farm diary',
    heroEmpty: 'Say your first expense to start',
    heroSales: 'Sales',
    heroSpent: 'Spent',
    heroDue: 'To pay',
    seasonBanner: 'Your whole season at a glance',
    labourBanner: 'Labourer\'s work, everyone\'s trust',
    nextTitle: 'What to do next',
    nextEmpty: 'Say your first expense to begin.',
    advice: (s, r, cat) => {
      const out = []
      if (s.budget > 0) out.push(s.budgetLeft < 0 ? ['⚠️', `You are ${r(-s.budgetLeft)} over budget. Spend carefully from now.`] : ['👛', `${r(s.budgetLeft)} left in your budget.`])
      if (s.dues > 0) out.push(['🤝', `${r(s.dues)} is still to be paid. Pay on time.`])
      if (cat) out.push(['💸', `Most money went to ${cat.name}: ${r(cat.total)}.`])
      if (s.sales > 0) out.push(s.profit >= 0 ? ['📈', `Profit so far: ${r(s.profit)}.`] : ['📉', `Loss for now: ${r(-s.profit)}. Keep adding your sales.`])
      else if (s.investment > 0) out.push(['💰', 'When the crop sells, say the sale to add it.'])
      return out.slice(0, 4)
    },
    tilesTitle: 'Quick actions',
    heroTag: 'FREE · Voice farm diary',
    heroBudgetLeft: 'Budget left',
    backHome: '← Back',
    reportTitle: 'Season report',
    online: '🟢 Online',
    offline: '🔴 No internet. Saving needs internet right now',
    heroBudgetOver: 'Over budget by',
    cropsTitle: 'Your crops',
    tileHint: 'Say:',
    tiles: [
      { icon: '🎤', title: 'Speak and record', sub: 'बोलकर हिसाब जोड़ें', action: 'speak', example: '15 labour in tomato, 700 rupees each, advance 10000' },
      { icon: '👛', title: 'My expenses', sub: 'मेरा खर्च', action: 'expenses', example: '' },
      { icon: '👥', title: 'Labour payments', sub: 'मजदूरों का हिसाब', action: 'labour', example: '' },
      { icon: '📊', title: 'Season analysis', sub: 'सीजन का हिसाब', action: 'season', example: '' },
    ],
    spokenSavedFull: (total, left) => `Total ${total} rupees. ${left !== null ? `You need to pay ${left} rupees more. ` : ''}Expense saved.`,
    saleSavedFull: (crop, amount) => `Sale of ${crop}, ${amount} rupees, saved.`,
    budgetOverBy: 'Over budget by',
    badge: 'Voice-first · हिंदी + English',
    headline: 'Speak your expenses. Know your crop cost.',
    intro: 'Labour, fertiliser, seed or spray: say one sentence and it is added to that crop.',
    typeLabel: 'Or type here',
    typePlaceholder: 'Or type here',
    next: 'Next',
    steps: ['Speak', 'Listen', 'Saved'],
    tryHint: 'No mic? Click a sentence to try:',
    micStart: 'Start speaking',
    micStop: 'Stop listening',
    tapToSpeak: 'Tap and speak',
    listening: 'Listening… tap the button again when you finish',
    noVoice: 'This browser has no voice input. Open Chrome or type instead.',
    voiceErrors: {
      'not-allowed': 'Please allow the microphone.',
      'no-speech': 'Nothing was heard. Please speak again.',
      network: 'Voice needs internet. You can also type.',
      other: 'Could not hear that. Please speak again.',
    },
    confirmTitle: 'Is this correct?',
    askEachOrTotal: (money, count) => `Is ${money} for each one, or the total for ${count}?`,
    eachButton: (total) => `For each: total ${total}`,
    totalButton: (money, one) => `Total for all: ${money} (about ${one} each)`,
    crop: 'Crop',
    askCrop: 'Which crop? Type the name.',
    category: 'Expense type',
    quantity: 'Count',
    rate: 'Each (₹)',
    amount: 'Total cost (₹)',
    askAmount: 'How many rupees? Type the amount.',
    advanceLabel: 'Advance paid (₹), if any',
    balanceDue: 'Balance to pay',
    paidExtra: 'Paid extra',
    save: 'Yes, save',
    cancel: 'Cancel',
    summary: 'Summary',
    totalSpend: 'Total spend',
    cropCount: 'Crops',
    topCrop: 'Highest cost crop',
    cropWise: 'Cost by crop',
    empty: 'No expenses yet.',
    recent: 'Recent expenses',
    advanceLine: (paid, left) => `Advance ${paid} · Balance ${left}`,
    noServer: 'Could not connect to the server.',
    notUnderstood: 'Could not understand. Please try again.',
    saved: 'Expense saved ✓   Wrong? Say: "delete the last entry"',
    saveFailed: 'Not saved. Please try again.',
    answerTitle: (crop) => `Total spent on ${crop ?? 'all crops'}`,
    budgetTitle: 'Season budget',
    budgetSpent: 'Spent so far',
    budgetLeft: 'Left',
    budgetOver: 'You have spent more than the budget',
    budgetHint: 'Say: "Budget for this season is 1.3 lakh"',
    voiceAnswer: 'Tap and say your answer',
    voiceListening: 'Listening… say your answer',
    voiceHintAsk: 'Say: "Each" or "Total"',
    voiceHintSave: 'Say: "Yes, save" or "Cancel"',
    voiceRepeatAsk: 'Is it for each one or the total? Please say.',
    voiceRepeatSave: 'Please say yes or cancel.',
    voiceNeedInfo: 'Please fill in the crop and amount first.',
    voiceNoAmount: 'I did not get the amount. Please say the rupees.',
    repeatButton: 'Repeat',
    spokenSaved: 'Expense saved',
    spokenCancelled: 'Cancelled',
    deleteButton: 'Delete',
    deleteSure: 'Delete for sure?',
    deleteYes: 'Yes, delete',
    deleteNo: 'No',
    deleteHint: 'Say: "Delete the last entry"',
    deleteAsk: (crop, amount) => `Do you want to delete this entry permanently? ${crop}, ${amount} rupees. Yes or no?`,
    spokenDeleted: 'Entry deleted',
    spokenNoEntry: 'There are no entries yet',
    deleteFailed: 'Could not delete. Please try again.',
    summaryTitle: 'Season summary',
    sumInvestment: 'Total investment',
    sumSales: 'Sales received',
    sumProfit: 'Profit',
    sumLoss: 'Loss',
    sumNoSales: 'No sales yet. Say: "Sold tomato for 50000 rupees"',
    sumBudgetLeft: 'Left from budget',
    sumDues: 'Still to pay',
    sumWhere: 'Where the money went',
    sumSalesList: 'Recent sales',
    sumSpeakHint: 'Say: "Tell me the season summary"',
    summarySpeak: (s) => {
      const gain = s.profit >= 0
      const base = `Total investment is ${s.investment} rupees.`
      const sale = s.sales > 0
        ? ` Sales are ${s.sales} rupees. ${gain ? 'Profit' : 'Loss'} is ${Math.abs(s.profit)} rupees, that is ${Math.abs(s.profitPercent)} percent.`
        : ' There are no sales yet.'
      const left = s.budget > 0 ? ` ${s.budgetLeft} rupees are left from the budget.` : ''
      return base + sale + left
    },
    saleTitle: 'Add this sale?',
    saleCrop: 'Crop',
    saleAmount: 'Money received (₹)',
    saleAsk: (crop, amount) => `Sale of ${crop}: ${amount} rupees. Save or cancel?`,
    saleNeed: 'Please say the crop and amount, for example: sold tomato for 50000 rupees',
    saleSaved: 'Sale saved',
    saleFailed: 'Sale not saved. Please try again.',
    saleHint: 'Say: "Sold tomato for 50000 rupees"',
    labourButton: 'Ask the labourer by voice',
    labourListening: 'Listening to the labourer…',
    labourAsk: (money) => `Did you receive ${money} rupees? Yes or no?`,
    labourYes: 'Thank you. Your answer, yes, is recorded.',
    labourNo: 'Okay. Your answer, no, is recorded.',
    labourAgain: 'Please say yes or no.',
    labourYesBadge: '✓ Labourer said by voice: received',
    labourNoBadge: '✗ Labourer said: not received',
    labourFailed: 'Could not save the answer. Please try again.',
    demoButton: 'Load demo data (to try the app)',
    demoDone: 'Demo data added ✓',
  },
}
