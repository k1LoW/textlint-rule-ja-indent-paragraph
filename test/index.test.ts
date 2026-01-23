import TextLintTester from "textlint-tester";
import rule from "../src/index";

const tester = new TextLintTester();

tester.run("ja-indent-paragraph", rule, {
    valid: [
        // Correctly indented paragraph
        {
            text: "　これは正しく字下げされた段落です。",
        },
        // Paragraph starting with allowed characters
        {
            text: "「これは括弧で始まる段落です。」",
        },
        {
            text: "『これは二重括弧で始まる段落です。』",
        },
        {
            text: "【これは角括弧で始まる段落です。】",
        },
        {
            text: "〈これは山括弧で始まる段落です。〉",
        },
        {
            text: "《これは二重山括弧で始まる段落です。》",
        },
        {
            text: "（これは丸括弧で始まる段落です。）",
        },
        {
            text: "(これは半角丸括弧で始まる段落です。)",
        },
        {
            text: '"これはダブルクォートで始まる段落です。"',
        },
        {
            text: "'これはシングルクォートで始まる段落です。'",
        },
        {
            text: "―これはダッシュで始まる段落です。",
        },
        {
            text: "…これは三点リーダーで始まる段落です。",
        },
        // Multiple paragraphs, all correctly indented
        {
            text: "　これは最初の段落です。\n\n　これは二番目の段落です。",
        },
        // Paragraph inside blockquote (should be ignored)
        {
            text: "> これは引用内の段落です。",
        },
        // Code block (should be ignored)
        {
            text: "```\nこれはコードブロック内です。\n```",
        },
        // Inline code (should be ignored)
        {
            text: "　`コード`を含む段落です。",
        },
        // Header (should be ignored)
        {
            text: "# これは見出しです",
        },
        // List items (should be ignored)
        {
            text: "- これはリストです",
        },
        {
            text: "1. これは番号付きリストです",
        },
        // Custom indent character
        {
            text: "    これはカスタム字下げです。",
            options: {
                indentChar: " ",
                indentSize: 4,
            },
        },
        // Custom allowed start characters
        {
            text: "★これは星で始まる段落です。",
            options: {
                allowedStartChars: ["★"],
            },
        },
        // checkEachLine: each line correctly indented
        {
            text: "　これは一行目です。\n　これは二行目です。",
            options: {
                checkEachLine: true,
            },
        },
        // checkEachLine: with allowed start characters
        {
            text: "　これは一行目です。\n「これは括弧で始まる二行目です。」",
            options: {
                checkEachLine: true,
            },
        },
        // checkEachLine: empty line should be skipped
        {
            text: "　これは一行目です。\n\n　これは三行目です。",
            options: {
                checkEachLine: true,
            },
        },
    ],
    invalid: [
        // No indentation
        {
            text: "これは字下げのない段落です。",
            output: "　これは字下げのない段落です。",
            errors: [
                {
                    message: "段落の先頭に字下げ（1文字の全角スペース）がありません。",
                    index: 0,
                },
            ],
        },
        // Multiple paragraphs with missing indentation
        {
            text: "　最初の段落は正しい。\n\nこれは字下げがない。",
            output: "　最初の段落は正しい。\n\n　これは字下げがない。",
            errors: [
                {
                    message: "段落の先頭に字下げ（1文字の全角スペース）がありません。",
                },
            ],
        },
        // Custom indent size
        {
            text: "これは字下げのない段落です。",
            options: {
                indentSize: 2,
            },
            output: "　　これは字下げのない段落です。",
            errors: [
                {
                    message: "段落の先頭に字下げ（2文字の全角スペース）がありません。",
                    index: 0,
                },
            ],
        },
        // Single full-width space when 2 are required
        {
            text: "　これは字下げが足りない段落です。",
            options: {
                indentSize: 2,
            },
            output: "　　　これは字下げが足りない段落です。",
            errors: [
                {
                    message: "段落の先頭に字下げ（2文字の全角スペース）がありません。",
                    index: 0,
                },
            ],
        },
        // checkEachLine: second line missing indentation
        {
            text: "　これは一行目です。\nこれは字下げのない二行目です。",
            options: {
                checkEachLine: true,
            },
            output: "　これは一行目です。\n　これは字下げのない二行目です。",
            errors: [
                {
                    message: "段落の先頭に字下げ（1文字の全角スペース）がありません。",
                },
            ],
        },
        // checkEachLine: multiple lines missing indentation
        {
            text: "これは一行目です。\nこれは二行目です。\nこれは三行目です。",
            options: {
                checkEachLine: true,
            },
            output: "　これは一行目です。\n　これは二行目です。\n　これは三行目です。",
            errors: [
                {
                    message: "段落の先頭に字下げ（1文字の全角スペース）がありません。",
                },
                {
                    message: "段落の先頭に字下げ（1文字の全角スペース）がありません。",
                },
                {
                    message: "段落の先頭に字下げ（1文字の全角スペース）がありません。",
                },
            ],
        },
        // checkEachLine: first and third line missing indentation
        {
            text: "これは一行目です。\n　これは二行目です。\nこれは三行目です。",
            options: {
                checkEachLine: true,
            },
            output: "　これは一行目です。\n　これは二行目です。\n　これは三行目です。",
            errors: [
                {
                    message: "段落の先頭に字下げ（1文字の全角スペース）がありません。",
                },
                {
                    message: "段落の先頭に字下げ（1文字の全角スペース）がありません。",
                },
            ],
        },
    ],
});
