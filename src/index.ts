import { TextlintRuleModule, TextlintRuleReporter } from "@textlint/types";
import { RuleHelper } from "textlint-rule-helper";
import type { TxtParagraphNode } from "@textlint/ast-node-types";

export interface Options {
    /**
     * Indentation character
     * @default "　" (full-width space)
     */
    indentChar?: string;
    /**
     * Number of indentation characters
     * @default 1
     */
    indentSize?: number;
    /**
     * Characters that are allowed to start a paragraph without indentation
     * @default ["「","『","【","〈","《","（","(","\"","'","―","…"]
     */
    allowedStartChars?: string[];
    /**
     * Node types to ignore
     * @default ["BlockQuote", "Link", "Code", "Header", "ListItem"]
     */
    ignoreNodeTypes?: string[];
    /**
     * Check each line in a paragraph (for GFM style line breaks)
     * @default false
     */
    checkEachLine?: boolean;
}

const DEFAULT_OPTIONS: Required<Options> = {
    indentChar: "　", // Full-width space
    indentSize: 1,
    allowedStartChars: ["「", "『", "【", "〈", "《", "（", "(", '"', "'", "―", "…"],
    ignoreNodeTypes: ["BlockQuote", "Link", "Code", "Header", "ListItem"],
    checkEachLine: false,
};

const reporter: TextlintRuleReporter<Options> = (context, options = {}) => {
    const { Syntax, RuleError, report, fixer, getSource } = context;
    const helper = new RuleHelper(context);

    const indentChar = options.indentChar ?? DEFAULT_OPTIONS.indentChar;
    const indentSize = options.indentSize ?? DEFAULT_OPTIONS.indentSize;
    const allowedStartChars = options.allowedStartChars ?? DEFAULT_OPTIONS.allowedStartChars;
    const ignoreNodeTypes = options.ignoreNodeTypes ?? DEFAULT_OPTIONS.ignoreNodeTypes;
    const checkEachLine = options.checkEachLine ?? DEFAULT_OPTIONS.checkEachLine;

    const expectedIndent = indentChar.repeat(indentSize);

    const shouldSkipLine = (line: string): boolean => {
        // Skip empty lines
        if (!line || line.trim() === "") {
            return true;
        }
        // Check if starts with allowed characters
        const firstChar = line.charAt(0);
        if (allowedStartChars.includes(firstChar)) {
            return true;
        }
        // Check if already indented correctly
        if (line.startsWith(expectedIndent)) {
            return true;
        }
        return false;
    };

    const createError = (index: number) => {
        return new RuleError(`段落の先頭に字下げ（${indentSize}文字の全角スペース）がありません。`, {
            index,
            fix: fixer.insertTextBeforeRange([index, index], expectedIndent),
        });
    };

    return {
        [Syntax.Paragraph](node: TxtParagraphNode) {
            // Skip if inside ignored node types
            if (helper.isChildNode(node, ignoreNodeTypes)) {
                return;
            }

            const text = getSource(node);

            // Skip empty paragraphs
            if (!text || text.trim() === "") {
                return;
            }

            if (checkEachLine) {
                // Check each line in the paragraph
                const lines = text.split("\n");
                let currentIndex = 0;

                for (const line of lines) {
                    if (!shouldSkipLine(line)) {
                        report(node, createError(currentIndex));
                    }
                    // Move to next line (+1 for the newline character)
                    currentIndex += line.length + 1;
                }
            } else {
                // Check only the first line of the paragraph
                if (!shouldSkipLine(text)) {
                    report(node, createError(0));
                }
            }
        },
    };
};

const rule: TextlintRuleModule<Options> = {
    linter: reporter,
    fixer: reporter,
};

export default rule;
