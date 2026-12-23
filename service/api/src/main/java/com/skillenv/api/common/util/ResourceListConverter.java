package com.skillenv.api.common.util;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter
public class ResourceListConverter implements AttributeConverter<List<ResourceLink>, String> {

    private static final Pattern OBJECT_PATTERN = Pattern.compile("\\{([^}]*)\\}");
    private static final Pattern FIELD_PATTERN = Pattern.compile("\"(title|url)\"\\s*:\\s*\"((?:\\\\.|[^\"])*)\"");

    @Override
    public String convertToDatabaseColumn(List<ResourceLink> attribute) {
        if (attribute == null || attribute.isEmpty()) {
            return "[]";
        }
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < attribute.size(); i++) {
            if (i > 0) {
                sb.append(',');
            }
            ResourceLink link = attribute.get(i);
            sb.append("{\"title\":\"")
                    .append(StringListConverter.escapeJson(link.title()))
                    .append("\",\"url\":\"")
                    .append(StringListConverter.escapeJson(link.url()))
                    .append("\"}");
        }
        sb.append(']');
        return sb.toString();
    }

    @Override
    public List<ResourceLink> convertToEntityAttribute(String dbData) {
        List<ResourceLink> result = new ArrayList<>();
        if (dbData == null || dbData.isBlank()) {
            return result;
        }
        Matcher objMatcher = OBJECT_PATTERN.matcher(dbData);
        while (objMatcher.find()) {
            String body = objMatcher.group(1);
            String title = "";
            String url = "";
            Matcher fieldMatcher = FIELD_PATTERN.matcher(body);
            while (fieldMatcher.find()) {
                String key = fieldMatcher.group(1);
                String rawVal = fieldMatcher.group(2);
                String unescaped = StringListConverter.parseJsonString("\"" + rawVal + "\"", 0).value();
                if ("title".equals(key)) {
                    title = unescaped;
                } else if ("url".equals(key)) {
                    url = unescaped;
                }
            }
            if (!url.isBlank()) {
                result.add(new ResourceLink(title, url));
            }
        }
        return result;
    }
}
