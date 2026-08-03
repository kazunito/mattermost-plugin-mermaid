import {splitMermaidBlocks} from './mermaid_blocks';

describe('splitMermaidBlocks', () => {
    test('extracts one diagram between Markdown segments', () => {
        const result = splitMermaidBlocks('Before **text**\n\n```mermaid\ngraph TD\nA-->B\n```\n\nAfter');

        expect(result).toEqual([
            {type: 'markdown', content: 'Before **text**\n\n'},
            {type: 'mermaid', content: 'graph TD\nA-->B\n'},
            {type: 'markdown', content: '\n\nAfter'},
        ]);
    });

    test('extracts multiple diagrams and normalizes CRLF source', () => {
        const result = splitMermaidBlocks('``` Mermaid  \r\ngraph LR\r\nA-->B\r\n```\r\ntext\n```mermaid\npie\n"A" : 1\n```');

        expect(result.filter(({type}) => type === 'mermaid')).toEqual([
            {type: 'mermaid', content: 'graph LR\nA-->B\n'},
            {type: 'mermaid', content: 'pie\n"A" : 1\n'},
        ]);
    });

    test('leaves other and unclosed code blocks as Markdown', () => {
        const messages = [
            '```javascript\nconst mermaid = true;\n```',
            '```mermaid\ngraph TD\nA-->B',
            'text ```mermaid\ngraph TD\nA-->B\n```',
        ];

        for (const message of messages) {
            expect(splitMermaidBlocks(message)).toEqual([{type: 'markdown', content: message}]);
        }
    });
});
