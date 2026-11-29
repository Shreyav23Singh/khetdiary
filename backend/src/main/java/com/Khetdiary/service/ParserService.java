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
            "खेत", "फसल", "इस", "उस", "आज", "कल", "बाजार", "दुकान");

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
                .replace("₹", " ₹ "); // ₹500 becomes ₹ 500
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
        for (int n = 1; n <= 10; n++) { // check number words 1 to 10
            // is the word listed under number.n ?
            if (otherWords.getOrDefault("number." + n, List.of()).contains(word)) {
                return (double) n; // e.g. "teen" gives 3.0
            }
        }
        return null; // not a number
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
                    || isType(word, "units") || isType(word, "rupee")
                    || isExactly(word, "each") || find(categories, List.of(word)) != null;
            if (marker && !notCrop) {
                // make the first letter capital: tinda becomes Tinda
                return word.substring(0, 1).toUpperCase() + word.substring(1);
            }
        }
        return null; // no guess possible
    }

    // main method, called by the controller
    public ParseResult parse(String text) {
        String original = text == null ? "" : text; // avoid error if text is missing
        List<String> words = split(clean(original)); // clean, then split

        Double quantity = null; // how many (3 mazdoor)
        Double money = null; // number next to a rupee word
        Double plainNumber = null; // number with no hint
        boolean singleUnit = false; // true if we heard "ek bag"
        boolean perUnit = false; // true if money is the price of ONE

        for (int i = 0; i < words.size(); i++) { // look at every word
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

            if (value < 100 && isType(next, "units")) { // "3 mazdoor", "2 bag"
                if (value == 1) {
                    singleUnit = true; // remember "ek bag"
                } else {
                    quantity = value;
                }
            } else if (isType(next, "rupee") || isType(previous, "rupee")) {
                money = value; // "500 rupaye" or "₹ 500"
            } else if (word.matches("\\d+(\\.\\d+)?")) {
                plainNumber = value; // digits without a hint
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

        String crop = find(crops, words); // known crop first
        if (crop == null) {
            crop = guessCrop(words); // otherwise guess
        }

        // order: crop, category, quantity, rate, amount, original sentence
        return new ParseResult(crop, find(categories, words),
                quantity, rate, amount, original);
    }
}