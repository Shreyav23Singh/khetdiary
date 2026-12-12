package com.Khetdiary.service; // folder (package) this class belongs to

import com.Khetdiary.dto.ParseResult; // our output class
import java.io.IOException; // error while reading a file
import java.io.InputStream; // reads a file as bytes
import java.io.InputStreamReader; // turns bytes into text
import java.io.UncheckedIOException; // file error that needs no "throws"
import java.nio.charset.StandardCharsets; // gives us UTF-8
import java.text.Normalizer; // makes same-looking letters identical
import java.util.ArrayList; // list that can grow
import java.util.Arrays; // helper methods for arrays
import java.util.HashMap; // key-value store, no fixed order
import java.util.LinkedHashMap; // key-value store that keeps order
import java.util.List; // list type
import java.util.Map; // key-value type
import java.util.Properties; // reads "key=value" files
import org.springframework.stereotype.Service; // needed for @Service

@Service // Spring creates one object of this class and gives it to the controller
public class ParserService {
    // language files to read: en.properties and hi.properties
    private static final List<String> LANGUAGES = List.of("en", "hi");

    // helper words used to guess an unknown crop
    private static final List<String> IN_WORDS = List.of("mein", "में");
    private static final List<String> OF_WORDS = List.of("ke", "ki", "के", "की");
    private static final List<String> AFTER_OF_WORDS = List.of(
            "liye", "khet", "fasal", "beej", "लिए", "खेत", "फसल", "बीज");
    private static final List<String> NOT_CROPS = List.of(
            "khet", "fasal", "is", "us", "aaj", "kal", "bazaar", "dukaan",
            "खेत", "फसल", "इस", "उस", "आज", "कल", "बाजार", "दुकान",
            "sab", "faslon", "सब", "सभी", "फसलों");
    // words allowed between "advance" and its amount: "advance maine diya 3000"
    private static final List<String> ADVANCE_FILLERS = List.of(
            "diya", "diye", "de", "diya.", "kiya", "mein", "me", "ke", "ka", "of", "was", "is",
            "as", "maine", "दिया", "दिए", "दे", "किया", "में", "के", "का", "मैंने",
            "a", "an", "the", "i", "already", "paid", "gave", "given", "have",
            "kuch", "कुछ");

    // example: "Okra" -> [okra, bhindi]
    private final Map<String, List<String>> crops = new LinkedHashMap<>();
    // example: "Spray" -> [spray, dawai]
    private final Map<String, List<String>> categories = new LinkedHashMap<>();
    // everything else: units, rupee, each, number.1 ...
    private final Map<String, List<String>> otherWords = new HashMap<>();

    // constructor: runs once when the app starts
    public ParserService() {
        // add categories in this order; the first match wins
        for (String name : List.of("Labour", "Fertiliser", "Seed",
                "Irrigation", "Spray", "Tractor")) {
            categories.put(name, new ArrayList<>()); // empty word list for now
        }
        LANGUAGES.forEach(this::load); // call load("en"), then load("hi")
    }

    // reads one language file
    private void load(String code) {
        String path = "/languages/" + code + ".properties"; // file location
        // open the file; Java closes it automatically after this block
        try (InputStream in = getClass().getResourceAsStream(path)) {
            if (in == null) { // file was not found
                throw new IllegalStateException("Missing language file " + path);
            }
            Properties file = new Properties(); // holds all key=value lines
            file.load(new InputStreamReader(in, StandardCharsets.UTF_8)); // UTF-8 reads Hindi
            for (String key : file.stringPropertyNames()) { // each key, e.g. crop.Okra
                // value "bhindi,..." becomes a list of clean words
                List<String> words = split(clean(file.getProperty(key)));
                if (key.startsWith("crop.")) {
                    addWords(crops, key.substring(5), words); // remove "crop."
                } else if (key.startsWith("category.")) {
                    addWords(categories, key.substring(9), words); // remove "category."
                } else {
                    addWords(otherWords, key, words); // units, rupee, each, numbers
                }
            }
        } catch (IOException e) { // reading failed
            throw new UncheckedIOException(e); // stop the app and show the error
        }
    }

    // adds words under a name; English and Hindi words join the same list
    private void addWords(Map<String, List<String>> map, String name, List<String> words) {
        // create the list if it is missing, then add all words
        map.computeIfAbsent(name, k -> new ArrayList<>()).addAll(words);
    }

    // makes text easy to compare
    private String clean(String text) {
        return Normalizer.normalize(text.toLowerCase(), Normalizer.Form.NFD) // small letters, split letters
                .replace("\u093C", "") // remove the Hindi dot (nukta)
                .replaceAll("(?<=\\d),(?=\\d)", "") // 1,200 becomes 1200
                // the browser may write "paanch sau chaar" as "₹500 ₹4": join to ₹504
                .replaceAll("₹ ?([1-9]\\d*)00 ₹ ?([1-9])(?!\\d)", "₹$10$2")
                .replaceAll("₹ ?([1-9]\\d*)00 ₹ ?([1-9]\\d)(?!\\d)", "₹$1$2")
                .replace("₹", " ₹ ") // ₹500 becomes ₹ 500
                .replaceAll("(?<=\\d)-(?=\\d)", " ") // 500-500 becomes 500 500
                // "ek ek" or "ek-ek" means "each one", so write it as "har"
                .replaceAll("(?<!\\S)(एक[- ]एक|ek[- ]ek)(?!\\S)|प्रत्येक|हरेक", "हर")
                // join two-word crop names: "patta gobhi" becomes "pattagobhi"
                .replaceAll("(patta|band|phool|phul|पत्ता|बंद|फूल|cauli|lady) +(?=gobhi|gobi|गोभी|flower|finger)", "$1");
    }

    // breaks a sentence into words
    private List<String> split(String text) {
        return Arrays.stream(text.split("[\\s,;!?।]+")) // cut at spaces and punctuation
                .map(word -> word.replaceAll("\\.+$", "")) // remove full stop at the end
                .filter(word -> !word.isEmpty()) // skip empty pieces
                .toList(); // collect into a list
    }

    // finds which crop or category is in the sentence
    private String find(Map<String, List<String>> map, List<String> words) {
        for (var entry : map.entrySet()) { // each name with its word list
            for (String word : words) { // each word of the sentence
                // does this word start with any word in the list?
                if (entry.getValue().stream().anyMatch(word::startsWith)) {
                    return entry.getKey(); // found: return the name, e.g. Okra
                }
            }
        }
        return null; // nothing matched
    }

    // turns "500" or "teen" into a number; null if it is not a number
    private Double readNumber(String word) {
        if (word.matches("\\d+(\\.\\d+)?")) { // digits, with optional decimal
            return Double.valueOf(word); // text "500" becomes 500.0
        }
        for (var entry : otherWords.entrySet()) { // number.1, number.2, number.1.5 ...
            if (entry.getKey().startsWith("number.") && entry.getValue().contains(word)) {
                return Double.valueOf(entry.getKey().substring(7)); // e.g. "teen" gives 3.0
            }
        }
        return null; // not a number
    }

    // 100 for "sau", 1000 for "hazaar", 100000 for "lakh"; null for other words
    private Double readMultiplier(String word) {
        for (var entry : otherWords.entrySet()) {
            if (entry.getKey().startsWith("multiplier.") && entry.getValue().contains(word)) {
                return Double.valueOf(entry.getKey().substring(11)); // text after "multiplier."
            }
        }
        return null;
    }

    // joins spoken numbers: "ek hazaar do sau" becomes "1200"
    private List<String> joinNumbers(List<String> words) {
        List<String> result = new ArrayList<>();
        int i = 0;
        while (i < words.size()) {
            double sum = 0; // value built so far
            double last = Double.MAX_VALUE; // last multiplier used; the next must be smaller
            int j = i; // position we are reading
            while (j < words.size()) {
                Double number = readNumber(words.get(j));
                int at = number == null ? j : j + 1; // where "sau" should be
                Double multiplier = at < words.size() ? readMultiplier(words.get(at)) : null;
                if (multiplier == null || multiplier >= last) {
                    break; // the big number has ended
                }
                sum += (number == null ? 1 : number) * multiplier; // "hazaar" alone is 1000
                last = multiplier;
                j = at + 1; // jump past the words we used
            }
            if (j == i) { // no big number here: keep the word
                result.add(words.get(i));
                i++;
                continue;
            }
            // a smaller ending, like the 50 in "do sau 50"
            Double rest = j < words.size() ? readNumber(words.get(j)) : null;
            String afterRest = j + 1 < words.size() ? words.get(j + 1) : "";
            if (rest != null && rest < last && !isType(afterRest, "units")
                    && readMultiplier(afterRest) == null) {
                sum += rest;
                j++;
            }
            result.add(String.valueOf(Math.round(sum))); // store as digits
            i = j;
        }
        return result;
    }

    // does the word start with a word of this type? "rupees" matches "rupee"
    private boolean isType(String word, String type) {
        return otherWords.getOrDefault(type, List.of()).stream().anyMatch(word::startsWith);
    }

    // is the word exactly a word of this type? used for "har", "per", "each"
    private boolean isExactly(String word, String type) {
        return otherWords.getOrDefault(type, List.of()).contains(word);
    }

    // unknown crop: guess the word before "mein", "ke liye", "ke khet" ...
    private String guessCrop(List<String> words) {
        for (int i = 0; i + 1 < words.size(); i++) {
            String word = words.get(i); // possible crop name
            String next = words.get(i + 1); // word after it
            String afterNext = i + 2 < words.size() ? words.get(i + 2) : "";
            boolean marker = IN_WORDS.contains(next)
                    || (OF_WORDS.contains(next) && AFTER_OF_WORDS.contains(afterNext));
            // skip words that are clearly not a crop
            boolean notCrop = NOT_CROPS.contains(word) || readNumber(word) != null
                    || isType(word, "units") || isType(word, "rupee") || isType(word, "advance")
                    || isExactly(word, "each") || find(categories, List.of(word)) != null;
            if (marker && !notCrop) {
                // make the first letter capital: tinda becomes Tinda
                return word.substring(0, 1).toUpperCase() + word.substring(1);
            }
        }
        return null; // no guess possible
    }

    // is this number a price for one? like "750 har ek" or "har ek 750"
    private boolean isRate(List<String> words, int i) {
        int after = i + 1;
        if (after < words.size() && isType(words.get(after), "rupee")) {
            after++; // skip "rupaye"
        }
        if (after < words.size() && isExactly(words.get(after), "each")) {
            return true; // "750 rupaye har"
        }
        for (int back = i - 1; back >= Math.max(0, i - 3); back--) {
            if (isExactly(words.get(back), "each")) {
                return true; // "har ek labor 750"
            }
            Double number = readNumber(words.get(back));
            if (number != null && number != 1) {
                break; // another number sits in between
            }
        }
        return false;
    }

    // looks from "advance" in one direction (+1 or -1) for its amount; -1 if none
    private int searchAdvance(List<String> words, int from, int step) {
        for (int i = from + step; i >= 0 && i < words.size(); i += step) {
            String word = words.get(i);
            String next = i + 1 < words.size() ? words.get(i + 1) : "";
            if (readNumber(word) != null && word.matches("\\d+(\\.\\d+)?")) {
                // not a count like "17 labour", and not a price for one
                return isType(next, "units") || isRate(words, i) ? -1 : i;
            }
            if (!ADVANCE_FILLERS.contains(word) && !isType(word, "rupee")) {
                return -1; // some other word: stop looking
            }
        }
        return -1;
    }

    // position of the advance amount in the sentence; -1 if there is no advance
    private int findAdvance(List<String> words) {
        for (int k = 0; k < words.size(); k++) {
            if (!isType(words.get(k), "advance")) {
                continue;
            }
            // 1) the number right after: "advance 3000", "advance ₹ 3000"
            for (int i = k + 1; i < Math.min(words.size(), k + 3); i++) {
                if (words.get(i).matches("\\d+(\\.\\d+)?")) {
                    return i;
                }
                if (!isType(words.get(i), "rupee")) {
                    break;
                }
            }
            // 2) a bit later: "advance diya 3000"; 3) before: "3000 rupaye advance"
            int later = searchAdvance(words, k, 1);
            return later >= 0 ? later : searchAdvance(words, k, -1);
        }
        return -1;
    }

    // "advance to each worker": was this advance given to every one?
    private boolean advanceForEach(List<String> words, int at) {
        for (int k = 0; k < words.size(); k++) {
            if (!isType(words.get(k), "advance")) {
                continue;
            }
            int i = Math.max(k, at) + 1; // first word after "advance" and its amount
            if (i < words.size() && List.of("to", "for").contains(words.get(i))) {
                i++; // skip "to" in "to each worker"
            }
            return i < words.size() && List.of("each", "every").contains(words.get(i));
        }
        return false;
    }

    // is there another number that can be the price? (not this one, not the advance)
    private boolean hasOtherPrice(List<String> words, int current, int advanceAt) {
        for (int i = 0; i < words.size(); i++) {
            String next = i + 1 < words.size() ? words.get(i + 1) : "";
            if (i != current && i != advanceAt && words.get(i).matches("\\d+(\\.\\d+)?")
                    && !isType(next, "units")) {
                return true;
            }
        }
        return false;
    }

    // main method, called by the controller
    public ParseResult parse(String text) {
        String original = text == null ? "" : text; // avoid error if text is missing
        // clean, split into words, then turn "paanch sau" into "500"
        List<String> words = joinNumbers(split(clean(original)));

        Double quantity = null; // how many (3 mazdoor)
        Double money = null; // number next to a rupee word
        Double plainNumber = null; // number with no hint
        boolean singleUnit = false; // true if we heard "ek bag"
        boolean perUnit = false; // true if money is the price of ONE

        int advanceAt = findAdvance(words); // where the advance amount is
        Double advance = advanceAt < 0 ? null : readNumber(words.get(advanceAt));

        for (int i = 0; i < words.size(); i++) { // look at every word
            if (i == advanceAt) {
                continue; // advance is not the price or the cost
            }
            String word = words.get(i);
            String previous = i > 0 ? words.get(i - 1) : ""; // word before
            String next = i + 1 < words.size() ? words.get(i + 1) : ""; // word after

            if (isExactly(word, "each")) {
                perUnit = true; // "har", "per", "each"
            }

            Double value = readNumber(word);
            // skip normal words; in "har ek", "ek" is not a number
            if (value == null || (value == 1 && isExactly(previous, "each"))) {
                continue; // go to the next word
            }

            if (value >= 10 && value.equals(readNumber(previous))) {
                perUnit = true; // "500 500 rupaye" means 500 for each one
            }

            // "3 mazdoor", "2 bag"; a big count like "800 mazdoor" needs a separate price,
            // because "500 mazdoor ko diye" alone means 500 rupees
            if (isType(next, "units") && (value < 100 || hasOtherPrice(words, i, advanceAt))) {
                if (value == 1) {
                    singleUnit = true; // remember "ek bag"
                } else {
                    quantity = value;
                }
            } else if (isType(next, "rupee") || isType(previous, "rupee")) {
                money = value; // "500 rupaye" or "₹ 500"
            } else if (word.matches("\\d+(\\.\\d+)?")
                    && (plainNumber == null || value > plainNumber)) {
                plainNumber = value; // biggest number without a hint, likely the money
            }
        }

        if (singleUnit) {
            if (quantity != null) {
                perUnit = true; // "2 bottle ..., ek bottle 450": 450 is for one
            } else {
                quantity = 1.0; // only "ek bag" was said
            }
        }
        if (money == null) {
            money = plainNumber; // use the plain number as money
        }

        Double rate = null;
        Double amount = money; // normally the money is the total
        if (money != null && quantity != null && perUnit) {
            rate = money; // price of one
            amount = quantity * rate; // total
        }

        // advance for each worker: 500 to each of 13 workers is 6500
        if (advance != null && quantity != null && advanceForEach(words, advanceAt)) {
            advance = advance * quantity;
        }

        String crop = find(crops, words); // known crop first
        if (crop == null) {
            crop = guessCrop(words); // otherwise guess
        }

        // order: crop, category, quantity, rate, amount, advance, original sentence
        return new ParseResult(crop, find(categories, words),
                quantity, rate, amount, advance, original);
    }
}
