// words we listen for when the user answers by voice (used by the confirm card and by delete)
export const YES_WORDS = ['haan', 'han', 'haa', 'ha', 'yes', 'yeah', 'yep', 'save', 'sahi', 'theek',
  'thik', 'ok', 'okay', 'ji', 'हाँ', 'हां', 'हा', 'सेव', 'सही', 'ठीक', 'जी']
export const NO_WORDS = ['nahi', 'nahin', 'no', 'cancel', 'mat', 'नहीं', 'नही', 'रद्द', 'कैंसिल', 'मत']
// the labourer may say "mila" (received) instead of "yes"
export const RECEIVED_WORDS = ['mila', 'mile', 'mil', 'received', 'got', 'correct', 'मिला', 'मिले', 'मिल', 'मिली']
export const EACH_WORDS = ['har', 'each', 'every', 'per', 'हर', 'प्रत्येक', 'हरेक']
export const TOTAL_WORDS = ['total', 'sabka', 'sab', 'kul', 'poora', 'pura', 'टोटल', 'सबका', 'सब',
  'कुल', 'पूरा']

// does the spoken sentence contain any of these words?
export const hasWord = (sentence, words) =>
  sentence.toLowerCase().split(/[\s,.!?।]+/).some((word) => words.includes(word))

// "sorry, what did you say?": the user wants the last spoken words again
const REPEAT = /repeat|say (that )?again|what did you say|sorry|pardon|dobara|dubara|phir se|fir se|kya kaha|kya bola|samajh nahi|samjh nahi|दोबारा|फिर से|क्या कहा|क्या बोला|रिपीट|सॉरी|समझ नहीं|समझ में नहीं/i
export const isRepeat = (sentence) => REPEAT.test(sentence)
