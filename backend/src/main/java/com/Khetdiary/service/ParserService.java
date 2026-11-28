package com.Khetdiary.service;

import com.Khetdiary.dto.ParseResult;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Properties;
import org.springframework.stereotype.Service;

@Service
public class ParserService {
    private static final List<String> LANGUAGES = List.of("en", "hi");

    private final Map<String, List<String>> crops = new LinkedHashMap<>();
    private final Map<String, List<String>> categories = new LinkedHashMap<>();
    private final Map<String, List<String>> otherWords = new HashMap<>();

    public ParserService() {
        // This order decides which category wins when a sentence has two
        for (String name : List.of("Labour", "Fertiliser", "Seed",
                "Irrigation", "Spray", "Tractor")) {
            categories.put(name, new ArrayList<>());
        }
        LANGUAGES.forEach(this::load);
    }

    // Part A: read one word file
    private void load(String code) {
        String path = "/languages/" + code + ".properties";
        try (InputStream in = getClass().getResourceAsStream(path)) {
            if (in == null) {
                throw new IllegalStateException("Missing language file " + path);
            }
            Properties file = new Properties();
            file.load(new InputStreamReader(in, StandardCharsets.UTF_8));
            for (String key : file.stringPropertyNames()) {
                List<String> words = split(clean(file.getProperty(key)));
                if (key.startsWith("crop.")) {
                    addWords(crops, key.substring(5), words);
                } else if (key.startsWith("category.")) {
                    addWords(categories, key.substring(9), words);
                } else {
                    addWords(otherWords, key, words);
                }
            }
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    private void addWords(Map<String, List<String>> map, String name, List<String> words) {
        map.computeIfAbsent(name, k -> new ArrayList<>()).addAll(words);
    }

    // Part B: make text easy to compare, then break it into words
    private String clean(String text) {
        return Normalizer.normalize(text.toLowerCase(), Normalizer.Form.NFD)
                .replace("\u093C", "")
                .replaceAll("(?<=\\d),(?=\\d)", "")
                .replace("₹", " ₹ ");
    }

    private List<String> split(String text) {
        return Arrays.stream(text.split("[\\s,;!?।]+"))
                .map(word -> word.replaceAll("\\.+$", ""))
                .filter(word -> !word.isEmpty())
                .toList();
    }

    // Part C: a word matches if it starts with a listed word
    private String find(Map<String, List<String>> map, List<String> words) {
        for (var entry : map.entrySet()) {
            for (String word : words) {
                if (entry.getValue().stream().anyMatch(word::startsWith)) {
                    return entry.getKey();
                }
            }
        }
        return null;
    }

    public ParseResult parse(String text) {
        String original = text == null ? "" : text;
        List<String> words = split(clean(original));
        return new ParseResult(find(crops, words), find(categories, words),
                null, null, null, original);
    }
}