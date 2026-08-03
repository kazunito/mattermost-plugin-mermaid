import {sanitizeMermaidSVG} from './sanitize_svg';

describe('sanitizeMermaidSVG', () => {
    test('keeps ordinary Mermaid SVG content and fragment references', () => {
        const svg = '<svg xmlns="http://www.w3.org/2000/svg"><defs><marker id="arrow"/></defs><path marker-end="url(#arrow)"/><a href="#node"><text>Safe</text></a></svg>';

        const sanitized = sanitizeMermaidSVG(svg);

        expect(sanitized).toContain('<text>Safe</text>');
        expect(sanitized).toContain('url(#arrow)');
        expect(sanitized).toContain('href="#node"');
    });

    test('removes active content and external network references', () => {
        const svg = '<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"><script>alert(1)</script><image href="https://attacker.example/pixel"/><a href="javascript:alert(1)"><text>Link</text></a><rect style="fill:url(https://attacker.example/image)"/><style>@import "https://attacker.example/style"; .x{fill:url(//attacker.example/x)}</style></svg>';

        const sanitized = sanitizeMermaidSVG(svg);

        expect(sanitized).not.toMatch(/script|onload|attacker\.example|javascript:/i);
        expect(sanitized).toContain('<text>Link</text>');
    });

    test('rejects HTML labels instead of silently removing their text', () => {
        const svg = '<svg xmlns="http://www.w3.org/2000/svg"><foreignObject><div>Visible label</div></foreignObject></svg>';

        expect(() => sanitizeMermaidSVG(svg)).toThrow('Mermaid returned unsupported HTML labels');
    });

    test('rejects output that is not SVG', () => {
        expect(() => sanitizeMermaidSVG('<div>not svg</div>')).toThrow('Mermaid returned invalid SVG');
    });
});
