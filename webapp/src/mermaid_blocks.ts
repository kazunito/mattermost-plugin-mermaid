export type MessageSegment = {
    type: 'markdown' | 'mermaid';
    content: string;
};

const mermaidFence = /^```[\t ]*mermaid[\t ]*\r?\n([\s\S]*?)^```[\t ]*\r?$/gim;

export function splitMermaidBlocks(message: string): MessageSegment[] {
    const segments: MessageSegment[] = [];
    let cursor = 0;

    for (const match of message.matchAll(mermaidFence)) {
        const index = match.index ?? 0;
        if (index > cursor) {
            segments.push({type: 'markdown', content: message.slice(cursor, index)});
        }
        segments.push({type: 'mermaid', content: match[1].replace(/\r\n/g, '\n')});
        cursor = index + match[0].length;
    }

    if (cursor < message.length) {
        segments.push({type: 'markdown', content: message.slice(cursor)});
    }

    return segments.length > 0 ? segments : [{type: 'markdown', content: message}];
}
